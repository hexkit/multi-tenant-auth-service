import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { FindFirstPrismaService } from './FindFirstPrismaService.js';

interface TestFindFirstDelegate {
  findFirst: (args: string) => Promise<string | null>;
}

class TestFindFirstPrismaService extends FindFirstPrismaService<
  string,
  string,
  string,
  string,
  string
> {
  readonly #getDelegateMock: Mock<
    (transactionClient: string) => TestFindFirstDelegate
  >;

  constructor(
    delegate: TestFindFirstDelegate,
    modelFromPrismaModelBuilderBuildMock: Mock<
      (prismaModel: string) => Promise<string>
    >,
    prismaFindArgsFromFindQueryBuilderBuildMock: Mock<
      (query: string) => Promise<string>
    >,
    getDelegateMock: Mock<(transactionClient: string) => TestFindFirstDelegate>,
  ) {
    super(
      delegate,
      {
        build: modelFromPrismaModelBuilderBuildMock,
      },
      {
        build: prismaFindArgsFromFindQueryBuilderBuildMock,
      },
    );

    this.#getDelegateMock = getDelegateMock;
  }

  protected override _getDelegate(
    transactionClient: string,
  ): TestFindFirstDelegate {
    return this.#getDelegateMock(transactionClient);
  }
}

describe(FindFirstPrismaService, () => {
  let findFirstMock: Mock<(args: string) => Promise<string | null>>;
  let modelFromPrismaModelBuilderBuildMock: Mock<
    (prismaModel: string) => Promise<string>
  >;
  let prismaFindArgsFromFindQueryBuilderBuildMock: Mock<
    (query: string) => Promise<string>
  >;

  let service: TestFindFirstPrismaService;

  beforeAll(() => {
    findFirstMock = vitest.fn<(args: string) => Promise<string | null>>();
    modelFromPrismaModelBuilderBuildMock =
      vitest.fn<(prismaModel: string) => Promise<string>>();
    prismaFindArgsFromFindQueryBuilderBuildMock =
      vitest.fn<(query: string) => Promise<string>>();

    service = new TestFindFirstPrismaService(
      {
        findFirst: findFirstMock,
      },
      modelFromPrismaModelBuilderBuildMock,
      prismaFindArgsFromFindQueryBuilderBuildMock,
      vitest.fn<(transactionClient: string) => TestFindFirstDelegate>(),
    );
  });

  describe('.findFirst', () => {
    describe('when called, and delegate.findFirst() returns null', () => {
      let prismaFindArgsFixture: string;
      let queryFixture: string;

      let result: unknown;

      beforeAll(async () => {
        prismaFindArgsFixture = 'prisma-find-args';
        queryFixture = 'query';

        prismaFindArgsFromFindQueryBuilderBuildMock.mockResolvedValue(
          prismaFindArgsFixture,
        );
        findFirstMock.mockResolvedValue(null);

        result = await service.findFirst(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaFindArgsFromFindQueryBuilder.build()', () => {
        expect(
          prismaFindArgsFromFindQueryBuilderBuildMock,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should call delegate.findFirst()', () => {
        expect(findFirstMock).toHaveBeenCalledExactlyOnceWith(
          prismaFindArgsFixture,
        );
      });

      it('should not call modelFromPrismaModelBuilder.build()', () => {
        expect(modelFromPrismaModelBuilderBuildMock).toHaveBeenCalledTimes(0);
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });

    describe('when called, and delegate.findFirst() returns a model', () => {
      let modelFixture: string;
      let prismaFindArgsFixture: string;
      let prismaModelFixture: string;
      let queryFixture: string;

      let result: unknown;

      beforeAll(async () => {
        modelFixture = 'model';
        prismaFindArgsFixture = 'prisma-find-args';
        prismaModelFixture = 'prisma-model';
        queryFixture = 'query';

        prismaFindArgsFromFindQueryBuilderBuildMock.mockResolvedValue(
          prismaFindArgsFixture,
        );
        findFirstMock.mockResolvedValue(prismaModelFixture);
        modelFromPrismaModelBuilderBuildMock.mockResolvedValue(modelFixture);

        result = await service.findFirst(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaFindArgsFromFindQueryBuilder.build()', () => {
        expect(
          prismaFindArgsFromFindQueryBuilderBuildMock,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should call delegate.findFirst()', () => {
        expect(findFirstMock).toHaveBeenCalledExactlyOnceWith(
          prismaFindArgsFixture,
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
});
