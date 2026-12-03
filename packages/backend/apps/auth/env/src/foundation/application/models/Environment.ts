export interface MailConfig {
  defaultAddress: string;
  host: string;
  password: string;
  port: number;
  user: string;
  useTls: boolean;
  verificationCallbackUrl: string;
}

export interface Environment {
  corsAllowHeaders: string[];
  corsAllowMethods: string[];
  corsCredentials: boolean;
  corsExposeHeaders: string[];
  corsOrigins: string[];
  databaseConnectionString: string;
  host: string;
  mail: MailConfig;
  port: number;
}
