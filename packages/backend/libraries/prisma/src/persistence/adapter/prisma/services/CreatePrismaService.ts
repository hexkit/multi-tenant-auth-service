import {
  type Builder,
  type BuilderAsync,
  type Wrapper,
} from '@multi-tenant-auth-service/patterns';

import { type PrismaCreationDelegate } from '../models/PrismaCreationDelegate.js';
import { BasePrismaService } from './BasePrismaService.js';

type CreateDelegate<TPrismaCreateArgs, TPrismaModel> = Pick<
  PrismaCreationDelegate<TPrismaCreateArgs, never, TPrismaModel>,
  'create'
>;

export abstract class CreatePrismaService<
  TModel,
  TCreateQuery,
  TPrismaCreateArgs,
  TPrismaModel,
  TTransactionClient,
> extends BasePrismaService<
  CreateDelegate<TPrismaCreateArgs, TPrismaModel>,
  TTransactionClient
> {
  readonly #modelFromPrismaModelBuilder:
    | Builder<TModel, [TPrismaModel]>
    | BuilderAsync<TModel, [TPrismaModel]>;

  readonly #prismaCreateArgsFromCreateQueryBuilder:
    | Builder<TPrismaCreateArgs, [TCreateQuery]>
    | BuilderAsync<TPrismaCreateArgs, [TCreateQuery]>;

  constructor(
    delegate: CreateDelegate<TPrismaCreateArgs, TPrismaModel>,
    modelFromPrismaModelBuilder:
      | Builder<TModel, [TPrismaModel]>
      | BuilderAsync<TModel, [TPrismaModel]>,
    prismaCreateArgsFromCreateQueryBuilder:
      | Builder<TPrismaCreateArgs, [TCreateQuery]>
      | BuilderAsync<TPrismaCreateArgs, [TCreateQuery]>,
  ) {
    super(delegate);

    this.#modelFromPrismaModelBuilder = modelFromPrismaModelBuilder;
    this.#prismaCreateArgsFromCreateQueryBuilder =
      prismaCreateArgsFromCreateQueryBuilder;
  }

  public async create(
    query: TCreateQuery,
    transaction?: Wrapper<unknown>,
  ): Promise<TModel> {
    const delegate: CreateDelegate<TPrismaCreateArgs, TPrismaModel> =
      await this._getDelegateFromWrapper(transaction);

    const prismaCreateArgs: TPrismaCreateArgs =
      await this.#prismaCreateArgsFromCreateQueryBuilder.build(query);

    const prismaModel: TPrismaModel = await delegate.create(prismaCreateArgs);

    return this.#modelFromPrismaModelBuilder.build(prismaModel);
  }
}
