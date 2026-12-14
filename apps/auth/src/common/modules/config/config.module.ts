import z from "zod";
import {EnvSchema} from './env.schema';
import {Global, Module} from "@nestjs/common";
import {ConfigService} from "./config.service";
import {ConfigModule as NestConfigModule} from "@nestjs/config";

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: "apps/auth/.env",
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
  exports: [ConfigService],
  providers: [ConfigService],
})
export class ConfigModule {}
