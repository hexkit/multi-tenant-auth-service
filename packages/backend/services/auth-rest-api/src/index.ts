import { serve } from '@hono/node-server';
import {
  type BetterAuth,
  BetterAuthHonoContainerModule,
} from '@inversifyjs/http-better-auth';
import { InversifyHonoHttpAdapter } from '@inversifyjs/http-hono';
import { ConsoleLogger } from '@inversifyjs/logger';
import {
  type AppBetterAuthOptions,
  BetterAuthContainerModule,
  betterAuthServiceIdentifier,
} from '@multi-tenant-auth-service/auth-better-auth-adapter';
import {
  EnvContainerModule,
  type Environment,
  EnvironmentService,
} from '@multi-tenant-auth-service/auth-env';
import { MailContainerModule } from '@multi-tenant-auth-service/auth-nodemailer-adapter';
import { PrismaContainerModule } from '@multi-tenant-auth-service/auth-prisma-adapter';
import { type MailClientOptions } from '@multi-tenant-auth-service/mail-application';
import { type Hono } from 'hono';
import { Container } from 'inversify';

async function main(): Promise<void> {
  const container = new Container();

  await container.loadAsync(
    new BetterAuthContainerModule(),
    new BetterAuthHonoContainerModule<
      AppBetterAuthOptions,
      (
        betterAuthService: BetterAuth<AppBetterAuthOptions>,
      ) => BetterAuth<AppBetterAuthOptions>
    >(
      '',
      (
        betterAuthService: BetterAuth<AppBetterAuthOptions>,
      ): BetterAuth<AppBetterAuthOptions> => betterAuthService,
      [betterAuthServiceIdentifier],
    ),
    new EnvContainerModule(),
    new MailContainerModule({
      inject: [EnvironmentService],
      useFactory: (service: EnvironmentService): MailClientOptions => {
        const env: Environment = service.getEnvironment();

        return {
          auth: {
            password: env.mail.password,
            user: env.mail.user,
          },
          host: env.mail.host,
          port: env.mail.port,
          useTls: env.mail.useTls,
        };
      },
    }),
    new PrismaContainerModule(),
  );

  const httpAdapter: InversifyHonoHttpAdapter = new InversifyHonoHttpAdapter(
    container,
    {
      logger: new ConsoleLogger(),
    },
  );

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
