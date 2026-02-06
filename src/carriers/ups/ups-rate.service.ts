import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { UpsAuthService } from "./ups-auth.service";
import {
  BaseCarrierService,
  CarrierApiError,
} from "../abstract/base-carrier.service";
import { RateRequest, RateResponse } from "../interfaces/carrier.interface";
import { UpsRateRequest } from "./interfaces/ups-rate-request.interface";
import { UpsRateResponse } from "./interfaces/ups-rate-response.interface";
import { RequestTransformer } from "./transformers/request.transformer";
import { ResponseTransformer } from "./transformers/response.transformer";
import { HttpService } from "../../http/http.service";
import { CacheService } from "../../cache/cache.service";

@Injectable()
export class UpsRateService extends BaseCarrierService {
  protected readonly logger = new Logger(UpsRateService.name);
  carrierName = "UPS";

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: UpsAuthService,
    protected readonly httpService: HttpService,
    protected readonly cacheService: CacheService,
  ) {
    super(httpService, cacheService);
  }

  async getRates(request: RateRequest): Promise<RateResponse[]> {
    // Validate request
    this.validateRateRequest(request);

    // Transform to UPS format
    const upsRequest = RequestTransformer.transformRateRequest(request);

    // Add required UPS fields
    upsRequest.RateRequest.Shipment.Shipper.AccountNumber =
      this.configService.getOrThrow<string>("UPS_ACCOUNT_NUMBER");

    // Make API call
    const upsResponse = await this.makeRateRequest(upsRequest);

    // Transform to normalized format
    return ResponseTransformer.transformRateResponse(upsResponse);
  }

  protected async buildAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.authService.getAccessToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }

  private async makeRateRequest(
    request: UpsRateRequest,
  ): Promise<UpsRateResponse> {
    const baseUrl = this.configService.get<string>("UPS_BASE_URL");
    const endpoint = `${baseUrl}/rating/v1/Rate`;

    return this.makeRequest<UpsRateResponse>(endpoint, request);
  }

  private validateRateRequest(request: RateRequest): void {
    if (!request.origin || !request.destination) {
      throw new Error("Origin and destination are required");
    }

    if (!request.packages || request.packages.length === 0) {
      throw new Error("At least one package is required");
    }

    request.packages.forEach((pkg, index) => {
      if (pkg.weight <= 0) {
        throw new Error(`Package ${index + 1}: weight must be greater than 0`);
      }
    });
  }
}
