import { type Wrapper } from '@multi-tenant-auth-service/patterns';

import { PrismaTransactionWrapper } from '../models/PrismaTransactionWrapper.js';

export abstract class BasePrismaService<TDelegate, TTransactionClient> {
  protected readonly _delegate: TDelegate;

  constructor(delegate: TDelegate) {
    this._delegate = delegate;
  }

  protected async _getDelegateFromWrapper(
    transaction?: Wrapper<unknown>,
  ): Promise<TDelegate> {
    if (transaction === undefined) {
      return this._delegate;
    }

    const transactionClient: TTransactionClient =
      await this.#getTransactionClient(transaction);

    return this._getDelegate(transactionClient);
  }

  protected abstract _getDelegate(
    transactionClient: TTransactionClient,
  ): TDelegate;

  async #getTransactionClient(
    transaction: Wrapper<unknown>,
  ): Promise<TTransactionClient> {
    if (!PrismaTransactionWrapper.is<TTransactionClient>(transaction)) {
      throw new Error(
        'Invalid transaction wrapper provided. Expected a PrismaTransactionWrapper.',
      );
    }

    return transaction.unwrap();
  }
}
