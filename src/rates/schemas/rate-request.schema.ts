import * as Joi from "joi";

export const rateRequestSchema = Joi.object({
  origin: Joi.object({
    street1: Joi.string().required().min(1).max(100),
    street2: Joi.string().optional().max(100),
    city: Joi.string().required().min(1).max(50),
    state: Joi.string().required().length(2),
    postalCode: Joi.string()
      .required()
      .pattern(/^\d{5}(-\d{4})?$/),
    country: Joi.string().required().length(2).uppercase(),
    residential: Joi.boolean().optional(),
  }).required(),

  destination: Joi.object({
    street1: Joi.string().required().min(1).max(100),
    street2: Joi.string().optional().max(100),
    city: Joi.string().required().min(1).max(50),
    state: Joi.string().required().length(2),
    postalCode: Joi.string()
      .required()
      .pattern(/^\d{5}(-\d{4})?$/),
    country: Joi.string().required().length(2).uppercase(),
    residential: Joi.boolean().optional(),
  }).required(),

  packages: Joi.array()
    .items(
      Joi.object({
        weight: Joi.number().required().min(0.01).max(150), // UPS max 150 lbs
        weightUnit: Joi.string().required().valid("LBS", "KGS"),
        dimensions: Joi.object({
          length: Joi.number().required().min(0.01).max(108), // UPS max 108 inches
          width: Joi.number().required().min(0.01).max(108),
          height: Joi.number().required().min(0.01).max(108),
          unit: Joi.string().required().valid("IN", "CM"),
        }).required(),
        packageType: Joi.string().optional(),
        description: Joi.string().optional().max(100),
        value: Joi.number().optional().min(0),
        currency: Joi.string().optional().length(3).uppercase(),
      }),
    )
    .required()
    .min(1)
    .max(200), // UPS max 200 packages

  serviceLevel: Joi.string().optional(),
  shipmentDate: Joi.date().optional().min("now"),
  currency: Joi.string().optional().length(3).uppercase(),
});
