import { Injectable, BadRequestException } from "@nestjs/common";
import { validate, ValidationError } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Logger } from "@nestjs/common";

@Injectable()
export class ValidationService {
  private readonly logger = new Logger(ValidationService.name);

  async validate<T extends object>(
    dtoClass: new () => T,
    data: any,
  ): Promise<T>;
  async validate<T extends object>(data: T, schema: new () => T): Promise<T>;
  async validate(data: any, schemaOrDto: any): Promise<any> {
    try {
      const object = plainToInstance(schemaOrDto, data);
      const errors = await validate(object, {
        whitelist: true,
        forbidNonWhitelisted: true,
      });

      if (errors.length > 0) {
        const formattedErrors = this.formatValidationErrors(errors);
        throw new BadRequestException({
          message: "Validation failed",
          errors: formattedErrors,
        });
      }

      return object;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error("Validation error:", error);
      throw new BadRequestException("Invalid data format");
    }
  }

  private formatValidationErrors(errors: ValidationError[]): any[] {
    return errors.flatMap((error) => {
      if (error.constraints) {
        return Object.values(error.constraints).map((message) => ({
          property: error.property,
          message,
        }));
      }

      if (error.children && error.children.length > 0) {
        return this.formatValidationErrors(error.children).map(
          (childError) => ({
            property: `${error.property}.${childError.property}`,
            message: childError.message,
          }),
        );
      }

      return [];
    });
  }

  async validateArray<T extends object>(
    dtoClass: new () => T,
    dataArray: any[],
  ): Promise<T[]> {
    const results: T[] = [];

    for (const [index, data] of dataArray.entries()) {
      try {
        const validated = await this.validate(dtoClass, data);
        results.push(validated);
      } catch (error) {
        if (error instanceof BadRequestException) {
          const errors = (error.getResponse() as any).errors.map(
            (err: any) => ({
              ...err,
              property: `[${index}].${err.property}`,
            }),
          );

          throw new BadRequestException({
            message: `Validation failed at index ${index}`,
            errors,
          });
        }
        throw error;
      }
    }

    return results;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidPhone(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }

  isValidZipCode(zipCode: string, country: string = "US"): boolean {
    if (country === "US") {
      const usZipRegex = /^\d{5}(-\d{4})?$/;
      return usZipRegex.test(zipCode);
    }
    // Add more country-specific validation as needed
    return true;
  }
}
