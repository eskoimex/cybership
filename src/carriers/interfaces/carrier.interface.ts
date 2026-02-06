export interface ICarrierService {
  getRates(request: RateRequest): Promise<RateResponse[]>;
//   purchaseLabel?(request: LabelRequest): Promise<LabelResponse>;
//   track?(trackingNumber: string): Promise<TrackingResponse>;
//   validateAddress?(address: Address): Promise<AddressValidationResponse>;
 }

export interface RateRequest {
  origin: Address;
  destination: Address;
  packages: Package[];
  serviceLevel?: string;
  shipmentDate?: Date;
  currency?: string;
}

export interface RateResponse {
  carrier: string;
  serviceLevel: string;
  serviceName: string;
  deliveryDays?: number;
  deliveryDate?: Date;
  totalPrice: number;
  currency: string;
  breakdown?: PriceBreakdown[];
  warnings?: string[];
}

export interface Address {
  street1: string;
  street2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  residential?: boolean;
}

export interface Package {
  weight: number;
  weightUnit: "LBS" | "KGS";
  dimensions: Dimensions;
  packageType?: string;
  description?: string;
  value?: number;
  currency?: string;
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
  unit: "IN" | "CM";
}

export interface PriceBreakdown {
  type: string;
  amount: number;
  currency: string;
}

export interface CarrierConfig {
  baseUrl: string;
  authUrl?: string;
  clientId?: string;
  clientSecret?: string;
  accountNumber?: string;
}
