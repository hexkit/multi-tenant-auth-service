import { PrismaContainerModule as InversifyPrismaContainerModule } from '@inversifyjs/prisma';
import {
  findManyUsersOutputPortSymbol,
  updateManyUsersOutputPortSymbol,
} from '@multi-tenant-auth-service/auth-application';
import { EnvironmentService } from '@multi-tenant-auth-service/auth-env';
import { PrismaPg } from '@prisma/adapter-pg';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PrismaClient } from '../../../../../generated/index.js';
import { FindManyUsersPrismaAdapter } from '../../../../user/adapter/prisma/adapters/FindManyUsersPrismaAdapter.js';
import { UpdateManyUsersPrismaAdapter } from '../../../../user/adapter/prisma/adapters/UpdateManyUsersPrismaAdapter.js';
import { UserFromUserPrismaBuilder } from '../../../../user/adapter/prisma/builders/UserFromUserPrismaBuilder.js';
import { UserPrismaFindManyArgsFromUserFindQueryBuilder } from '../../../../user/adapter/prisma/builders/UserPrismaFindManyArgsFromUserFindQueryBuilder.js';
import { UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder } from '../../../../user/adapter/prisma/builders/UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder.js';
import { UserPrismaUpdateManyArgsFromUserUpdateQueryBuilder } from '../../../../user/adapter/prisma/builders/UserPrismaUpdateManyArgsFromUserUpdateQueryBuilder.js';

export class PrismaContainerModule extends ContainerModule {
  readonly #inversifyPrismaContainerModule: InversifyPrismaContainerModule<
    { connectionString: string },
    (environmentService: EnvironmentService) => { connectionString: string }
  >;

  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UserFromUserPrismaBuilder).toSelf().inSingletonScope();
      options
        .bind(UserPrismaFindManyArgsFromUserFindQueryBuilder)
        .toSelf()
        .inSingletonScope();
      options
        .bind(UserPrismaUpdateManyArgsFromUserUpdateQueryBuilder)
        .toSelf()
        .inSingletonScope();
      options
        .bind(UserPrismaUpdateManyArgsDataFromUserSetQueryBuilder)
        .toSelf()
        .inSingletonScope();

      options
        .bind(findManyUsersOutputPortSymbol)
        .to(FindManyUsersPrismaAdapter)
        .inSingletonScope();
      options
        .bind(updateManyUsersOutputPortSymbol)
        .to(UpdateManyUsersPrismaAdapter)
        .inSingletonScope();
    });

    this.#inversifyPrismaContainerModule = new InversifyPrismaContainerModule({
      adapter: {
        build: (options: { connectionString: string }) => new PrismaPg(options),
      },
      options: {
        factory: (
          environmentService: EnvironmentService,
        ): { connectionString: string } => ({
          connectionString:
            environmentService.getEnvironment().databaseConnectionString,
        }),
        params: [EnvironmentService],
      },
      PrismaClient,
    });
  }

  public override async load(
    options: ContainerModuleLoadOptions,
  ): Promise<void> {
    await Promise.all([
      super.load(options),
      this.#inversifyPrismaContainerModule.load(options),
    ]);
  }
}
