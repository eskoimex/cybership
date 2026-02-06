import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import {
  ICarrierService,
  RateRequest,
  RateResponse,
} from "./interfaces/carrier.interface";
import { UpsService } from "./ups/ups.service";

@Injectable()
export class CarriersService {
  private readonly logger = new Logger(CarriersService.name);
  private readonly carriers = new Map<string, ICarrierService>();

  constructor(private readonly upsService: UpsService) {
    // Register available carriers
    this.registerCarrier("ups", upsService);
    // Future: Register FedEx, USPS, DHL here
  }

  registerCarrier(name: string, service: ICarrierService): void {
    this.carriers.set(name.toLowerCase(), service);
    this.logger.log(`Registered carrier: ${name}`);
  }

  getCarrier(name: string): ICarrierService {
    const carrier = this.carriers.get(name.toLowerCase());
    if (!carrier) {
      throw new NotFoundException(
        `Carrier '${name}' not found or not supported`,
      );
    }
    return carrier;
  }

  getAllCarriers(): string[] {
    return Array.from(this.carriers.keys());
  }

  async getRatesFromAllCarriers(request: RateRequest): Promise<RateResponse[]> {
    const promises: Promise<RateResponse[]>[] = [];

    for (const [name, carrier] of this.carriers.entries()) {
      try {
        const carrierRates = carrier.getRates(request).catch((error) => {
          this.logger.warn(`Carrier ${name} failed: ${error.message}`);
          return [];
        });
        promises.push(carrierRates);
      } catch (error) {
        this.logger.error(`Error getting rates from ${name}:`, error);
        promises.push(Promise.resolve([]));
      }
    }

    const results = await Promise.all(promises);
    return results.flat();
  }

  async getRatesFromCarrier(
    carrierName: string,
    request: RateRequest,
  ): Promise<RateResponse[]> {
    const carrier = this.getCarrier(carrierName);
    return carrier.getRates(request);
  }

  // Rate shopping: get rates from all carriers and sort by price/delivery time
  async rateShop(
    request: RateRequest,
    options?: {
      sortBy?: "price" | "delivery" | "carrier";
      filterBy?: {
        maxPrice?: number;
        minDeliveryDays?: number;
        maxDeliveryDays?: number;
        carriers?: string[];
      };
    },
  ): Promise<RateResponse[]> {
    const allRates = await this.getRatesFromAllCarriers(request);

    // Apply filters
    let filteredRates = allRates;

    if (options?.filterBy) {
      const { maxPrice, minDeliveryDays, maxDeliveryDays, carriers } =
        options.filterBy;

      filteredRates = allRates.filter((rate) => {
        if (maxPrice !== undefined && rate.totalPrice > maxPrice) return false;
        if (
          minDeliveryDays !== undefined &&
          (rate.deliveryDays === undefined ||
            rate.deliveryDays < minDeliveryDays)
        )
          return false;
        if (
          maxDeliveryDays !== undefined &&
          (rate.deliveryDays === undefined ||
            rate.deliveryDays > maxDeliveryDays)
        )
          return false;
        if (carriers && !carriers.includes(rate.carrier.toLowerCase()))
          return false;
        return true;
      });
    }

    // Apply sorting
    const sortBy = options?.sortBy || "price";
    filteredRates.sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.totalPrice - b.totalPrice;
        case "delivery":
          if (a.deliveryDays === undefined) return 1;
          if (b.deliveryDays === undefined) return -1;
          return a.deliveryDays - b.deliveryDays;
        case "carrier":
          return a.carrier.localeCompare(b.carrier);
        default:
          return 0;
      }
    });

    return filteredRates;
  }
}
