import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type PrismaClient } from './PrismaClient.js';
import { PrismaTransactionWrapper } from './PrismaTransactionWrapper.js';

type TransactionSettlement = 'committed' | 'rolled-back';

interface PrismaClientSpy<TTransactionClient> {
  client: PrismaClient<TTransactionClient>;
  readSettlement: () => TransactionSettlement | undefined;
}

function buildPrismaClientSpy<TTransactionClient>(
  transactionClient: TTransactionClient,
): PrismaClientSpy<TTransactionClient> {
  let settlement: TransactionSettlement | undefined;

  const client: PrismaClient<TTransactionClient> = {
    $transaction: async <TResult>(
      fn: (client: TTransactionClient) => Promise<TResult>,
    ): Promise<TResult> => {
      return new Promise<TResult>((resolve, reject) => {
        queueMicrotask((): void => {
          void fn(transactionClient).then(
            (value: TResult): void => {
              settlement = 'committed';
              resolve(value);
            },
            (reason: unknown): void => {
              settlement = 'rolled-back';

              if (reason instanceof Error) {
                reject(reason);

                return;
              }

              reject(new Error('Transaction failed'));
            },
          );
        });
      });
    },
  };

  return {
    client,
    readSettlement: (): TransactionSettlement | undefined => settlement,
  };
}

describe(PrismaTransactionWrapper, () => {
  describe('.is', () => {
    describe('having a PrismaTransactionWrapper', () => {
      describe('when called', () => {
        let transactionClientFixture: string;
        let wrapper: PrismaTransactionWrapper<string>;

        let result: unknown;

        beforeAll(() => {
          transactionClientFixture = 'transaction-client';
          wrapper = new PrismaTransactionWrapper(
            buildPrismaClientSpy(transactionClientFixture).client,
          );

          result = PrismaTransactionWrapper.is(wrapper);
        });

        afterAll(async () => {
          await wrapper.tryCommit();
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having null', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PrismaTransactionWrapper.is(null);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a plain object', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PrismaTransactionWrapper.is({});
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.unwrap', () => {
    describe('when called', () => {
      let transactionClientFixture: string;
      let wrapper: PrismaTransactionWrapper<string>;

      let result: unknown;

      beforeAll(async () => {
        transactionClientFixture = 'transaction-client';
        wrapper = new PrismaTransactionWrapper(
          buildPrismaClientSpy(transactionClientFixture).client,
        );

        result = await wrapper.unwrap();
      });

      afterAll(async () => {
        await wrapper.tryCommit();
      });

      it('should return the transaction client', () => {
        expect(result).toBe(transactionClientFixture);
      });
    });
  });

  describe('.tryCommit', () => {
    describe('when called', () => {
      let spy: PrismaClientSpy<string>;

      beforeAll(async () => {
        spy = buildPrismaClientSpy('transaction-client');

        const wrapper: PrismaTransactionWrapper<string> =
          new PrismaTransactionWrapper(spy.client);

        await wrapper.tryCommit();
      });

      it('should commit the transaction', () => {
        expect(spy.readSettlement()).toBe('committed');
      });
    });
  });

  describe('.rollback', () => {
    describe('when called', () => {
      let spy: PrismaClientSpy<string>;

      let error: unknown;

      beforeAll(async () => {
        spy = buildPrismaClientSpy('transaction-client');

        const wrapper: PrismaTransactionWrapper<string> =
          new PrismaTransactionWrapper(spy.client);

        try {
          await wrapper.rollback();
        } catch (caughtError: unknown) {
          error = caughtError;
        }
      });

      it('should roll the transaction back', () => {
        expect(spy.readSettlement()).toBe('rolled-back');
      });

      it('should reject the transaction', () => {
        expect(error).toStrictEqual(
          new Error('Transaction rolled back by user'),
        );
      });
    });
  });

  describe('.[Symbol.asyncDispose]', () => {
    describe('when called, and the transaction is not committed', () => {
      let spy: PrismaClientSpy<string>;

      let error: unknown;

      beforeAll(async () => {
        spy = buildPrismaClientSpy('transaction-client');

        const wrapper: PrismaTransactionWrapper<string> =
          new PrismaTransactionWrapper(spy.client);

        try {
          await wrapper[Symbol.asyncDispose]();
        } catch (caughtError: unknown) {
          error = caughtError;
        }
      });

      it('should roll the transaction back', () => {
        expect(spy.readSettlement()).toBe('rolled-back');
      });

      it('should reject the transaction', () => {
        expect(error).toStrictEqual(
          new Error('Transaction rolled back by user'),
        );
      });
    });

    describe('when called, and the transaction is committed', () => {
      let spy: PrismaClientSpy<string>;

      beforeAll(async () => {
        spy = buildPrismaClientSpy('transaction-client');

        const wrapper: PrismaTransactionWrapper<string> =
          new PrismaTransactionWrapper(spy.client);

        await wrapper.tryCommit();
        await wrapper[Symbol.asyncDispose]();
      });

      it('should keep the transaction committed', () => {
        expect(spy.readSettlement()).toBe('committed');
      });
    });
  });
});
