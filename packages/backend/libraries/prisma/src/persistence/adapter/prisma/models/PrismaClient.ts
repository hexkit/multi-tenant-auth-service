type TransactionIsolationLevel =
  | 'ReadUncommitted'
  | 'ReadCommitted'
  | 'RepeatableRead'
  | 'Serializable';

export interface PrismaClient<TTransactionClient> {
  $transaction: <TResult>(
    fn: (client: TTransactionClient) => Promise<TResult>,
    options?: {
      isolationLevel?: TransactionIsolationLevel;
      maxWait?: number;
      timeout?: number;
    },
  ) => Promise<TResult>;
}
