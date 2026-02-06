import { Injectable, Logger, Inject } from "@nestjs/common";
import { CarriersService } from "../carriers/carriers.service";
import { ValidationService } from "../validation/validation.service";
import { RateRequestDto } from "./dto/rate-request.dto";
import { RateResponseDto } from "./dto/rate-response.dto";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";

@Injectable()
export class RatesService { 
  private readonly logger = new Logger(RatesService.name);

  constructor(
    private readonly carriersService: CarriersService,
    private readonly validationService: ValidationService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async getRates(rateRequest: RateRequestDto): Promise<RateResponseDto[]> {
    // Validate the request
    const validatedRequest = await this.validationService.validate(
      RateRequestDto,
      rateRequest,
    );

    // Generate cache key
    const cacheKey = this.generateCacheKey(validatedRequest);

    // Try to get from cache
    const cachedRates =
      await this.cacheManager.get<RateResponseDto[]>(cacheKey);
    if (cachedRates) {
      this.logger.debug("Returning cached rates");
      return cachedRates;
    }

    // Get rates from carriers
    const rates = await this.carriersService.rateShop(validatedRequest, {
      sortBy: "price",
      filterBy: {
        maxPrice: 1000, // Example filter
      },
    });

    // Cache the results (5 minutes)
    await this.cacheManager.set(cacheKey, rates, 300000);

    return rates;
  }

  async getRatesFromCarrier(
    carrierName: string,
    rateRequest: RateRequestDto,
  ): Promise<RateResponseDto[]> {
    const validatedRequest = await this.validationService.validate(
      RateRequestDto,
      rateRequest,
    );

    const rates = await this.carriersService.getRatesFromCarrier(
      carrierName,
      validatedRequest,
    );

    return rates;
  }

  async getAvailableCarriers(): Promise<string[]> {
    return this.carriersService.getAllCarriers();
  }

  private generateCacheKey(request: RateRequestDto): string {
    const keyParts = [
      "rates",
      request.origin.postalCode,
      request.destination.postalCode,
      request.packages
        .map(
          (pkg) =>
            `${pkg.weight}${pkg.weightUnit}${pkg.dimensions.length}x${pkg.dimensions.width}x${pkg.dimensions.height}`,
        )
        .join("_"),
      request.serviceLevel || "all",
    ];

    return keyParts.join(":");
  }


async clearCache(): Promise<void> {
  const store = (this.cacheManager as any).store;

  if (!store || typeof store.keys !== "function") {
    return;
  }

  const keys: string[] = await store.keys();
  const rateKeys = keys.filter((key: string) => key.startsWith("rates:"));
  await Promise.all(rateKeys.map((key: string) => this.cacheManager.del(key)));
}
}
