import { type TransactionWrapper } from '../../../application/models/TransactionWrapper.js';
import { type PrismaClient } from './PrismaClient.js';

interface PrismaTransactionProperties<TTransactionClient> {
  reject: (reason: Error) => void;
  resolve: () => void;
  transactionClient: TTransactionClient;
  transactionPromise: Promise<void>;
}

interface TransactionPromiseRef {
  current: Promise<void> | undefined;
}

export class PrismaTransactionWrapper<
  TTransactionClient,
> implements TransactionWrapper<Promise<TTransactionClient>> {
  #isCommitted: boolean;

  readonly #propertiesPromise: Promise<
    PrismaTransactionProperties<TTransactionClient>
  >;

  constructor(client: PrismaClient<TTransactionClient>) {
    this.#isCommitted = false;
    this.#propertiesPromise = this.#getProperties(client);
  }

  public static is<TTransactionClient>(
    value: unknown,
  ): value is PrismaTransactionWrapper<TTransactionClient> {
    return value instanceof PrismaTransactionWrapper;
  }

  public async rollback(): Promise<void> {
    const properties: PrismaTransactionProperties<TTransactionClient> =
      await this.#propertiesPromise;

    properties.reject(new Error('Transaction rolled back by user'));

    await properties.transactionPromise;
  }

  public async tryCommit(): Promise<void> {
    const properties: PrismaTransactionProperties<TTransactionClient> =
      await this.#propertiesPromise;

    properties.resolve();
    this.#isCommitted = true;

    await properties.transactionPromise;
  }

  public async unwrap(): Promise<TTransactionClient> {
    const properties: PrismaTransactionProperties<TTransactionClient> =
      await this.#propertiesPromise;

    return properties.transactionClient;
  }

  public async [Symbol.asyncDispose](): Promise<void> {
    if (!this.#isCommitted) {
      await this.rollback();
    }
  }

  async #getProperties(
    client: PrismaClient<TTransactionClient>,
  ): Promise<PrismaTransactionProperties<TTransactionClient>> {
    const transactionPromiseRef: TransactionPromiseRef = {
      current: undefined,
    };

    return new Promise<PrismaTransactionProperties<TTransactionClient>>(
      (resolve): void => {
        transactionPromiseRef.current = client.$transaction(
          async (transactionClient: TTransactionClient): Promise<void> => {
            const transactionPromise: Promise<void> | undefined =
              transactionPromiseRef.current;

            if (transactionPromise === undefined) {
              throw new Error('Transaction promise was not initialized');
            }

            return new Promise<void>((innerResolve, innerReject): void => {
              resolve({
                reject: (reason: Error): void => {
                  innerReject(reason);
                },
                resolve: (): void => {
                  innerResolve();
                },
                transactionClient,
                transactionPromise,
              });
            });
          },
        );
      },
    );
  }
}
