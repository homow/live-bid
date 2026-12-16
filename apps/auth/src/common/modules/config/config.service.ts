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
      nodeEnv: this.config.get('NODE_ENV', {infer: true}),
    };
  }

  get client() {
    return {
      url: this.config.get('CLIENT_URL', {infer: true}),
      name: this.config.get('CLIENT_NAME', {infer: true}),
      dashboardUrl: this.config.get('CLIENT_DASHBOARD_URL', {infer: true}),
      loginUrl: this.config.get('CLIENT_LOGIN_URL', {infer: true}),
      forgotPasswordUrl: this.config.get('CLIENT_FORGOT_PASSWORD_URL', {infer: true}),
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
      jwtExpires: this.config.get('JWT_EXPIRES', {infer: true}),
    };
  }

  get db() {
    return {
      url: this.config.get('DATABASE_URL', {infer: true}),
      serviceName: this.config.get('SERVICE_NAME', {infer: true}),
    };
  }

  // noinspection DuplicatedCode
  get email() {
    return {
      user: this.config.get('EMAIL_USER', {infer: true}),
      pass: this.config.get('EMAIL_PASS', {infer: true}),
      from: this.config.get('EMAIL_FROM', {infer: true}),
      host: this.config.get('EMAIL_HOST', {infer: true}),
      replay: this.config.get('EMAIL_REPLAY', {infer: true}),
      service: this.config.get('EMAIL_SERVICE', {infer: true}),
      nonCriticalEnabled: this.config.get('EMAIL_NON_CRITICAL_ENABLED', {infer: true}),
    };
  }
}
