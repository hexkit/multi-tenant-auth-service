import {
  type Environment,
  EnvironmentService,
} from '@multi-tenant-auth-service/auth-env';
import { type MailDeliveryOptions } from '@multi-tenant-auth-service/mail-application';
import { type Builder } from '@multi-tenant-auth-service/patterns';
import { inject, injectable } from 'inversify';

import { type SendEmailVerificationMailOptions } from '../models/SendEmailVerificationMailOptions.js';

const SUBJECT: string = 'Email verification';
const TOKEN_QUERY_PARAM: string = 'token';

@injectable()
export class MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder implements Builder<
  MailDeliveryOptions,
  [SendEmailVerificationMailOptions]
> {
  readonly #sourceMailAddress: string;
  readonly #verificationCallbackUrl: string;

  constructor(
    @inject(EnvironmentService)
    environmentService: EnvironmentService,
  ) {
    const environment: Environment = environmentService.getEnvironment();

    this.#sourceMailAddress = environment.mail.defaultAddress;
    this.#verificationCallbackUrl = environment.mail.verificationCallbackUrl;
  }

  public build(options: SendEmailVerificationMailOptions): MailDeliveryOptions {
    return {
      from: this.#sourceMailAddress,
      html: this.#buildHtmlMessage(options),
      subject: SUBJECT,
      to: [options.email],
    };
  }

  #buildHtmlMessage(options: SendEmailVerificationMailOptions): string {
    const verificationUrl: string = this.#buildVerificationUrl(options.token);

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=">
    <title>${SUBJECT}</title>
  </head>
  <body style="font-size: 16px; font-weight: 400; letter-spacing: 0em; margin: 0; padding-bottom: 40px; padding-right: 40px; text-align: left;">
    <table style="border:0;width:100%">
      <tbody>
        <tr>
          <td style="padding-bottom: 6px; padding-top: 38px;">
            Dear user,
            <br>
            An email verification has been requested. Please verify your email address by visiting <a href="${verificationUrl}">${verificationUrl}</a>.
          </td>
        </tr>
      </tbody>
    </table>
  </body>
</html>`;
  }

  #buildVerificationUrl(token: string): string {
    const verificationUrl: URL = new URL(this.#verificationCallbackUrl);

    verificationUrl.searchParams.set(TOKEN_QUERY_PARAM, token);

    return verificationUrl.toString();
  }
}
