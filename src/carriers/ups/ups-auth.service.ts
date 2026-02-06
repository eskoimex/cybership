import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { CacheService } from "../../cache/cache.service";
import { HttpService } from "../../http/http.service";
import { UpsAuthResponse } from "./interfaces/ups-auth.interface";

@Injectable()
export class UpsAuthService {
  private readonly logger = new Logger(UpsAuthService.name);
  private readonly cacheKey = "ups_auth_token";

  constructor(
    private readonly configService: ConfigService,
    private readonly cacheService: CacheService,
    private readonly httpService: HttpService,
  ) {}

  async getAccessToken(): Promise<string> {
    // Check cache first
    const cachedToken = await this.cacheService.get<string>(this.cacheKey);
    if (cachedToken) {
      return cachedToken;
    }

    // Acquire new token
    const token = await this.acquireNewToken();

    // Cache with TTL (slightly less than expiry for safety)
const ttl = this.configService.get<number>(
  "ups.tokenCacheTtl",
  3600, // default in seconds
);

await this.cacheService.set(this.cacheKey, token, ttl - 60);

    return token;
  }

  private async acquireNewToken(): Promise<string> {
    const authUrl = this.configService.getOrThrow<string>("ups.authUrl");
    const clientId = this.configService.get<string>("ups.clientId");
    const clientSecret = this.configService.get<string>("ups.clientSecret");

    const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString(
      "base64",
    );

    const data = new URLSearchParams();
    data.append("grant_type", "client_credentials");

    try {
      const response = await this.httpService.post<UpsAuthResponse>(
        authUrl,
        data.toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${authHeader}`,
          },
        },
      );

      return response.access_token;
    } catch (error) {
      this.logger.error("Failed to acquire UPS auth token", error);
      throw new Error("UPS authentication failed");
    }
  }

  async invalidateToken(): Promise<void> {
    await this.cacheService.del(this.cacheKey);
  }
}
