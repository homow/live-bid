import {Injectable} from "@nestjs/common";
import {EnvSchemaType} from "./env.schema";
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

  get redis() {
    return {
      port: this.config.get('REDIS_PORT', {infer: true}),
      host: this.config.get('REDIS_HOST', {infer: true}),
    };
  }

  get db() {
    return {
      url: this.config.get('DATABASE_URL', {infer: true}),
      serviceName: this.config.get('SERVICE_NAME', {infer: true}),
    };
  }

  get wordpress() {
    return {
      httpUrl: this.config.get('WORDPRESS_HTTP_URL', {infer: true}),
      secret: this.config.get('WORDPRESS_API_SECRET', {infer: true}),
      graphqlUrl: this.config.get('WORDPRESS_GRAPHQL_URL', {infer: true}),
      postsPath: this.config.get('WORDPRESS_URL_LIVEBID_POSTS_PATH', {infer: true}),
      usersPath: this.config.get('WORDPRESS_URL_LIVEBID_USERS_PATH', {infer: true}),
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
