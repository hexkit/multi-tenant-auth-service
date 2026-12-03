import { injectPrismaClient } from '@inversifyjs/prisma';
import {
  type FindManyUsersOutputPort,
  findManyUsersOutputPortSymbol,
} from '@multi-tenant-auth-service/auth-application';
import { type User } from '@multi-tenant-auth-service/auth-domain';
import { type PrismaClient } from '@multi-tenant-auth-service/auth-prisma-adapter';
import {
  type MailDeliveryOutputPort,
  mailDeliveryOutputPortSymbol,
} from '@multi-tenant-auth-service/mail-application';
import { type Builder } from '@multi-tenant-auth-service/patterns';
import {
  type BetterAuthOptions,
  type PrettifyDeep,
  type User as InferUser,
} from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import {
  admin,
  emailOTP,
  openAPI,
  organization,
  twoFactor,
} from 'better-auth/plugins';
import { inject, injectable } from 'inversify';

import { MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder } from '../../../../mail/application/builders/MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.js';
import { MailDeliveryOptionsFromSendOtpMailOptionsBuilder } from '../../../../mail/application/builders/MailDeliveryOptionsFromSendOtpMailOptionsBuilder.js';
import { type AppBetterAuthOptions } from '../models/AppBetterAuthOptions.js';

const BETTER_AUTH_ADMIN_ROLE: string = 'admin';

@injectable()
export class BetterAuthOptionsFromEnvBuilder implements Builder<AppBetterAuthOptions> {
  readonly #findManyUsersOutputPort: FindManyUsersOutputPort;
  readonly #mailDeliveryOutputPort: MailDeliveryOutputPort;
  readonly #mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder: MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder;
  readonly #mailDeliveryOptionsFromSendOtpMailOptionsBuilder: MailDeliveryOptionsFromSendOtpMailOptionsBuilder;
  readonly #prismaClient: PrismaClient;

  constructor(
    @inject(findManyUsersOutputPortSymbol)
    findManyUsersOutputPort: FindManyUsersOutputPort,
    @inject(mailDeliveryOutputPortSymbol)
    mailDeliveryOutputPort: MailDeliveryOutputPort,
    @inject(MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder)
    mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder: MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder,
    @inject(MailDeliveryOptionsFromSendOtpMailOptionsBuilder)
    mailDeliveryOptionsFromSendOtpMailOptionsBuilder: MailDeliveryOptionsFromSendOtpMailOptionsBuilder,
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#findManyUsersOutputPort = findManyUsersOutputPort;
    this.#mailDeliveryOutputPort = mailDeliveryOutputPort;
    this.#mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder =
      mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder;
    this.#mailDeliveryOptionsFromSendOtpMailOptionsBuilder =
      mailDeliveryOptionsFromSendOtpMailOptionsBuilder;
    this.#prismaClient = prismaClient;
  }

  public build(): AppBetterAuthOptions {
    const options: AppBetterAuthOptions = {
      database: prismaAdapter(this.#prismaClient, {
        provider: 'postgresql',
      }),
      emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
      },
      emailVerification: {
        sendVerificationEmail: async ({ token, user }): Promise<void> => {
          await this.#mailDeliveryOutputPort.send(
            this.#mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.build(
              {
                email: user.email,
                token,
              },
            ),
          );
        },
      },
      logger: {
        disabled: false,
        level: 'debug',
      },
      plugins: [
        admin(),
        emailOTP({
          sendVerificationOTP: async ({
            email,
            otp,
            type,
          }: {
            email: string;
            otp: string;
            type:
              | 'sign-in'
              | 'email-verification'
              | 'change-email'
              | 'forget-password';
          }): Promise<void> => {
            await this.#mailDeliveryOutputPort.send(
              this.#mailDeliveryOptionsFromSendOtpMailOptionsBuilder.build({
                email,
                otp,
                type,
              }),
            );
          },
        }),
        organization({
          allowUserToCreateOrganization: async (
            user: PrettifyDeep<InferUser<AppBetterAuthOptions['user']>>,
          ) => {
            const [domainUser]: User[] =
              await this.#findManyUsersOutputPort.findMany({
                id: [user.id],
              });

            return domainUser?.role === BETTER_AUTH_ADMIN_ROLE;
          },
        }),
        openAPI(),
        twoFactor(),
      ],
      trustedOrigins: ['*'],
    } satisfies BetterAuthOptions;

    return options;
  }
}
