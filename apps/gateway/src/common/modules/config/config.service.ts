import {Injectable} from "@nestjs/common";
import type {EnvSchemaType} from './env.schema';
import {ConfigService as NestConfigService} from "@nestjs/config";

@Injectable()
export class ConfigService {
  constructor(
    private readonly config: NestConfigService<EnvSchemaType, true>
  ) {}

  get app() {
    return {
      port: this.config.get('PORT', {infer: true}),
      host: this.config.get('HOST', {infer: true}),
      baseUrl: this.config.get('BASE_URL', {infer: true}),
      apiVersion: this.config.get('API_VERSION', {infer: true}),
      nodeEnv: this.config.get('NODE_ENV', {infer: true}),
      name: this.config.get('APPLICATION_NAME', {infer: true}),
      clientUrl: this.config.get('CLIENT_URL', {infer: true}),
    };
  }

  get redis() {
    return {
      port: this.config.get('REDIS_PORT', {infer: true}),
      host: this.config.get('REDIS_HOST', {infer: true}),
    };
  }

  get auth() {
    return {
      jwtSecret: this.config.get('JWT_SECRET', {infer: true}),
    };
  }
}
