import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type PrismaBatchPayload } from '../models/PrismaBatchPayload.js';
import { DeleteManyPrismaService } from './DeleteManyPrismaService.js';

interface TestDeleteManyDelegate {
  deleteMany: (args?: string) => Promise<PrismaBatchPayload>;
}

class TestDeleteManyPrismaService extends DeleteManyPrismaService<
  string,
  string,
  string
> {
  readonly #getDelegateMock: Mock<
    (transactionClient: string) => TestDeleteManyDelegate
  >;

  constructor(
    delegate: TestDeleteManyDelegate,
    prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock: Mock<
      (query: string) => Promise<string>
    >,
    getDelegateMock: Mock<
      (transactionClient: string) => TestDeleteManyDelegate
    >,
  ) {
    super(delegate, {
      build: prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock,
    });

    this.#getDelegateMock = getDelegateMock;
  }

  protected override _getDelegate(
    transactionClient: string,
  ): TestDeleteManyDelegate {
    return this.#getDelegateMock(transactionClient);
  }
}

describe(DeleteManyPrismaService, () => {
  let deleteManyMock: Mock<(args?: string) => Promise<PrismaBatchPayload>>;
  let prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock: Mock<
    (query: string) => Promise<string>
  >;

  let service: TestDeleteManyPrismaService;

  beforeAll(() => {
    deleteManyMock =
      vitest.fn<(args?: string) => Promise<PrismaBatchPayload>>();
    prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock =
      vitest.fn<(query: string) => Promise<string>>();

    service = new TestDeleteManyPrismaService(
      {
        deleteMany: deleteManyMock,
      },
      prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock,
      vitest.fn<(transactionClient: string) => TestDeleteManyDelegate>(),
    );
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let countFixture: number;
      let prismaDeleteManyArgsFixture: string;
      let queryFixture: string;

      let result: unknown;

      beforeAll(async () => {
        countFixture = 3;
        prismaDeleteManyArgsFixture = 'prisma-delete-many-args';
        queryFixture = 'query';

        prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock.mockResolvedValue(
          prismaDeleteManyArgsFixture,
        );
        deleteManyMock.mockResolvedValue({
          count: countFixture,
        });

        result = await service.deleteMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaDeleteManyArgsFromDeleteQueryBuilder.build()', () => {
        expect(
          prismaDeleteManyArgsFromDeleteQueryBuilderBuildMock,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should call delegate.deleteMany()', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith(
          prismaDeleteManyArgsFixture,
        );
      });

      it('should return the deleted count', () => {
        expect(result).toBe(countFixture);
      });
    });
  });
});
