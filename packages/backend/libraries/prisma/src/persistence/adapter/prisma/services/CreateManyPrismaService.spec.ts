import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { CreateManyPrismaService } from './CreateManyPrismaService.js';

interface TestCreateManyDelegate {
  createManyAndReturn: (args: string) => Promise<string[]>;
}

class TestCreateManyPrismaService extends CreateManyPrismaService<
  string,
  string,
  string,
  string,
  string
> {
  readonly #getDelegateMock: Mock<
    (transactionClient: string) => TestCreateManyDelegate
  >;

  constructor(
    delegate: TestCreateManyDelegate,
    modelFromPrismaModelBuilderBuildMock: Mock<
      (prismaModel: string) => Promise<string>
    >,
    prismaCreateManyArgsFromCreateQueryBuilderBuildMock: Mock<
      (query: string) => Promise<string>
    >,
    getDelegateMock: Mock<
      (transactionClient: string) => TestCreateManyDelegate
    >,
  ) {
    super(
      delegate,
      {
        build: modelFromPrismaModelBuilderBuildMock,
      },
      {
        build: prismaCreateManyArgsFromCreateQueryBuilderBuildMock,
      },
    );

    this.#getDelegateMock = getDelegateMock;
  }

  protected override _getDelegate(
    transactionClient: string,
  ): TestCreateManyDelegate {
    return this.#getDelegateMock(transactionClient);
  }
}

describe(CreateManyPrismaService, () => {
  let createManyAndReturnMock: Mock<(args: string) => Promise<string[]>>;
  let modelFromPrismaModelBuilderBuildMock: Mock<
    (prismaModel: string) => Promise<string>
  >;
  let prismaCreateManyArgsFromCreateQueryBuilderBuildMock: Mock<
    (query: string) => Promise<string>
  >;

  let service: TestCreateManyPrismaService;

  beforeAll(() => {
    createManyAndReturnMock = vitest.fn<(args: string) => Promise<string[]>>();
    modelFromPrismaModelBuilderBuildMock =
      vitest.fn<(prismaModel: string) => Promise<string>>();
    prismaCreateManyArgsFromCreateQueryBuilderBuildMock =
      vitest.fn<(query: string) => Promise<string>>();

    service = new TestCreateManyPrismaService(
      {
        createManyAndReturn: createManyAndReturnMock,
      },
      modelFromPrismaModelBuilderBuildMock,
      prismaCreateManyArgsFromCreateQueryBuilderBuildMock,
      vitest.fn<(transactionClient: string) => TestCreateManyDelegate>(),
    );
  });

  describe('.createMany', () => {
    describe('when called', () => {
      let firstModelFixture: string;
      let firstPrismaModelFixture: string;
      let prismaCreateManyArgsFixture: string;
      let queryFixture: string;
      let secondModelFixture: string;
      let secondPrismaModelFixture: string;

      let result: unknown;

      beforeAll(async () => {
        firstModelFixture = 'model-1';
        firstPrismaModelFixture = 'prisma-model-1';
        prismaCreateManyArgsFixture = 'prisma-create-many-args';
        queryFixture = 'query';
        secondModelFixture = 'model-2';
        secondPrismaModelFixture = 'prisma-model-2';

        prismaCreateManyArgsFromCreateQueryBuilderBuildMock.mockResolvedValue(
          prismaCreateManyArgsFixture,
        );
        createManyAndReturnMock.mockResolvedValue([
          firstPrismaModelFixture,
          secondPrismaModelFixture,
        ]);
        modelFromPrismaModelBuilderBuildMock
          .mockResolvedValueOnce(firstModelFixture)
          .mockResolvedValueOnce(secondModelFixture);

        result = await service.createMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaCreateManyArgsFromCreateQueryBuilder.build()', () => {
        expect(
          prismaCreateManyArgsFromCreateQueryBuilderBuildMock,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should call delegate.createManyAndReturn()', () => {
        expect(createManyAndReturnMock).toHaveBeenCalledExactlyOnceWith(
          prismaCreateManyArgsFixture,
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
