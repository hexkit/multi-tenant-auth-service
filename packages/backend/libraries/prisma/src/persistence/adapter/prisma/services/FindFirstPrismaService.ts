import {
  type Builder,
  type BuilderAsync,
  type Wrapper,
} from '@multi-tenant-auth-service/patterns';

import { type PrismaFindDelegate } from '../models/PrismaFindDelegate.js';
import { BasePrismaService } from './BasePrismaService.js';

type FindFirstDelegate<TPrismaFindArgs, TPrismaModel> = Pick<
  PrismaFindDelegate<TPrismaFindArgs, never, TPrismaModel>,
  'findFirst'
>;

export abstract class FindFirstPrismaService<
  TModel,
  TFindQuery,
  TPrismaFindArgs,
  TPrismaModel,
  TTransactionClient,
> extends BasePrismaService<
  FindFirstDelegate<TPrismaFindArgs, TPrismaModel>,
  TTransactionClient
> {
  readonly #modelFromPrismaModelBuilder:
    | Builder<TModel, [TPrismaModel]>
    | BuilderAsync<TModel, [TPrismaModel]>;

  readonly #prismaFindArgsFromFindQueryBuilder:
    | Builder<TPrismaFindArgs, [TFindQuery]>
    | BuilderAsync<TPrismaFindArgs, [TFindQuery]>;

  constructor(
    delegate: FindFirstDelegate<TPrismaFindArgs, TPrismaModel>,
    modelFromPrismaModelBuilder:
      | Builder<TModel, [TPrismaModel]>
      | BuilderAsync<TModel, [TPrismaModel]>,
    prismaFindArgsFromFindQueryBuilder:
      | Builder<TPrismaFindArgs, [TFindQuery]>
      | BuilderAsync<TPrismaFindArgs, [TFindQuery]>,
  ) {
    super(delegate);

    this.#modelFromPrismaModelBuilder = modelFromPrismaModelBuilder;
    this.#prismaFindArgsFromFindQueryBuilder =
      prismaFindArgsFromFindQueryBuilder;
  }

  public async findFirst(
    query: TFindQuery,
    transaction?: Wrapper<unknown>,
  ): Promise<TModel | null> {
    const delegate: FindFirstDelegate<TPrismaFindArgs, TPrismaModel> =
      await this._getDelegateFromWrapper(transaction);

    const prismaFindArgs: TPrismaFindArgs =
      await this.#prismaFindArgsFromFindQueryBuilder.build(query);

    const prismaModel: TPrismaModel | null =
      await delegate.findFirst(prismaFindArgs);

    if (prismaModel === null) {
      return null;
    }

    return this.#modelFromPrismaModelBuilder.build(prismaModel);
  }
}
