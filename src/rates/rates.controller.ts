import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags, ApiBody } from "@nestjs/swagger";
import { RatesService } from "./rates.service";
import { RateRequestDto } from "./dto/rate-request.dto";
import { RateResponseDto } from "./dto/rate-response.dto";
import { ValidationService } from "../validation/validation.service";

@ApiTags("rates")
@Controller("rates")
export class RatesController {
  private readonly logger = new Logger(RatesController.name);

  constructor(
    private readonly ratesService: RatesService,
    private readonly validationService: ValidationService,
  ) {}

  @Post("shop")
  @ApiOperation({ summary: "Get shipping rates from available carriers" })
  @ApiBody({ type: RateRequestDto })
  @ApiResponse({
    status: 200,
    description: "Successfully retrieved rates",
    type: [RateResponseDto],
  })
  @ApiResponse({ status: 400, description: "Invalid request data" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async getRates(
    @Body() rateRequest: RateRequestDto,
  ): Promise<RateResponseDto[]> {
    try {
      // Validate input
      await this.validationService.validate(RateRequestDto, rateRequest);
      // Get rates from carriers
      const rates = await this.ratesService.getRates(rateRequest);

      return rates;
    } catch (error) {
      this.logger.error(`Failed to get rates: ${error.message}`, error.stack);

      if (error.name === "ValidationError") {
        throw new HttpException(
          {
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Validation failed",
            errors: error.errors,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: "Failed to retrieve shipping rates",
          details:
            process.env.NODE_ENV === "development" ? error.message : undefined,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
