export const fromUpsResponse = (d: any) => d;
import {
  RateResponse,
  PriceBreakdown,
} from "../../interfaces/carrier.interface";
import {
  UpsRateResponse,
  UpsRatedShipment,
} from "../interfaces/ups-rate-response.interface";

export class ResponseTransformer {
  static transformRateResponse(response: UpsRateResponse): RateResponse[] {
    if (!response.RateResponse?.RatedShipment) {
      throw new Error("Invalid UPS rate response");
    }

    return response.RateResponse.RatedShipment.map((shipment) =>
      this.transformRatedShipment(shipment),
    );
  }

  private static transformRatedShipment(
    shipment: UpsRatedShipment,
  ): RateResponse {
    const totalCharges =
      shipment.NegotiatedRateCharges?.TotalCharge || shipment.TotalCharges;

    const breakdown: PriceBreakdown[] = [];

    // Add transportation charges
    if (shipment.TransportationCharges) {
      breakdown.push({
        type: "Transportation",
        amount: parseFloat(shipment.TransportationCharges.MonetaryValue),
        currency: shipment.TransportationCharges.CurrencyCode,
      });
    }

    // Add service options charges
    if (shipment.ServiceOptionsCharges) {
      breakdown.push({
        type: "Service Options",
        amount: parseFloat(shipment.ServiceOptionsCharges.MonetaryValue),
        currency: shipment.ServiceOptionsCharges.CurrencyCode,
      });
    }

    // Calculate delivery days from TimeInTransit
    let deliveryDays: number | undefined;
    let deliveryDate: Date | undefined;

    if (
      shipment.TimeInTransit?.ServiceSummary?.EstimatedArrival?.Arrival?.Date
    ) {
      const arrivalDate = new Date(
        shipment.TimeInTransit.ServiceSummary.EstimatedArrival.Arrival.Date,
      );
      const now = new Date();
      const diffTime = arrivalDate.getTime() - now.getTime();
      deliveryDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      deliveryDate = arrivalDate;
    }

    const warnings: string[] = [];
    if (shipment.RatedShipmentAlert) {
      warnings.push(
        ...shipment.RatedShipmentAlert.map((alert) => alert.Description),
      );
    }

    return {
      carrier: "UPS",
      serviceLevel: shipment.Service.Code,
      serviceName:
        shipment.Service.Description ||
        this.getServiceName(shipment.Service.Code),
      deliveryDays,
      deliveryDate,
      totalPrice: parseFloat(totalCharges.MonetaryValue),
      currency: totalCharges.CurrencyCode,
      breakdown: breakdown.length > 0 ? breakdown : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  }

  private static getServiceName(code: string): string {
    const serviceNames: Record<string, string> = {
      "01": "UPS Next Day Air",
      "02": "UPS 2nd Day Air",
      "03": "UPS Ground",
      "07": "UPS Worldwide Express",
      "08": "UPS Worldwide Expedited",
      "11": "UPS Standard",
      "12": "UPS 3 Day Select",
      "13": "UPS Next Day Air Saver",
      "14": "UPS Next Day Air Early",
      "54": "UPS Worldwide Express Plus",
      "59": "UPS 2nd Day Air A.M.",
      "65": "UPS Saver",
      M2: "UPS First Class Mail",
      M3: "UPS Priority Mail",
      M4: "UPS Expedited Mail Innovations",
      M5: "UPS Priority Mail Innovations",
      M6: "UPS Economy Mail Innovations",
      "70": "UPS Access Point Economy",
      "71": "UPS Worldwide Express Freight",
      "72": "UPS Worldwide Express Freight Midday",
      "74": "UPS Express 12:00",
      "75": "UPS Heavy Goods",
      "82": "UPS Today Standard",
      "83": "UPS Today Dedicated Courier",
      "84": "UPS Today Intercity",
      "85": "UPS Today Express",
      "86": "UPS Today Express Saver",
      "96": "UPS Worldwide Express",
      M8: "UPS Media Mail",
    };
    return serviceNames[code] || "UPS Shipping";
  }

  static transformErrorResponse(error: any): Error {
    if (error.response?.data?.response?.errors) {
      const upsErrors = error.response.data.response.errors;
      const errorMessages = upsErrors
        .map((err: any) => `${err.code}: ${err.message}`)
        .join(", ");
      return new Error(`UPS API Error: ${errorMessages}`);
    }

    if (error.response?.data?.RateResponse?.Response?.Alert) {
      const alerts = error.response.data.RateResponse.Response.Alert;
      const alertMessages = alerts
        .map((alert: any) => `${alert.code}: ${alert.description}`)
        .join(", ");
      return new Error(`UPS Rate Alert: ${alertMessages}`);
    }

    return error;
  }
}