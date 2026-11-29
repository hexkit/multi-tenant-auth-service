declare module '@prisma/migrate' {
  import type { PrismaConfigInternal } from '@prisma/config';

  export interface MigrateCliCommand {
    parse(
      argv: string[],
      config: PrismaConfigInternal,
      baseDir: string,
    ): Promise<string | Error>;
  }

  interface MigrateCliCommandFactory {
    'new'(cliCommand: string): MigrateCliCommand;
  }

  const prismaMigrate: {
    MigrateDeploy: MigrateCliCommandFactory;
  };

  export default prismaMigrate;
}
