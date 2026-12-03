import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { UpdateManyPrismaService } from './UpdateManyPrismaService.js';

interface TestUpdateManyDelegate {
  updateManyAndReturn: (args?: string) => Promise<string[]>;
}

class TestUpdateManyPrismaService extends UpdateManyPrismaService<
  string,
  string,
  string,
  string,
  string
> {
  readonly #getDelegateMock: Mock<
    (transactionClient: string) => TestUpdateManyDelegate
  >;

  constructor(
    delegate: TestUpdateManyDelegate,
    modelFromPrismaModelBuilderBuildMock: Mock<
      (prismaModel: string) => Promise<string>
    >,
    prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock: Mock<
      (query: string) => Promise<string>
    >,
    getDelegateMock: Mock<
      (transactionClient: string) => TestUpdateManyDelegate
    >,
  ) {
    super(
      delegate,
      {
        build: modelFromPrismaModelBuilderBuildMock,
      },
      {
        build: prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock,
      },
    );

    this.#getDelegateMock = getDelegateMock;
  }

  protected override _getDelegate(
    transactionClient: string,
  ): TestUpdateManyDelegate {
    return this.#getDelegateMock(transactionClient);
  }
}

describe(UpdateManyPrismaService, () => {
  let modelFromPrismaModelBuilderBuildMock: Mock<
    (prismaModel: string) => Promise<string>
  >;
  let prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock: Mock<
    (query: string) => Promise<string>
  >;
  let updateManyAndReturnMock: Mock<(args?: string) => Promise<string[]>>;

  let service: TestUpdateManyPrismaService;

  beforeAll(() => {
    modelFromPrismaModelBuilderBuildMock =
      vitest.fn<(prismaModel: string) => Promise<string>>();
    prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock =
      vitest.fn<(query: string) => Promise<string>>();
    updateManyAndReturnMock = vitest.fn<(args?: string) => Promise<string[]>>();

    service = new TestUpdateManyPrismaService(
      {
        updateManyAndReturn: updateManyAndReturnMock,
      },
      modelFromPrismaModelBuilderBuildMock,
      prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock,
      vitest.fn<(transactionClient: string) => TestUpdateManyDelegate>(),
    );
  });

  describe('.updateMany', () => {
    describe('when called', () => {
      let firstModelFixture: string;
      let firstPrismaModelFixture: string;
      let prismaUpdateManyArgsFixture: string;
      let queryFixture: string;
      let secondModelFixture: string;
      let secondPrismaModelFixture: string;

      let result: unknown;

      beforeAll(async () => {
        firstModelFixture = 'model-1';
        firstPrismaModelFixture = 'prisma-model-1';
        prismaUpdateManyArgsFixture = 'prisma-update-many-args';
        queryFixture = 'query';
        secondModelFixture = 'model-2';
        secondPrismaModelFixture = 'prisma-model-2';

        prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock.mockResolvedValue(
          prismaUpdateManyArgsFixture,
        );
        updateManyAndReturnMock.mockResolvedValue([
          firstPrismaModelFixture,
          secondPrismaModelFixture,
        ]);
        modelFromPrismaModelBuilderBuildMock
          .mockResolvedValueOnce(firstModelFixture)
          .mockResolvedValueOnce(secondModelFixture);

        result = await service.updateMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaUpdateManyArgsFromUpdateQueryBuilder.build()', () => {
        expect(
          prismaUpdateManyArgsFromUpdateQueryBuilderBuildMock,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should call delegate.updateManyAndReturn()', () => {
        expect(updateManyAndReturnMock).toHaveBeenCalledExactlyOnceWith(
          prismaUpdateManyArgsFixture,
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
