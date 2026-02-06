import { Injectable, Logger } from "@nestjs/common";
import {
  ICarrierService,
  RateRequest,
  RateResponse,
} from "../interfaces/carrier.interface";
import { HttpService } from "../../http/http.service";
import { CacheService } from "../../cache/cache.service";

@Injectable()
export abstract class BaseCarrierService implements ICarrierService {
  protected readonly logger = new Logger(this.constructor.name);
  protected carrierName: string;

  constructor(
    protected readonly httpService: HttpService,
    protected readonly cacheService: CacheService,
  ) {}

  abstract getRates(request: RateRequest): Promise<RateResponse[]>;

  protected abstract buildAuthHeaders(): Promise<Record<string, string>>;

  protected async makeRequest<T>(
    endpoint: string,
    data: any,
    options?: any,
  ): Promise<T> {
    try {
      const headers = await this.buildAuthHeaders();
      const config = {
        headers,
        timeout: this.httpService.getConfig().timeout,
        ...options,
      };

      return await this.httpService.post<T>(endpoint, data, config);
    } catch (error) {
      this.logger.error(`Error making request to ${this.carrierName}:`, error);
      throw this.normalizeError(error);
    }
  }

  protected normalizeError(error: any): Error {
    if (error.response) {
      // HTTP error from carrier
      return new CarrierApiError(
        `Carrier API error: ${error.response.status}`,
        error.response.status,
        error.response.data,
      );
    } else if (error.request) {
      // Network error
      return new CarrierNetworkError(
        `Network error connecting to ${this.carrierName}`,
        error.code,
      );
    } else {
      // Configuration or other error
      return new CarrierError(
        `Error with ${this.carrierName}: ${error.message}`,
      );
    }
  }
}

export class CarrierError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly details?: any,
  ) {
    super(message);
    this.name = "CarrierError";
  }
}

export class CarrierApiError extends CarrierError {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly responseData?: any,
  ) {
    super(message, `CARRIER_API_${statusCode}`, responseData);
    this.name = "CarrierApiError";
  }
}

export class CarrierNetworkError extends CarrierError {
  constructor(
    message: string,
    public readonly networkCode?: string,
  ) {
    super(message, "CARRIER_NETWORK_ERROR");
    this.name = "CarrierNetworkError";
  }
}
