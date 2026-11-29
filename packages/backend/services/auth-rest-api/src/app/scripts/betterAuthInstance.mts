#!/usr/bin/env node

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { type BetterAuth } from '@inversifyjs/http-better-auth';
import {
  type AppBetterAuthOptions,
  betterAuthServiceIdentifier,
} from '@multi-tenant-auth-service/auth-better-auth-adapter';
import { generatePrismaSchema, type SchemaGeneratorResult } from 'auth/api';
import { type Container } from 'inversify';

import { buildContainer } from '../adapter/inversify/calculations/buildContainer.js';

const adapterEntryUrl: string = import.meta
  .resolve('@multi-tenant-auth-service/auth-prisma-adapter/package.json');
const schemaFilePath: string = fileURLToPath(
  new URL('./prisma/schema.prisma', adapterEntryUrl),
);

const container: Container = await buildContainer();

const betterAuth: BetterAuth<AppBetterAuthOptions> = await container.getAsync(
  betterAuthServiceIdentifier,
);

const schema: SchemaGeneratorResult = await generatePrismaSchema({
  adapter: betterAuth.options.database(betterAuth.options),
  file: schemaFilePath,
  options: betterAuth.options,
});

if (schema.code === undefined || schema.code.length === 0) {
  console.log(`Prisma schema is already up to date at ${schemaFilePath}`);
} else {
  await mkdir(path.dirname(schemaFilePath), { recursive: true });
  await writeFile(schemaFilePath, schema.code);
  console.log(`Prisma schema written to ${schemaFilePath}`);
}

for (const problem of schema.schemaProblems ?? []) {
  console.warn(problem);
}
