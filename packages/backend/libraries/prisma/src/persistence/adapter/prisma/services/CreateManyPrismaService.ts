import {
  type Builder,
  type BuilderAsync,
  type Wrapper,
} from '@multi-tenant-auth-service/patterns';

import { type PrismaCreationDelegate } from '../models/PrismaCreationDelegate.js';
import { BasePrismaService } from './BasePrismaService.js';

type CreateManyDelegate<TPrismaCreateManyArgs, TPrismaModel> = Pick<
  PrismaCreationDelegate<never, TPrismaCreateManyArgs, TPrismaModel>,
  'createManyAndReturn'
>;

export abstract class CreateManyPrismaService<
  TModel,
  TCreateQuery,
  TPrismaCreateManyArgs,
  TPrismaModel,
  TTransactionClient,
> extends BasePrismaService<
  CreateManyDelegate<TPrismaCreateManyArgs, TPrismaModel>,
  TTransactionClient
> {
  readonly #modelFromPrismaModelBuilder:
    | Builder<TModel, [TPrismaModel]>
    | BuilderAsync<TModel, [TPrismaModel]>;

  readonly #prismaCreateManyArgsFromCreateQueryBuilder:
    | Builder<TPrismaCreateManyArgs, [TCreateQuery]>
    | BuilderAsync<TPrismaCreateManyArgs, [TCreateQuery]>;

  constructor(
    delegate: CreateManyDelegate<TPrismaCreateManyArgs, TPrismaModel>,
    modelFromPrismaModelBuilder:
      | Builder<TModel, [TPrismaModel]>
      | BuilderAsync<TModel, [TPrismaModel]>,
    prismaCreateManyArgsFromCreateQueryBuilder:
      | Builder<TPrismaCreateManyArgs, [TCreateQuery]>
      | BuilderAsync<TPrismaCreateManyArgs, [TCreateQuery]>,
  ) {
    super(delegate);

    this.#modelFromPrismaModelBuilder = modelFromPrismaModelBuilder;
    this.#prismaCreateManyArgsFromCreateQueryBuilder =
      prismaCreateManyArgsFromCreateQueryBuilder;
  }

  public async createMany(
    query: TCreateQuery,
    transaction?: Wrapper<unknown>,
  ): Promise<TModel[]> {
    const delegate: CreateManyDelegate<TPrismaCreateManyArgs, TPrismaModel> =
      await this._getDelegateFromWrapper(transaction);

    const prismaCreateManyArgs: TPrismaCreateManyArgs =
      await this.#prismaCreateManyArgsFromCreateQueryBuilder.build(query);

    const prismaModels: TPrismaModel[] =
      await delegate.createManyAndReturn(prismaCreateManyArgs);

    return Promise.all(
      prismaModels.map(async (prismaModel: TPrismaModel): Promise<TModel> =>
        this.#modelFromPrismaModelBuilder.build(prismaModel),
      ),
    );
  }
}
