import {ONE_MINUTE_MS} from "@live-bid/services/lib";
import {NodeEnvEnum} from "@live-bid/contracts/enums";
import {ConfigService} from "@app/gateway/common/modules";
import type {ThrottlerModuleOptions} from "@nestjs/throttler";

export const createThrottlerConfig = (config: ConfigService): ThrottlerModuleOptions => {
  const isProduction = config.app.nodeEnv === NodeEnvEnum.production;
  const blockDuration: number = isProduction ? ONE_MINUTE_MS * 2 : ONE_MINUTE_MS;

  return {
    throttlers: [{
      ttl: isProduction ? ONE_MINUTE_MS : ONE_MINUTE_MS / 6,
      limit: isProduction ? 30 : 1000,
      blockDuration
    }],
    errorMessage: (): string => `Too many requests. Try again ${blockDuration / ONE_MINUTE_MS} minutes later.`,
  };
};
