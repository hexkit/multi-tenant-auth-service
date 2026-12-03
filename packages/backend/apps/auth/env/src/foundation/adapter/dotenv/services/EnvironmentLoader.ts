import { DotEnvLoader } from '@multi-tenant-auth-service/dotenv-adapter';
import { bool, cleanEnv, json, num, str, url } from 'envalid';
import { injectable } from 'inversify';

import { type Environment } from '../../../application/models/Environment.js';
import { type EnvironmentRaw } from '../../../application/models/EnvironmentRaw.js';

const DEFAULT_DOT_ENV_PATH: string = '.env';
const DOT_ENV_PATH_ENV_VAR: string = 'APP_DOT_ENV_PATH';
const DOT_ENV_ENABLED_ENV_VAR: string = 'APP_DOT_ENV_ENABLED';

@injectable()
export class EnvironmentLoader extends DotEnvLoader<Environment> {
  public static build(): EnvironmentLoader {
    const dotEnvPath: string =
      process.env[DOT_ENV_PATH_ENV_VAR] ?? DEFAULT_DOT_ENV_PATH;

    const environmentLoader: EnvironmentLoader = new EnvironmentLoader(
      dotEnvPath,
    );

    return environmentLoader;
  }

  protected _parseEnv(env: Record<string, string>): Environment {
    const rawEnv: EnvironmentRaw = cleanEnv(env, {
      AUTH_CORS_ALLOW_HEADERS: json(),
      AUTH_CORS_ALLOW_METHODS: json(),
      AUTH_CORS_CREDENTIALS: bool(),
      AUTH_CORS_EXPOSE_HEADERS: json(),
      AUTH_CORS_ORIGINS: json(),
      AUTH_DATABASE_CONNECTION_STRING: url(),
      AUTH_HOST: str(),
      AUTH_MAIL_DEFAULT_ADDRESS: str(),
      AUTH_MAIL_HOST: str(),
      AUTH_MAIL_PASSWORD: str({ default: '' }),
      AUTH_MAIL_PORT: num(),
      AUTH_MAIL_USE_TLS: bool(),
      AUTH_MAIL_USER: str({ default: '' }),
      AUTH_MAIL_VERIFICATION_CALLBACK_URL: url(),
      AUTH_PORT: num(),
    });

    return {
      corsAllowHeaders: rawEnv.AUTH_CORS_ALLOW_HEADERS,
      corsAllowMethods: rawEnv.AUTH_CORS_ALLOW_METHODS,
      corsCredentials: rawEnv.AUTH_CORS_CREDENTIALS,
      corsExposeHeaders: rawEnv.AUTH_CORS_EXPOSE_HEADERS,
      corsOrigins: rawEnv.AUTH_CORS_ORIGINS,
      databaseConnectionString: rawEnv.AUTH_DATABASE_CONNECTION_STRING,
      host: rawEnv.AUTH_HOST,
      mail: {
        defaultAddress: rawEnv.AUTH_MAIL_DEFAULT_ADDRESS,
        host: rawEnv.AUTH_MAIL_HOST,
        password: rawEnv.AUTH_MAIL_PASSWORD,
        port: rawEnv.AUTH_MAIL_PORT,
        user: rawEnv.AUTH_MAIL_USER,
        useTls: rawEnv.AUTH_MAIL_USE_TLS,
        verificationCallbackUrl: rawEnv.AUTH_MAIL_VERIFICATION_CALLBACK_URL,
      },
      port: rawEnv.AUTH_PORT,
    };
  }

  protected override _shouldParseEnvFile(): boolean {
    return process.env[DOT_ENV_ENABLED_ENV_VAR] !== 'false';
  }
}
