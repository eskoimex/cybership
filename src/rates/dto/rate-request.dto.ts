import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  IsArray,
  IsNumber,
  Min,
} from "class-validator";
import { Type } from "class-transformer";

class AddressDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  street1: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  street2?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  postalCode: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiPropertyOptional()
  @IsOptional()
  residential?: boolean;
}

class DimensionsDto {
  @ApiProperty()
  @IsNumber()
  @Min(0.1)
  length: number;

  @ApiProperty()
  @IsNumber()
  @Min(0.1)
  width: number;

  @ApiProperty()
  @IsNumber()
  @Min(0.1)
  height: number;

  @ApiProperty()
  @IsString()
  unit: "IN" | "CM";
}

class PackageDto {
  @ApiProperty()
  @IsNumber()
  @Min(0.1)
  weight: number;

  @ApiProperty()
  @IsString()
  weightUnit: "LBS" | "KGS";

  @ApiProperty()
  @ValidateNested()
  @Type(() => DimensionsDto)
  dimensions: DimensionsDto;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  packageType?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  @Min(0)
  value?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  currency?: string;
}

export class RateRequestDto {
  @ApiProperty()
  @ValidateNested()
  @Type(() => AddressDto)
  origin: AddressDto;

  @ApiProperty()
  @ValidateNested()
  @Type(() => AddressDto)
  destination: AddressDto;

  @ApiProperty({ type: [PackageDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PackageDto)
  packages: PackageDto[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  serviceLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  shipmentDate?: Date;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  currency?: string;
}
