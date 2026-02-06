import { Module, Global } from "@nestjs/common";
import { CarriersService } from "./carriers.service";
import { UpsModule } from "./ups/ups.module";
import { ConfigModule } from "@nestjs/config";

@Global()
@Module({
  imports: [ConfigModule, UpsModule],
  providers: [CarriersService],
  exports: [CarriersService],
})
export class CarriersModule {}
