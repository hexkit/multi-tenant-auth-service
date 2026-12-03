import { type Wrapper } from '@multi-tenant-auth-service/patterns';

export interface TransactionWrapper<T> extends Wrapper<T>, AsyncDisposable {
  rollback(): Promise<void>;
  tryCommit(): Promise<void>;
}
