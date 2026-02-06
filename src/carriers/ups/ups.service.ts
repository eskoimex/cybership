import { Injectable } from "@nestjs/common";
import { BaseCarrierService } from "../abstract/base-carrier.service";
import { RateRequest, RateResponse } from "../interfaces/carrier.interface";
import { UpsAuthService } from "./ups-auth.service";
import { UpsRateService } from "./ups-rate.service";
import { HttpService } from "../../http/http.service";
import { CacheService } from "../../cache/cache.service";

@Injectable()
export class UpsService extends BaseCarrierService {
  carrierName = "UPS";

  constructor(
    protected readonly authService: UpsAuthService,
    protected readonly rateService: UpsRateService,
    protected readonly httpService: HttpService,
    protected readonly cacheService: CacheService,
  ) {
    //super(null, null); // Parent constructor not used in this implementation
    super(httpService, cacheService);
  }

  async getRates(request: RateRequest): Promise<RateResponse[]> {
    return this.rateService.getRates(request);
  }

  protected async buildAuthHeaders(): Promise<Record<string, string>> {
    // Implemented in child services
    return {};
  }
}
