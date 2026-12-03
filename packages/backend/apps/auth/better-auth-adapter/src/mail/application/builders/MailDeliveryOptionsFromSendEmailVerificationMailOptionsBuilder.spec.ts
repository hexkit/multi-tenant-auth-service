import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import {
  type Environment,
  type EnvironmentService,
  type MailConfig,
} from '@multi-tenant-auth-service/auth-env';
import { type MailDeliveryOptions } from '@multi-tenant-auth-service/mail-application';

import { type SendEmailVerificationMailOptions } from '../models/SendEmailVerificationMailOptions.js';
import { MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder } from './MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.js';

describe(MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder, () => {
  let environmentFixture: Environment;

  let environmentServiceMock: Mocked<EnvironmentService>;
  let mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder: MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder;

  beforeAll(() => {
    environmentFixture = {
      mail: {
        defaultAddress: 'default@example.com',
        verificationCallbackUrl: 'http://localhost:3000/verify-email',
      } as Partial<MailConfig>,
    } as Partial<Environment> as Environment;

    environmentServiceMock = {
      getEnvironment: vitest.fn(),
    } as Partial<Mocked<EnvironmentService>> as Mocked<EnvironmentService>;

    environmentServiceMock.getEnvironment.mockReturnValue(environmentFixture);

    mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder =
      new MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder(
        environmentServiceMock,
      );
  });

  describe('.build', () => {
    let sendEmailVerificationMailOptionsFixture: SendEmailVerificationMailOptions;

    beforeAll(() => {
      sendEmailVerificationMailOptionsFixture = {
        email: 'mail@example.com',
        token: 'verification-token',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result =
          mailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.build(
            sendEmailVerificationMailOptionsFixture,
          );
      });

      it('should return MailDeliveryOptions', () => {
        const expected: MailDeliveryOptions = {
          from: environmentFixture.mail.defaultAddress,
          html: expect.stringContaining(
            `${environmentFixture.mail.verificationCallbackUrl}?token=${sendEmailVerificationMailOptionsFixture.token}`,
          ) as string,
          subject: expect.any(String) as string,
          to: [sendEmailVerificationMailOptionsFixture.email],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
