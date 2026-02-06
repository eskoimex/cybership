import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
  IsDate,
} from "class-validator";
import { Type } from "class-transformer";

export class PriceBreakdownDto {
  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsNumber()
  amount: number;

  @ApiProperty()
  @IsString()
  currency: string;
}

export class RateResponseDto {
  @ApiProperty()
  @IsString()
  carrier: string;

  @ApiProperty()
  @IsString()
  serviceLevel: string;

  @ApiProperty()
  @IsString()
  serviceName: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  deliveryDays?: number;

  @ApiPropertyOptional()
  @IsDate()
  @IsOptional()
  deliveryDate?: Date;

  @ApiProperty()
  @IsNumber()
  totalPrice: number;

  @ApiProperty()
  @IsString()
  currency: string;

  @ApiPropertyOptional({ type: [PriceBreakdownDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceBreakdownDto)
  @IsOptional()
  breakdown?: PriceBreakdownDto[];

  @ApiPropertyOptional()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  warnings?: string[];
}
