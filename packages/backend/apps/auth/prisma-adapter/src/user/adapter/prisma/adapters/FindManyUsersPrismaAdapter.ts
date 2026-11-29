import { injectPrismaClient } from '@inversifyjs/prisma';
import { type FindManyUsersOutputPort } from '@multi-tenant-auth-service/auth-application';
import {
  type User,
  type UserFindQuery,
} from '@multi-tenant-auth-service/auth-domain';
import { inject, injectable } from 'inversify';

import {
  type Prisma,
  type PrismaClient,
  type User as PrismaUser,
} from '../../../../../generated/index.js';
import type * as runtime from '../../../../../generated/runtime/client.js';
import { BaseFindManyPrismaService } from '../../../../foundation/adapter/prisma/services/BaseFindManyPrismaService.js';
import { UserFromUserPrismaBuilder } from '../builders/UserFromUserPrismaBuilder.js';
import { UserPrismaFindManyArgsFromUserFindQueryBuilder } from '../builders/UserPrismaFindManyArgsFromUserFindQueryBuilder.js';

@injectable()
export class FindManyUsersPrismaAdapter
  extends BaseFindManyPrismaService<
    User,
    UserFindQuery,
    Prisma.UserFindManyArgs,
    PrismaUser
  >
  implements FindManyUsersOutputPort
{
  constructor(
    @injectPrismaClient
    client: PrismaClient,
    @inject(UserFromUserPrismaBuilder)
    userFromUserPrismaBuilder: UserFromUserPrismaBuilder,
    @inject(UserPrismaFindManyArgsFromUserFindQueryBuilder)
    userPrismaFindManyArgsFromUserFindQueryBuilder: UserPrismaFindManyArgsFromUserFindQueryBuilder,
  ) {
    super(
      client.user,
      userFromUserPrismaBuilder,
      userPrismaFindManyArgsFromUserFindQueryBuilder,
    );
  }

  protected _getDelegate(
    transactionClient: Omit<PrismaClient, runtime.ITXClientDenyList>,
  ): Prisma.UserDelegate<runtime.DefaultArgs, Prisma.PrismaClientOptions> {
    return transactionClient.user;
  }
}
