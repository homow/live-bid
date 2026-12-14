import helmet from "helmet";
import {Logger} from "nestjs-pino";
import "@app/gateway/lib/configs/env";
import {AppModule} from './app.module';
import {NestFactory} from '@nestjs/core';
import cookieParser from "cookie-parser";
import {VersioningType} from "@nestjs/common";
import {ConfigService} from "@app/gateway/common/modules";
import {NestExpressApplication} from "@nestjs/platform-express";
import {catchBootstraps, thenBootstraps} from "@live-bid/services/bootstrap";

const PORT: number = Number(process.env.PORT || 3001);
const isProduction: boolean = process.env.NODE_ENV === 'production';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: isProduction
      ? ["error", "warn"]
      : ["log", "error", "debug", "warn", "verbose", "fatal"],
    bufferLogs: true,
  });

  const config = app.get(ConfigService);

  app.setGlobalPrefix(config.app.baseUrl);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: config.app.apiVersion
  });

  app.enableShutdownHooks();
  app.set("trust proxy", 1);

  app.use(cookieParser());
  app.useLogger(app.get(Logger));

  app.use(helmet({
    contentSecurityPolicy: isProduction ? undefined : false,
    crossOriginEmbedderPolicy: false
  }));
  app.enableCors({
    credentials: true,
    origin: config.app.clientUrl,
  });

  await app.listen(PORT, config.app.host);
}

bootstrap()
  .then(() => thenBootstraps({
    port: PORT,
    graphqlPath: "/graphql",
  }))
  .catch(e => catchBootstraps(e as Error));
