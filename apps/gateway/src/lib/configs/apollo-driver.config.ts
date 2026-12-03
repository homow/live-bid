import path from "node:path";
import "@app/gateway/lib/configs/env";
import {NodeEnvEnum} from "@live-bid/contracts/enums";
import type {GraphQLContext} from "@app/gateway/types";
import {ConfigService} from "@app/gateway/common/modules";
import {ApolloDriver, ApolloDriverConfig} from "@nestjs/apollo";

export const createGraphqlConfigs = (
  config: ConfigService
): ApolloDriverConfig => {
  const isProduction: boolean = config.app.nodeEnv === NodeEnvEnum.production;

  return {
    autoSchemaFile: path.resolve(process.cwd(), './schema.graphql'),
    graphiql: !isProduction,
    sortSchema: true,
    playground: false,
    driver: ApolloDriver,
    introspection: !isProduction,
    stopOnApplicationShutdown: true,

    subscriptions: {
      "graphql-ws": true
    },

    context: ({req, res}: GraphQLContext) => ({req, res}),

    formatError: formattedError => ({
      message: formattedError.message,
      code: formattedError.extensions?.code,
      reason: formattedError.extensions?.errors,
      statusCode: formattedError.extensions?.statusCode,
      originalError: formattedError.extensions?.originalError,
    }),
  };
};
