import {
  type Builder,
  type BuilderAsync,
  type Wrapper,
} from '@multi-tenant-auth-service/patterns';

import { type PrismaFindDelegate } from '../models/PrismaFindDelegate.js';
import { BasePrismaService } from './BasePrismaService.js';

type FindManyDelegate<TPrismaFindManyArgs, TPrismaModel> = Pick<
  PrismaFindDelegate<never, TPrismaFindManyArgs, TPrismaModel>,
  'findMany'
>;

export abstract class FindManyPrismaService<
  TModel,
  TFindQuery,
  TPrismaFindManyArgs,
  TPrismaModel,
  TTransactionClient,
> extends BasePrismaService<
  FindManyDelegate<TPrismaFindManyArgs, TPrismaModel>,
  TTransactionClient
> {
  readonly #modelFromPrismaModelBuilder:
    | Builder<TModel, [TPrismaModel]>
    | BuilderAsync<TModel, [TPrismaModel]>;

  readonly #prismaFindManyArgsFromFindQueryBuilder:
    | Builder<TPrismaFindManyArgs, [TFindQuery]>
    | BuilderAsync<TPrismaFindManyArgs, [TFindQuery]>;

  constructor(
    delegate: FindManyDelegate<TPrismaFindManyArgs, TPrismaModel>,
    modelFromPrismaModelBuilder:
      | Builder<TModel, [TPrismaModel]>
      | BuilderAsync<TModel, [TPrismaModel]>,
    prismaFindManyArgsFromFindQueryBuilder:
      | Builder<TPrismaFindManyArgs, [TFindQuery]>
      | BuilderAsync<TPrismaFindManyArgs, [TFindQuery]>,
  ) {
    super(delegate);

    this.#modelFromPrismaModelBuilder = modelFromPrismaModelBuilder;
    this.#prismaFindManyArgsFromFindQueryBuilder =
      prismaFindManyArgsFromFindQueryBuilder;
  }

  public async findMany(
    query: TFindQuery,
    transaction?: Wrapper<unknown>,
  ): Promise<TModel[]> {
    const delegate: FindManyDelegate<TPrismaFindManyArgs, TPrismaModel> =
      await this._getDelegateFromWrapper(transaction);

    const prismaFindManyArgs: TPrismaFindManyArgs =
      await this.#prismaFindManyArgsFromFindQueryBuilder.build(query);

    const prismaModels: TPrismaModel[] =
      await delegate.findMany(prismaFindManyArgs);

    return Promise.all(
      prismaModels.map(async (prismaModel: TPrismaModel): Promise<TModel> =>
        this.#modelFromPrismaModelBuilder.build(prismaModel),
      ),
    );
  }
}
