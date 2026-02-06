import { Injectable, Logger } from "@nestjs/common";
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";
import axiosRetry from "axios-retry";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class HttpService {
  private readonly logger = new Logger(HttpService.name);
  private client: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    this.client = axios.create();
    this.setupInterceptors();
    this.setupRetry();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        this.logger.debug(
          `Making ${config.method?.toUpperCase()} request to ${config.url}`,
        );
        return config;
      },
      (error) => {
        this.logger.error("Request interceptor error:", error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        this.logger.error(`HTTP Error: ${error.message}`, {
          url: error.config?.url,
          status: error.response?.status,
          data: error.response?.data,
        });

        // Handle rate limiting
        if (error.response?.status === 429) {
          const retryAfter = error.response.headers["retry-after"];
          this.logger.warn(`Rate limited. Retry after: ${retryAfter} seconds`);
        }

        return Promise.reject(error);
      },
    );
  }

  private setupRetry() {
    axiosRetry(this.client, {
      retries: this.configService.get<number>("http.maxRetries"),
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error: AxiosError) => {
        // Retry on network errors or 5xx errors
        return (
          !error.response ||
          (error.response.status >= 500 && error.response.status <= 599)
        );
      },
    });
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  getConfig() {
    return {
      timeout: this.configService.get<number>("http.timeout"),
      maxRetries: this.configService.get<number>("http.maxRetries"),
    };
  }
}
