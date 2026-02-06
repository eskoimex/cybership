import {
  RateRequest,
  Package,
  Address,
} from "../../interfaces/carrier.interface";
import {
  UpsRateRequest,
  UpsAddress,
  UpsPackage,
} from "../interfaces/ups-rate-request.interface";

export class RequestTransformer {
  static transformRateRequest(request: RateRequest): UpsRateRequest {
    return {
      RateRequest: {
        Request: {
          RequestOption: "Rate",
          SubVersion: "2205",
          TransactionReference: {
            CustomerContext: "CyberShip Rate Request",
          },
        },
        Shipment: {
          Shipper: this.transformAddress(request.origin, true),
          ShipTo: this.transformAddress(request.destination, false),
          ShipFrom: this.transformAddress(request.origin, true),
          Service: request.serviceLevel
            ? {
                Code: request.serviceLevel,
                Description: this.getServiceDescription(request.serviceLevel),
              }
            : undefined,
          Package: request.packages.map((pkg, index) =>
            this.transformPackage(pkg, index),
          ),
          ShipmentRatingOptions: {
            NegotiatedRatesIndicator: true,
            UserLevelDiscountIndicator: true,
          },
          InvoiceLineTotal:
            request.packages.reduce((total, pkg) => {
              return total + (pkg.value || 0);
            }, 0) > 0
              ? {
                  CurrencyCode: request.currency || "USD",
                  MonetaryValue: request.packages
                    .reduce((total, pkg) => {
                      return total + (pkg.value || 0);
                    }, 0)
                    .toFixed(2),
                }
              : undefined,
        },
      },
    };
  }

  private static transformAddress(
    address: Address,
    isShipper: boolean,
    
  ): UpsAddress {
    const addressLines = [address.street1];
    if (address.street2) {
      addressLines.push(address.street2);
    }

    return {
      Name: isShipper ? "CyberShip Shipper" : "CyberShip Receiver",
      Address: {
        AddressLine: addressLines,
        City: address.city,
        StateProvinceCode: address.state,
        PostalCode: address.postalCode.replace(/[-\s]/g, ""),
        CountryCode: address.country.toUpperCase(),
        ResidentialAddressIndicator: address.residential ? "Y" : undefined,
      },
    };
  }

  private static transformPackage(pkg: Package, index: number): UpsPackage {
    const packageType =
      pkg.packageType || this.inferPackageType(pkg.dimensions, pkg.weight);

    const transformed: UpsPackage = {
      PackagingType: {
        Code: packageType,
        Description: this.getPackageDescription(packageType),
      },
      Dimensions: {
        UnitOfMeasurement: {
          Code: pkg.dimensions.unit === "IN" ? "IN" : "CM",
          Description: pkg.dimensions.unit === "IN" ? "Inches" : "Centimeters",
        },
        Length: pkg.dimensions.length.toFixed(1),
        Width: pkg.dimensions.width.toFixed(1),
        Height: pkg.dimensions.height.toFixed(1),
      },
      PackageWeight: {
        UnitOfMeasurement: {
          Code: pkg.weightUnit || "LBS",
          Description: pkg.weightUnit === "LBS" ? "Pounds" : "Kilograms",
        },
        Weight: pkg.weight.toFixed(1),
      },
    };

    // Add declared value if provided
    if (pkg.value && pkg.value > 0) {
      transformed.PackageServiceOptions = {
        DeclaredValue: {
          CurrencyCode: pkg.currency || "USD",
          MonetaryValue: pkg.value.toFixed(2),
        },
      };
    }

    return transformed;
  }

  private static inferPackageType(dimensions: any, weight: number): string {
    const { length, width, height, unit } = dimensions;

    // Convert to inches if needed
    let dimInInches = { length, width, height };
    if (unit === "CM") {
      dimInInches = {
        length: length / 2.54,
        width: width / 2.54,
        height: height / 2.54,
      };
    }

    // UPS package type codes
    const girth = (dimInInches.width + dimInInches.height) * 2;
    const lengthPlusGirth = dimInInches.length + girth;

    if (lengthPlusGirth > 165) {
      return "02"; // Customer Supplied Package for large items
    }

    if (
      dimInInches.length <= 12 &&
      dimInInches.width <= 12 &&
      dimInInches.height <= 12
    ) {
      return "01"; // UPS Letter
    }

    if (weight > 70) {
      return "00"; // Unknown for heavy packages
    }

    return "02"; // Default to customer supplied package
  }

  private static getPackageDescription(code: string): string {
    const descriptions: Record<string, string> = {
      "00": "Unknown",
      "01": "UPS Letter",
      "02": "Customer Supplied Package",
      "03": "UPS Tube",
      "04": "UPS Pak",
      "21": "UPS Express Box",
      "24": "UPS 25KG Box",
      "25": "UPS 10KG Box",
      "30": "Pallet",
      "2a": "Small Express Box",
      "2b": "Medium Express Box",
      "2c": "Large Express Box",
    };
    return descriptions[code] || "Package";
  }

  private static getServiceDescription(code: string): string {
    const services: Record<string, string> = {
      "01": "Next Day Air",
      "02": "2nd Day Air",
      "03": "Ground",
      "07": "Express",
      "08": "Expedited",
      "11": "Standard",
      "12": "3 Day Select",
      "13": "Next Day Air Saver",
      "14": "Next Day Air Early",
      "54": "Express Plus",
      "59": "2nd Day Air A.M.",
      "65": "Saver",
      M2: "First Class Mail",
      M3: "Priority Mail",
      M4: "Expedited Mail Innovations",
      M5: "Priority Mail Innovations",
      M6: "Economy Mail Innovations",
      "70": "Access Point Economy",
      "71": "Worldwide Express Freight",
      "72": "Worldwide Express Freight Midday",
      "74": "Express 12:00",
      "75": "Heavy Goods",
      "82": "Today Standard",
      "83": "Today Dedicated Courier",
      "84": "Today Intercity",
      "85": "Today Express",
      "86": "Today Express Saver",
      "96": "Worldwide Express",
      M8: "Media Mail",
    };
    return services[code] || "Shipping Service";
  }
}
