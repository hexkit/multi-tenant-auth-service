import { type PrismaBatchPayload } from './PrismaBatchPayload.js';

export interface PrismaDeletionDelegate<TDeleteArgs, TDeleteManyArgs, TModel> {
  delete(args: TDeleteArgs): Promise<TModel>;
  deleteMany(args?: TDeleteManyArgs): Promise<PrismaBatchPayload>;
}
