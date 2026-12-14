import z from "zod";
import {Global, Module} from "@nestjs/common";
import {EnvSchema} from './env.schema';
import {ConfigService} from "./config.service";
import {ConfigModule as NestConfigModule} from "@nestjs/config";

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: "apps/gateway/.env",
      validate: config => {
        const result = EnvSchema.safeParse(config);

        if (!result.success || result.error !== undefined) {
          const errors = z.treeifyError(result.error);
          throw new Error(`Invalid environment variables:\n${JSON.stringify(errors, null, 2)}`);
        }

        return result.data;
      }
    })
  ],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
