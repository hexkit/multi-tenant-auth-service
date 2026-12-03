import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

vitest.mock(import('@multi-tenant-auth-service/auth-prisma-adapter'));
vitest.mock(import('better-auth/plugins'));
vitest.mock(import('better-auth/adapters/prisma'));

import { type FindManyUsersOutputPort } from '@multi-tenant-auth-service/auth-application';
import { type PrismaClient } from '@multi-tenant-auth-service/auth-prisma-adapter';
import {
  type MailDeliveryOptions,
  type MailDeliveryOutputPort,
} from '@multi-tenant-auth-service/mail-application';
import { type User } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import {
  admin,
  emailOTP,
  openAPI,
  organization,
  twoFactor,
} from 'better-auth/plugins';

import { type MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder } from '../../../../mail/application/builders/MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.js';
import { type MailDeliveryOptionsFromSendOtpMailOptionsBuilder } from '../../../../mail/application/builders/MailDeliveryOptionsFromSendOtpMailOptionsBuilder.js';
import { type AppBetterAuthOptions } from '../models/AppBetterAuthOptions.js';
import { BetterAuthOptionsFromEnvBuilder } from './BetterAuthOptionsFromEnvBuilder.js';

type PrismaAdapterResult = ReturnType<typeof prismaAdapter>;

describe(BetterAuthOptionsFromEnvBuilder, () => {
  let findManyUsersOutputPortFixture: FindManyUsersOutputPort;
  let mailDeliveryOutputPortMock: Mocked<MailDeliveryOutputPort>;
  let mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder: Mocked<MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder>;
  let mailDeliveryOptionsFromSendOtpMailOptionsBuilder: Mocked<MailDeliveryOptionsFromSendOtpMailOptionsBuilder>;
  let prismaClientFixture: PrismaClient;

  let betterAuthOptionsFromEnvBuilder: BetterAuthOptionsFromEnvBuilder;

  beforeAll(() => {
    findManyUsersOutputPortFixture =
      Symbol() as unknown as FindManyUsersOutputPort;
    mailDeliveryOutputPortMock = {
      send: vitest.fn(),
    };
    mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder = {
      build: vitest.fn(),
    } as Partial<
      Mocked<MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder>
    > as Mocked<MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder>;
    mailDeliveryOptionsFromSendOtpMailOptionsBuilder = {
      build: vitest.fn(),
    } as Partial<
      Mocked<MailDeliveryOptionsFromSendOtpMailOptionsBuilder>
    > as Mocked<MailDeliveryOptionsFromSendOtpMailOptionsBuilder>;

    prismaClientFixture = Symbol() as unknown as PrismaClient;

    betterAuthOptionsFromEnvBuilder = new BetterAuthOptionsFromEnvBuilder(
      findManyUsersOutputPortFixture,
      mailDeliveryOutputPortMock,
      mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder,
      mailDeliveryOptionsFromSendOtpMailOptionsBuilder,
      prismaClientFixture,
    );
  });

  describe('.build', () => {
    describe('when called', () => {
      let prismaAdapterResult: PrismaAdapterResult;
      let adminResult: ReturnType<typeof admin>;
      let emailOtpResult: ReturnType<typeof emailOTP>;
      let organizationResult: ReturnType<typeof organization>;
      let openApiResult: ReturnType<typeof openAPI>;
      let twoFactorResult: ReturnType<typeof twoFactor>;

      let result: AppBetterAuthOptions;

      beforeAll(() => {
        prismaAdapterResult = Symbol() as unknown as PrismaAdapterResult;
        adminResult = Symbol() as ReturnType<typeof admin>;
        emailOtpResult = Symbol() as unknown as ReturnType<typeof emailOTP>;
        organizationResult = Symbol() as unknown as ReturnType<
          typeof organization
        >;
        openApiResult = Symbol() as unknown as ReturnType<typeof openAPI>;
        twoFactorResult = Symbol() as unknown as ReturnType<typeof twoFactor>;

        vitest.mocked(prismaAdapter).mockReturnValueOnce(prismaAdapterResult);
        vitest.mocked(admin).mockReturnValueOnce(adminResult);
        vitest.mocked(emailOTP).mockReturnValueOnce(emailOtpResult);
        vitest.mocked(organization).mockReturnValueOnce(organizationResult);
        vitest.mocked(openAPI).mockReturnValueOnce(openApiResult);
        vitest.mocked(twoFactor).mockReturnValueOnce(twoFactorResult);

        result = betterAuthOptionsFromEnvBuilder.build();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call prismaAdapter()', () => {
        expect(prismaAdapter).toHaveBeenCalledExactlyOnceWith(
          prismaClientFixture,
          {
            provider: 'postgresql',
          },
        );
      });

      it('should call emailOTP()', () => {
        expect(emailOTP).toHaveBeenCalledExactlyOnceWith({
          sendVerificationOTP: expect.any(Function),
        });
      });

      it('should call organization()', () => {
        expect(organization).toHaveBeenCalledExactlyOnceWith({
          allowUserToCreateOrganization: expect.any(Function),
        });
      });

      it('should call openAPI()', () => {
        expect(openAPI).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call twoFactor()', () => {
        expect(twoFactor).toHaveBeenCalledExactlyOnceWith();
      });

      it('should return expected result', () => {
        const expected: AppBetterAuthOptions = {
          database: prismaAdapterResult,
          emailAndPassword: {
            enabled: true,
            requireEmailVerification: true,
          },
          emailVerification: {
            sendVerificationEmail: expect.any(
              Function,
            ) as AppBetterAuthOptions['emailVerification']['sendVerificationEmail'],
          },
          logger: {
            disabled: false,
            level: 'debug',
          },
          plugins: [
            adminResult,
            emailOtpResult,
            organizationResult,
            openApiResult,
            twoFactorResult,
          ],
          trustedOrigins: ['*'],
        };

        expect(result).toStrictEqual(expected);
      });

      describe('.emailVerification.sendVerificationEmail', () => {
        describe('when called', () => {
          let emailFixture: string;
          let tokenFixture: string;
          let mailDeliveryOptionsFixture: MailDeliveryOptions;

          beforeAll(async () => {
            emailFixture = 'mail@example.com';
            tokenFixture = 'verification-token';
            mailDeliveryOptionsFixture = {
              from: 'from@example.com',
              subject: 'Email verification',
              to: [emailFixture],
            };

            mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.build.mockReturnValueOnce(
              mailDeliveryOptionsFixture,
            );

            await result.emailVerification.sendVerificationEmail({
              token: tokenFixture,
              url: 'https://auth.example.com/api/auth/verify-email?token=verification-token',
              user: {
                email: emailFixture,
                name: 'username',
              } as User,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.build()', () => {
            expect(
              mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.build,
            ).toHaveBeenCalledExactlyOnceWith({
              email: emailFixture,
              token: tokenFixture,
            });
          });

          it('should call mailDeliveryOutputPort.send()', () => {
            expect(
              mailDeliveryOutputPortMock.send,
            ).toHaveBeenCalledExactlyOnceWith(mailDeliveryOptionsFixture);
          });
        });
      });
    });
  });
});
