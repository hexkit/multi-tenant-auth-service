#!/usr/bin/env node

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  loadConfigFromFile,
  type LoadConfigFromFileError,
  type PrismaConfigInternal,
} from '@prisma/config';
import prismaMigrate, { type MigrateCliCommand } from '@prisma/migrate';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

const { MigrateDeploy } = prismaMigrate;

const CLI_COMMAND: string = 'auth-prisma-migrate';
const packageRootPath: string = fileURLToPath(
  new URL('../..', import.meta.url),
);

interface MigrateDeployArguments {
  config: string | undefined;
  schema: string | undefined;
}

function formatConfigLoadError(
  error: LoadConfigFromFileError,
  configFilePath: string,
): string {
  switch (error._tag) {
    case 'ConfigFileNotFound':
      return `Prisma config file was not found at ${configFilePath}.`;
    case 'ConfigFileSyntaxError':
    case 'ConfigLoadError':
    case 'UnknownError':
      return error.error.message;
  }
}

function resolveConfigFilePath(configPath: string | undefined): string {
  if (configPath === undefined) {
    return path.join(packageRootPath, 'prisma.config.ts');
  }

  return path.resolve(configPath);
}

function buildDeployArguments(schemaPath: string | undefined): string[] {
  if (schemaPath === undefined) {
    return [];
  }

  return [`--schema=${schemaPath}`];
}

async function loadPrismaConfig(
  configFilePath: string,
): Promise<PrismaConfigInternal> {
  const loadedConfig = await loadConfigFromFile({
    configFile: configFilePath,
  });

  if (loadedConfig.error !== undefined) {
    throw new Error(formatConfigLoadError(loadedConfig.error, configFilePath));
  }

  return loadedConfig.config;
}

async function deploy(argv: MigrateDeployArguments): Promise<number> {
  const configFilePath: string = resolveConfigFilePath(argv.config);
  const config: PrismaConfigInternal = await loadPrismaConfig(configFilePath);
  const migrateDeploy: MigrateCliCommand = MigrateDeploy.new(CLI_COMMAND);
  const result: string | Error = await migrateDeploy.parse(
    buildDeployArguments(argv.schema),
    config,
    path.dirname(configFilePath),
  );

  if (result instanceof Error) {
    console.error(result.message);
    return 1;
  }

  console.log(result);
  return 0;
}

async function main(): Promise<number> {
  const argv: MigrateDeployArguments = await yargs(hideBin(process.argv))
    .scriptName(CLI_COMMAND)
    .usage(
      [
        '$0 [options]',
        '',
        'Apply pending migrations to update the database schema in production/staging.',
        '',
        'The datasource URL configuration is read from the Prisma config file.',
      ].join('\n'),
    )
    .options({
      config: {
        describe: 'Custom path to your Prisma config file',
        type: 'string',
      },
      schema: {
        describe: 'Custom path to your Prisma schema',
        type: 'string',
      },
    })
    .example('$0', 'Deploy your pending migrations')
    .example('$0 --schema=./schema.prisma', 'Specify a schema')
    .help()
    .version(false)
    .wrap(null)
    .strict()
    .parseAsync();

  return deploy(argv);
}

try {
  const exitCode: number = await main();

  if (exitCode !== 0) {
    process.exit(exitCode);
  }
} catch (error: unknown) {
  const message: string =
    error instanceof Error ? error.message : 'Database migration failed.';

  console.error(message);
  process.exit(1);
}
