export interface UpsRateRequest {
  RateRequest: {
    Request: {
      RequestOption: string;
      SubVersion?: string;
      TransactionReference?: {
        CustomerContext?: string;
      };
    };
    Shipment: {
      Shipper: UpsAddress;
      ShipTo: UpsAddress;
      ShipFrom?: UpsAddress;
      Service?: {
        Code: string;
        Description?: string;
      };
      Package: UpsPackage[];
      ShipmentRatingOptions?: {
        NegotiatedRatesIndicator?: boolean;
        FRSShipmentIndicator?: boolean;
        RateChartIndicator?: boolean;
        UserLevelDiscountIndicator?: boolean;
      };
      InvoiceLineTotal?: {
        CurrencyCode: string;
        MonetaryValue: string;
      };
      PaymentDetails?: {
        ShipmentCharge: {
          Type: string;
          BillShipper?: {
            AccountNumber: string;
          };
          BillReceiver?: {
            AccountNumber: string;
            Address?: {
              PostalCode: string;
            };
          };
          BillThirdParty?: {
            AccountNumber: string;
            Address?: {
              PostalCode: string;
            };
          };
          ConsigneeBilledIndicator?: boolean;
        }[];
      };
    };
  };
}

export interface UpsAddress {
  Name?: string;
  AttentionName?: string;
  TaxIdentificationNumber?: string;
  Phone?: {
    Number: string;
    Extension?: string;
  };
  FaxNumber?: string;
  AccountNumber?: string;
  EMailAddress?: string;
  Address: {
    AddressLine: string[];
    City: string;
    StateProvinceCode?: string;
    PostalCode: string;
    CountryCode: string;
    ResidentialAddressIndicator?: string;
  };
}

export interface UpsPackage {
  PackagingType: {
    Code: string;
    Description?: string;
  };
  Dimensions?: {
    UnitOfMeasurement: {
      Code: string;
      Description?: string;
    };
    Length: string;
    Width: string;
    Height: string;
  };
  PackageWeight: {
    UnitOfMeasurement: {
      Code: string;
      Description?: string;
    };
    Weight: string;
  };
  PackageServiceOptions?: {
    DeclaredValue?: {
      CurrencyCode: string;
      MonetaryValue: string;
    };
    COD?: {
      CODFundsCode: string;
      CODAmount: {
        CurrencyCode: string;
        MonetaryValue: string;
      };
    };
  };
  Commodity?: {
    FreightClass: string;
    NMFC?: {
      PrimeCode: string;
      SubCode: string;
    };
  };
}
