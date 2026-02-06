import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CarriersModule } from './carriers/carriers.module';
import { RatesModule } from './rates/rates.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CarriersModule,
    RatesModule,
  ],
})
export class AppModule {}
