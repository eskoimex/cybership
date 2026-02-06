import { Global, Module } from "@nestjs/common";
import { ConfigModule as NestConfigModule } from "@nestjs/config";
import { validationSchema } from "./validation-schema";
import { configFactory } from "./configuration";

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validationSchema,
      load: [configFactory],
      envFilePath: `.env.${process.env.NODE_ENV || "development"}`,
    }),
  ],
  exports: [NestConfigModule],
})
export class ConfigModule {}
