import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { FindManyPrismaService } from './FindManyPrismaService.js';

interface TestFindManyDelegate {
  findMany: (args?: string) => Promise<string[]>;
}

class TestFindManyPrismaService extends FindManyPrismaService<
  string,
  string,
  string,
  string,
  string
> {
  readonly #getDelegateMock: Mock<
    (transactionClient: string) => TestFindManyDelegate
  >;

  constructor(
    delegate: TestFindManyDelegate,
    modelFromPrismaModelBuilderBuildMock: Mock<
      (prismaModel: string) => Promise<string>
    >,
    prismaFindManyArgsFromFindQueryBuilderBuildMock: Mock<
      (query: string) => Promise<string>
    >,
    getDelegateMock: Mock<(transactionClient: string) => TestFindManyDelegate>,
  ) {
    super(
      delegate,
      {
        build: modelFromPrismaModelBuilderBuildMock,
      },
      {
        build: prismaFindManyArgsFromFindQueryBuilderBuildMock,
      },
    );

    this.#getDelegateMock = getDelegateMock;
  }

  protected override _getDelegate(
    transactionClient: string,
  ): TestFindManyDelegate {
    return this.#getDelegateMock(transactionClient);
  }
}

describe(FindManyPrismaService, () => {
  let findManyMock: Mock<(args?: string) => Promise<string[]>>;
  let modelFromPrismaModelBuilderBuildMock: Mock<
    (prismaModel: string) => Promise<string>
  >;
  let prismaFindManyArgsFromFindQueryBuilderBuildMock: Mock<
    (query: string) => Promise<string>
  >;

  let service: TestFindManyPrismaService;

  beforeAll(() => {
    findManyMock = vitest.fn<(args?: string) => Promise<string[]>>();
    modelFromPrismaModelBuilderBuildMock =
      vitest.fn<(prismaModel: string) => Promise<string>>();
    prismaFindManyArgsFromFindQueryBuilderBuildMock =
      vitest.fn<(query: string) => Promise<string>>();

    service = new TestFindManyPrismaService(
      {
        findMany: findManyMock,
      },
      modelFromPrismaModelBuilderBuildMock,
      prismaFindManyArgsFromFindQueryBuilderBuildMock,
      vitest.fn<(transactionClient: string) => TestFindManyDelegate>(),
    );
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let firstModelFixture: string;
      let firstPrismaModelFixture: string;
      let prismaFindManyArgsFixture: string;
      let queryFixture: string;
      let secondModelFixture: string;
      let secondPrismaModelFixture: string;

      let result: unknown;

      beforeAll(async () => {
        firstModelFixture = 'model-1';
        firstPrismaModelFixture = 'prisma-model-1';
        prismaFindManyArgsFixture = 'prisma-find-many-args';
        queryFixture = 'query';
        secondModelFixture = 'model-2';
        secondPrismaModelFixture = 'prisma-model-2';

        prismaFindManyArgsFromFindQueryBuilderBuildMock.mockResolvedValue(
          prismaFindManyArgsFixture,
        );
        findManyMock.mockResolvedValue([
          firstPrismaModelFixture,
          secondPrismaModelFixture,
        ]);
        modelFromPrismaModelBuilderBuildMock
          .mockResolvedValueOnce(firstModelFixture)
          .mockResolvedValueOnce(secondModelFixture);

        result = await service.findMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaFindManyArgsFromFindQueryBuilder.build()', () => {
        expect(
          prismaFindManyArgsFromFindQueryBuilderBuildMock,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should call delegate.findMany()', () => {
        expect(findManyMock).toHaveBeenCalledExactlyOnceWith(
          prismaFindManyArgsFixture,
        );
      });

      it('should call modelFromPrismaModelBuilder.build()', () => {
        expect(modelFromPrismaModelBuilderBuildMock).toHaveBeenCalledTimes(2);
        expect(modelFromPrismaModelBuilderBuildMock).toHaveBeenNthCalledWith(
          1,
          firstPrismaModelFixture,
        );
        expect(modelFromPrismaModelBuilderBuildMock).toHaveBeenNthCalledWith(
          2,
          secondPrismaModelFixture,
        );
      });

      it('should return the models', () => {
        expect(result).toStrictEqual([firstModelFixture, secondModelFixture]);
      });
    });
  });
});
