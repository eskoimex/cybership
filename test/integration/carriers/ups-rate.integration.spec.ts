import { Test, TestingModule } from "@nestjs/testing";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "../../../src/http/http.module";
import { CacheModule } from "../../../src/cache/cache.module";
import { UpsRateService } from "../../../src/carriers/ups/ups-rate.service";
import { UpsAuthService } from "../../../src/carriers/ups/ups-auth.service";
import * as rateSuccessFixture from "../../fixtures/ups/rate-success.json";
import * as rateErrorFixture from "../../fixtures/ups/rate-error.json";
import nock from "nock";

describe("UpsRateService Integration", () => {
  let service: UpsRateService;
  let authService: UpsAuthService;

  beforeAll(() => {
    nock.disableNetConnect();
    nock.enableNetConnect("127.0.0.1"); // allow Nest internals
  });

  afterAll(() => {
    nock.cleanAll();
    nock.restore();
    nock.enableNetConnect();
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          envFilePath: ".env.test",
          isGlobal: true,
        }),
        HttpModule,
        CacheModule,
      ],
      providers: [UpsRateService, UpsAuthService],
    }).compile();

    service = module.get(UpsRateService);
    authService = module.get(UpsAuthService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    nock.cleanAll();
  });

  const rateRequest = {
    origin: {
      street1: "123 Main St",
      city: "Atlanta",
      state: "GA",
      postalCode: "30301",
      country: "US",
    },
    destination: {
      street1: "456 Oak St",
      city: "New York",
      state: "NY",
      postalCode: "10001",
      country: "US",
    },
    packages: [
      {
        weight: 5,
        weightUnit: "LBS" as const,
        dimensions: {
          length: 10,
          width: 10,
          height: 10,
          unit: "IN" as const,
        },
      },
    ],
  };

  describe("getRates", () => {
    it("should successfully fetch rates and transform response", async () => {
      jest.spyOn(authService, "getAccessToken").mockResolvedValue("test-token");

      nock("https://onlinetools.ups.com")
        .post("/api/rating/v1/Rate")
        .reply(200, rateSuccessFixture);

      const result = await service.getRates(rateRequest);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result[0]).toMatchObject({
        carrier: "UPS",
      });
      expect(result[0]).toHaveProperty("totalPrice");
      expect(result[0]).toHaveProperty("serviceLevel");
    });

    it("should handle API errors gracefully", async () => {
      jest.spyOn(authService, "getAccessToken").mockResolvedValue("test-token");

      nock("https://onlinetools.ups.com")
        .post("/api/rating/v1/Rate")
        .reply(400, rateErrorFixture);

      await expect(service.getRates(rateRequest)).rejects.toThrow();
    });

   
  });
});
