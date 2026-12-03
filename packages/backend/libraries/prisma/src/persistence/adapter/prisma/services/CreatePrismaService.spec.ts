import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type Wrapper } from '@multi-tenant-auth-service/patterns';

import { type PrismaClient } from '../models/PrismaClient.js';
import { PrismaTransactionWrapper } from '../models/PrismaTransactionWrapper.js';
import { CreatePrismaService } from './CreatePrismaService.js';

interface TestCreationDelegate {
  create: (args: string) => Promise<string>;
}

class TestCreatePrismaService extends CreatePrismaService<
  string,
  string,
  string,
  string,
  string
> {
  readonly #getDelegateMock: Mock<
    (transactionClient: string) => TestCreationDelegate
  >;

  constructor(
    delegate: TestCreationDelegate,
    modelFromPrismaModelBuilderBuildMock: Mock<
      (prismaModel: string) => Promise<string>
    >,
    prismaCreateArgsFromCreateQueryBuilderBuildMock: Mock<
      (query: string) => Promise<string>
    >,
    getDelegateMock: Mock<(transactionClient: string) => TestCreationDelegate>,
  ) {
    super(
      delegate,
      {
        build: modelFromPrismaModelBuilderBuildMock,
      },
      {
        build: prismaCreateArgsFromCreateQueryBuilderBuildMock,
      },
    );

    this.#getDelegateMock = getDelegateMock;
  }

  protected override _getDelegate(
    transactionClient: string,
  ): TestCreationDelegate {
    return this.#getDelegateMock(transactionClient);
  }
}

function buildPrismaClient(transactionClient: string): PrismaClient<string> {
  const client: PrismaClient<string> = {
    $transaction: async <TResult>(
      fn: (client: string) => Promise<TResult>,
    ): Promise<TResult> => {
      return new Promise<TResult>((resolve, reject) => {
        queueMicrotask((): void => {
          void fn(transactionClient).then(resolve, reject);
        });
      });
    },
  };

  return client;
}

