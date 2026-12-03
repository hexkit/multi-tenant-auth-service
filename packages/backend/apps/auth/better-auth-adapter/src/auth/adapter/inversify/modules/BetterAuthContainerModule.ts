import { betterAuth } from 'better-auth';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder } from '../../../../mail/application/builders/MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder.js';
import { MailDeliveryOptionsFromSendOtpMailOptionsBuilder } from '../../../../mail/application/builders/MailDeliveryOptionsFromSendOtpMailOptionsBuilder.js';
import { BetterAuthOptionsFromEnvBuilder } from '../../betterAuth/builders/BetterAuthOptionsFromEnvBuilder.js';
import { type AppBetterAuthOptions } from '../../betterAuth/models/AppBetterAuthOptions.js';
import { type BetterAuth } from '../../betterAuth/models/BetterAuth.js';
import { betterAuthServiceIdentifier } from '../models/betterAuthServiceIdentifier.js';

export class BetterAuthContainerModule extends ContainerModule {
  constructor() {
    super((containerModuleLoadOptions: ContainerModuleLoadOptions) => {
      containerModuleLoadOptions
        .bind(MailDeliveryOptionsFromSendEmailVerificationMailOptionsBuilder)
        .toSelf()
        .inSingletonScope();

      containerModuleLoadOptions
        .bind(MailDeliveryOptionsFromSendOtpMailOptionsBuilder)
        .toSelf()
        .inSingletonScope();

      containerModuleLoadOptions
        .bind(BetterAuthOptionsFromEnvBuilder)
        .toSelf()
        .inSingletonScope();

      containerModuleLoadOptions
        .bind(betterAuthServiceIdentifier)
        .toResolvedValue(
          (
            betterAuthOptionsFromEnvBuilder: BetterAuthOptionsFromEnvBuilder,
          ): BetterAuth<AppBetterAuthOptions> =>
            betterAuth(betterAuthOptionsFromEnvBuilder.build()),
          [BetterAuthOptionsFromEnvBuilder],
        );
    });
  }
}
