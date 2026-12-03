import { CorsMiddleware } from '@inversifyjs/http-hono';
import {
  type Environment,
  EnvironmentService,
} from '@multi-tenant-auth-service/auth-env';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

export class AppContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CorsMiddleware).toResolvedValue(
        (environmentService: EnvironmentService): CorsMiddleware => {
          const environment: Environment = environmentService.getEnvironment();

          return new CorsMiddleware({
            allowHeaders: environment.corsAllowHeaders,
            allowMethods: environment.corsAllowMethods,
            credentials: environment.corsCredentials,
            exposeHeaders: environment.corsExposeHeaders,
            origin: environment.corsOrigins,
          });
        },
        [EnvironmentService],
      );
    });
  }
}
