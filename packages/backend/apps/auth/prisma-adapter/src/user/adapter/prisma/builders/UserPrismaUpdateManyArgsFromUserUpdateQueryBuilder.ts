import {
  type UserFindQuery,
  type UserSetQuery,
  type UserUpdateQuery,
} from '@multi-tenant-auth-service/auth-domain';
import { type Builder } from '@multi-tenant-auth-service/patterns';
import { inject, injectable } from 'inversify';

import { type Prisma } from '../../../../../generated/index.js';
import { PrismaUpdateManyArgsFromUpdateQueryBuilder } from '../../../../foundation/adapter/prisma/builders/PrismaUpdateManyArgsFromUpdateQueryBuilder.js';
import { UserPrismaFindManyArgsFromUserFindQueryBuilder } from './UserPrismaFindManyArgsFromUserFindQueryBuilder.js';
import { UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder } from './UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder.js';

@injectable()
export class UserPrismaUpdateManyArgsFromUserUpdateQueryBuilder
  extends PrismaUpdateManyArgsFromUpdateQueryBuilder<
    UserFindQuery,
    UserSetQuery,
    Prisma.UserUpdateManyAndReturnArgs
  >
  implements Builder<Prisma.UserUpdateManyAndReturnArgs, [UserUpdateQuery]>
{
  constructor(
    @inject(UserPrismaFindManyArgsFromUserFindQueryBuilder)
    userPrismaFindManyArgsFromUserFindQueryBuilder: UserPrismaFindManyArgsFromUserFindQueryBuilder,
    @inject(UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder)
    userPrismaUpdateManyArgsDataFromUserSetQueryBuilder: UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder,
  ) {
    super(
      userPrismaFindManyArgsFromUserFindQueryBuilder,
      userPrismaUpdateManyArgsDataFromUserSetQueryBuilder,
    );
  }
}
