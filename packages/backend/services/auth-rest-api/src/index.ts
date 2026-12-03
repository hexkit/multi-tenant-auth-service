import { serve } from '@hono/node-server';
import {
  CorsMiddleware,
  InversifyHonoHttpAdapter,
} from '@inversifyjs/http-hono';
import { ConsoleLogger } from '@inversifyjs/logger';
import {
  type Environment,
  EnvironmentService,
} from '@multi-tenant-auth-service/auth-env';
import { type Hono } from 'hono';

import { buildContainer } from './app/adapter/inversify/calculations/buildContainer.js';

async function main(): Promise<void> {
  const container = await buildContainer();

  const httpAdapter: InversifyHonoHttpAdapter = new InversifyHonoHttpAdapter(
    container,
    {
      logger: new ConsoleLogger(),
    },
  );

  httpAdapter.applyGlobalMiddleware(CorsMiddleware);

  const environment: Environment = container
    .get(EnvironmentService)
    .getEnvironment();

  const app: Hono = await httpAdapter.build();

  serve({
    fetch: app.fetch,
    hostname: environment.host,
    port: environment.port,
  });
}

await main();
