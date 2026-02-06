import { Module } from "@nestjs/common";
import { CacheModule } from "@nestjs/cache-manager";
import { RatesService } from "./rates.service";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ValidationService } from "../validation/validation.service";

@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ttl: configService.get<number>("CACHE_TTL") || 300, // default 5 min
      }),
    }),
  ],
  providers: [RatesService, ValidationService],
  exports: [RatesService],
})
export class RatesModule {}
