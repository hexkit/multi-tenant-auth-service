export interface EnvironmentRaw {
  AUTH_CORS_ALLOW_HEADERS: string[];
  AUTH_CORS_ALLOW_METHODS: string[];
  AUTH_CORS_CREDENTIALS: boolean;
  AUTH_CORS_EXPOSE_HEADERS: string[];
  AUTH_CORS_ORIGINS: string[];
  AUTH_DATABASE_CONNECTION_STRING: string;
  AUTH_HOST: string;
  AUTH_MAIL_DEFAULT_ADDRESS: string;
  AUTH_MAIL_HOST: string;
  AUTH_MAIL_PASSWORD: string;
  AUTH_MAIL_PORT: number;
  AUTH_MAIL_USE_TLS: boolean;
  AUTH_MAIL_USER: string;
  AUTH_MAIL_VERIFICATION_CALLBACK_URL: string;
  AUTH_PORT: number;
}
