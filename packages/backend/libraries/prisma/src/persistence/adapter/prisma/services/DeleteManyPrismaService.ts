import {
  type Builder,
  type BuilderAsync,
  type Wrapper,
} from '@multi-tenant-auth-service/patterns';

import { type PrismaBatchPayload } from '../models/PrismaBatchPayload.js';
import { type PrismaDeletionDelegate } from '../models/PrismaDeletionDelegate.js';
import { BasePrismaService } from './BasePrismaService.js';

type DeleteManyDelegate<TPrismaDeleteManyArgs> = Pick<
  PrismaDeletionDelegate<never, TPrismaDeleteManyArgs, never>,
  'deleteMany'
>;

export abstract class DeleteManyPrismaService<
  TDeleteQuery,
  TPrismaDeleteManyArgs,
  TTransactionClient,
> extends BasePrismaService<
  DeleteManyDelegate<TPrismaDeleteManyArgs>,
  TTransactionClient
> {
  readonly #prismaDeleteManyArgsFromDeleteQueryBuilder:
    | Builder<TPrismaDeleteManyArgs, [TDeleteQuery]>
    | BuilderAsync<TPrismaDeleteManyArgs, [TDeleteQuery]>;

  constructor(
    delegate: DeleteManyDelegate<TPrismaDeleteManyArgs>,
    prismaDeleteManyArgsFromDeleteQueryBuilder:
      | Builder<TPrismaDeleteManyArgs, [TDeleteQuery]>
      | BuilderAsync<TPrismaDeleteManyArgs, [TDeleteQuery]>,
  ) {
    super(delegate);

    this.#prismaDeleteManyArgsFromDeleteQueryBuilder =
      prismaDeleteManyArgsFromDeleteQueryBuilder;
  }

  public async deleteMany(
    query: TDeleteQuery,
    transaction?: Wrapper<unknown>,
  ): Promise<number> {
    const delegate: DeleteManyDelegate<TPrismaDeleteManyArgs> =
      await this._getDelegateFromWrapper(transaction);

    const prismaDeleteManyArgs: TPrismaDeleteManyArgs =
      await this.#prismaDeleteManyArgsFromDeleteQueryBuilder.build(query);

    const batchPayload: PrismaBatchPayload =
      await delegate.deleteMany(prismaDeleteManyArgs);

    return batchPayload.count;
  }
}
