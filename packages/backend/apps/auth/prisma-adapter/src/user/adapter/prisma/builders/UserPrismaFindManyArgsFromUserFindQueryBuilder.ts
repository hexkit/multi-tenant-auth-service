import { type UserFindQuery } from '@multi-tenant-auth-service/auth-domain';
import { type Builder } from '@multi-tenant-auth-service/patterns';
import { injectable } from 'inversify';

import { type Prisma } from '../../../../../generated/index.js';

@injectable()
export class UserPrismaFindManyArgsFromUserFindQueryBuilder implements Builder<
  Prisma.UserFindManyArgs,
  [UserFindQuery]
> {
  public build(userFindQuery: UserFindQuery): Prisma.UserFindManyArgs {
    const findManyArgsWhere: Prisma.UserWhereInput = {};
    const findManyArgs: Prisma.UserFindManyArgs = {
      where: findManyArgsWhere,
    };

    if (userFindQuery.id !== undefined && userFindQuery.id.length > 0) {
      findManyArgsWhere.id = { in: userFindQuery.id };
    }

    if (userFindQuery.email !== undefined && userFindQuery.email.length > 0) {
      findManyArgsWhere.email = { in: userFindQuery.email };
    }

    return findManyArgs;
  }
}
