export interface UpsRateResponse {
  RateResponse: {
    Response: {
      ResponseStatus: {
        Code: string;
        Description: string;
      };
      Alert?: Array<{
        Code: string;
        Description: string;
      }>;
      TransactionReference?: {
        CustomerContext: string;
        TransactionIdentifier: string;
      };
    };
    RatedShipment: UpsRatedShipment[];
  };
}

export interface UpsRatedShipment {
  Service: {
    Code: string;
    Description?: string;
  };
  RatedShipmentAlert?: Array<{
    Code: string;
    Description: string;
  }>;
  BillingWeight: {
    UnitOfMeasurement: {
      Code: string;
      Description?: string;
    };
    Weight: string;
  };
  TransportationCharges: {
    CurrencyCode: string;
    MonetaryValue: string;
  };
  ServiceOptionsCharges?: {
    CurrencyCode: string;
    MonetaryValue: string;
  };
  TotalCharges: {
    CurrencyCode: string;
    MonetaryValue: string;
  };
  NegotiatedRateCharges?: {
    TotalCharge: {
      CurrencyCode: string;
      MonetaryValue: string;
    };
  };
  RatedPackage?: UpsRatedPackage[];
  TimeInTransit?: {
    ServiceSummary?: {
      EstimatedArrival?: {
        Arrival?: {
          Date?: string;
          Time?: string;
        };
        Pickup?: {
          Date?: string;
          Time?: string;
        };
      };
      Service?: {
        Code: string;
        Description: string;
      };
      GuaranteedIndicator?: string;
      Disclaimer?: string;
    //   EstimatedArrival?: {
    //     Arrival?: {
    //       Date?: string;
    //       Time?: string;
    //     };
    //     Pickup?: {
    //       Date?: string;
    //       Time?: string;
    //     };
    //   };
    };
  };
}

export interface UpsRatedPackage {
  TransportationCharges?: {
    CurrencyCode: string;
    MonetaryValue: string;
  };
  ServiceOptionsCharges?: {
    CurrencyCode: string;
    MonetaryValue: string;
  };
  TotalCharges?: {
    CurrencyCode: string;
    MonetaryValue: string;
  };
  Weight?: string;
  BillingWeight?: {
    UnitOfMeasurement: {
      Code: string;
      Description?: string;
    };
    Weight: string;
  };
}