describe(CreatePrismaService, () => {
  let delegateCreateMock: Mock<(args: string) => Promise<string>>;
  let getDelegateMock: Mock<
    (transactionClient: string) => TestCreationDelegate
  >;
  let modelFromPrismaModelBuilderBuildMock: Mock<
    (prismaModel: string) => Promise<string>
  >;
  let prismaCreateArgsFromCreateQueryBuilderBuildMock: Mock<
    (query: string) => Promise<string>
  >;

  let service: TestCreatePrismaService;

  beforeAll(() => {
    delegateCreateMock = vitest.fn<(args: string) => Promise<string>>();
    getDelegateMock =
      vitest.fn<(transactionClient: string) => TestCreationDelegate>();
    modelFromPrismaModelBuilderBuildMock =
      vitest.fn<(prismaModel: string) => Promise<string>>();
    prismaCreateArgsFromCreateQueryBuilderBuildMock =
      vitest.fn<(query: string) => Promise<string>>();

    const delegate: TestCreationDelegate = {
      create: delegateCreateMock,
    };

    service = new TestCreatePrismaService(
      delegate,
      modelFromPrismaModelBuilderBuildMock,
      prismaCreateArgsFromCreateQueryBuilderBuildMock,
      getDelegateMock,
    );
  });

  describe('.create', () => {
    describe('having no transaction', () => {
      describe('when called', () => {
        let modelFixture: string;
        let prismaCreateArgsFixture: string;
        let prismaModelFixture: string;
        let queryFixture: string;

        let result: unknown;

        beforeAll(async () => {
          modelFixture = 'model';
          prismaCreateArgsFixture = 'prisma-create-args';
          prismaModelFixture = 'prisma-model';
          queryFixture = 'query';

          prismaCreateArgsFromCreateQueryBuilderBuildMock.mockResolvedValue(
            prismaCreateArgsFixture,
          );
          delegateCreateMock.mockResolvedValue(prismaModelFixture);
          modelFromPrismaModelBuilderBuildMock.mockResolvedValue(modelFixture);

          result = await service.create(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call getDelegate()', () => {
          expect(getDelegateMock).toHaveBeenCalledTimes(0);
        });

        it('should call prismaCreateArgsFromCreateQueryBuilder.build()', () => {
          expect(
            prismaCreateArgsFromCreateQueryBuilderBuildMock,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should call delegate.create()', () => {
          expect(delegateCreateMock).toHaveBeenCalledExactlyOnceWith(
            prismaCreateArgsFixture,
          );
        });

        it('should call modelFromPrismaModelBuilder.build()', () => {
          expect(
            modelFromPrismaModelBuilderBuildMock,
          ).toHaveBeenCalledExactlyOnceWith(prismaModelFixture);
        });

        it('should return the model', () => {
          expect(result).toBe(modelFixture);
        });
      });
    });

    describe('having a PrismaTransactionWrapper', () => {
      describe('when called', () => {
        let modelFixture: string;
        let prismaCreateArgsFixture: string;
        let prismaModelFixture: string;
        let queryFixture: string;
        let transactionClientFixture: string;
        let transactionDelegateCreateMock: Mock<
          (args: string) => Promise<string>
        >;
        let wrapper: PrismaTransactionWrapper<string>;

        let result: unknown;

        beforeAll(async () => {
          modelFixture = 'transaction-model';
          prismaCreateArgsFixture = 'transaction-prisma-create-args';
          prismaModelFixture = 'transaction-prisma-model';
          queryFixture = 'transaction-query';
          transactionClientFixture = 'transaction-client';
          transactionDelegateCreateMock =
            vitest.fn<(args: string) => Promise<string>>();

          prismaCreateArgsFromCreateQueryBuilderBuildMock.mockResolvedValue(
            prismaCreateArgsFixture,
          );
          transactionDelegateCreateMock.mockResolvedValue(prismaModelFixture);
          modelFromPrismaModelBuilderBuildMock.mockResolvedValue(modelFixture);
          getDelegateMock.mockReturnValue({
            create: transactionDelegateCreateMock,
          });

          wrapper = new PrismaTransactionWrapper(
            buildPrismaClient(transactionClientFixture),
          );

          result = await service.create(queryFixture, wrapper);
        });

        afterAll(async () => {
          await wrapper.tryCommit();
          vitest.clearAllMocks();
        });

        it('should call getDelegate()', () => {
          expect(getDelegateMock).toHaveBeenCalledExactlyOnceWith(
            transactionClientFixture,
          );
        });

        it('should call prismaCreateArgsFromCreateQueryBuilder.build()', () => {
          expect(
            prismaCreateArgsFromCreateQueryBuilderBuildMock,
          ).toHaveBeenCalledExactlyOnceWith(queryFixture);
        });

        it('should call delegate.create()', () => {
          expect(transactionDelegateCreateMock).toHaveBeenCalledExactlyOnceWith(
            prismaCreateArgsFixture,
          );
        });

        it('should call modelFromPrismaModelBuilder.build()', () => {
          expect(
            modelFromPrismaModelBuilderBuildMock,
          ).toHaveBeenCalledExactlyOnceWith(prismaModelFixture);
        });

        it('should return the model', () => {
          expect(result).toBe(modelFixture);
        });
      });
    });

    describe('having a wrapper that is not a PrismaTransactionWrapper', () => {
      describe('when called', () => {
        let queryFixture: string;
        let transaction: Wrapper<unknown>;

        let error: unknown;

        beforeAll(async () => {
          queryFixture = 'query';
          transaction = {
            unwrap: (): unknown => 'transaction',
          };

          try {
            await service.create(queryFixture, transaction);
          } catch (caughtError: unknown) {
            error = caughtError;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an error', () => {
          expect(error).toStrictEqual(
            new Error(
              'Invalid transaction wrapper provided. Expected a PrismaTransactionWrapper.',
            ),
          );
        });
      });
    });
  });
});
