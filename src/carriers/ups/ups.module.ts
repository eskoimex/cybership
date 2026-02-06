import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "../../http/http.module";
import { CacheModule } from "../../cache/cache.module";
import { UpsService } from "./ups.service";
import { UpsAuthService } from "./ups-auth.service";
import { UpsRateService } from "./ups-rate.service";

@Module({
  imports: [ConfigModule, HttpModule, CacheModule],
  providers: [UpsService, UpsAuthService, UpsRateService, UpsAuthService],
  exports: [UpsService, UpsAuthService, UpsRateService],
})
export class UpsModule {}
