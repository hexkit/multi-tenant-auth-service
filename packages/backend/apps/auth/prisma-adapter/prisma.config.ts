/// <reference types="node" />

import 'dotenv/config';

import path from 'node:path';

import { defineConfig, env, type PrismaConfig } from '@prisma/config';

function buildDatasource(): NonNullable<PrismaConfig['datasource']> {
  const datasource: NonNullable<PrismaConfig['datasource']> = {
    url: env('AUTH_DATABASE_CONNECTION_STRING'),
  };

  let shadowDatabaseConnectionString: string | undefined;

  try {
    shadowDatabaseConnectionString = env(
      'AUTH_SHADOW_DATABASE_CONNECTION_STRING',
    ) as string | undefined;
  } catch (_error: unknown) {
    shadowDatabaseConnectionString = undefined;
  }

  if (shadowDatabaseConnectionString !== undefined) {
    datasource.shadowDatabaseUrl = shadowDatabaseConnectionString;
  }

  return datasource;
}

export default defineConfig({
  datasource: buildDatasource(),
  schema: path.join('prisma', 'schema.prisma'),
});
