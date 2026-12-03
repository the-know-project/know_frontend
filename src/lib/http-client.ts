import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { useTokenStore } from "../features/auth/state/store";
import { SKIP_AUTH } from "../features/auth/data/auth.path";

const API_PROXY_BASE_URL = "/api/backend";

interface QueuedRequest {
  resolve: (value: any) => void;
  reject: (error: any) => void;
  config: AxiosRequestConfig;
}

class HttpClient {
  private axiosInstance: AxiosInstance;
  private isRefreshing = false;
  private requestQueue: QueuedRequest[] = [];

  constructor() {
    this.axiosInstance = this.createAxiosInstance();
    this.setupInterceptors();
  }

  private createAxiosInstance() {
    return axios.create({
      baseURL: API_PROXY_BASE_URL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });
  }

  private setupInterceptors(): void {
    this.axiosInstance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (typeof window !== "undefined") {
          const token = useTokenStore.getState().accessToken;

          if (token && this.requiresAuth(config)) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
          _networkRetryCount?: number;
        };

        if (
          this.isNetworkError(error) &&
          this.shouldRetryNetworkError(originalRequest)
        ) {
          return this.retryNetworkRequest(originalRequest);
        }

        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          this.requiresAuth(originalRequest)
        ) {
          if (typeof window === "undefined") {
            return Promise.reject(error);
          }

          const currentToken = useTokenStore.getState().accessToken;
          if (!currentToken) {
            return Promise.reject(error);
          }

          originalRequest._retry = true;

          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.requestQueue.push({
                resolve,
                reject,
                config: originalRequest,
              });
            });
          }

          this.isRefreshing = true;

          try {
            const refreshResponse = await this.attemptSilentRefresh();

            if (refreshResponse.success && refreshResponse.accessToken) {
              const userToStore =
                refreshResponse.user ||
                (typeof window !== "undefined"
                  ? useTokenStore.getState().user
                  : null);

              if (userToStore) {
                useTokenStore
                  .getState()
                  .setAccessToken(refreshResponse.accessToken, userToStore);
              } else {
                if (typeof window !== "undefined") {
                  useTokenStore
                    .getState()
                    .refreshAccessToken(refreshResponse.accessToken);
                }
              }

              this.processQueue(null, refreshResponse.accessToken);

              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${refreshResponse.accessToken}`;
              } else {
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${refreshResponse.accessToken}`;
              }

              await new Promise((resolve) => setTimeout(resolve, 50));

              return this.axiosInstance(originalRequest);
            } else {
              this.processQueue(new Error("Token refresh failed"));

              return Promise.reject(error);
            }
          } catch (refreshError) {
            this.processQueue(refreshError);

            const isAuthError =
              (refreshError as any)?.response?.status === 401 ||
              (refreshError as any)?.response?.status === 403;

            if (isAuthError) {
              this.handleAuthFailure();
            }

            return Promise.reject(error);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      },
    );
  }

  private isNetworkError(error: AxiosError): boolean {
    return (
      !error.response &&
      (error.code === "ECONNABORTED" ||
        error.code === "ENOTFOUND" ||
        error.code === "ECONNREFUSED" ||
        error.code === "ETIMEDOUT" ||
        error.message.includes("Network Error") ||
        error.message.includes("timeout") ||
        error.message.includes("network error"))
    );
  }

  private shouldRetryNetworkError(
    config: InternalAxiosRequestConfig & { _networkRetryCount?: number },
  ): boolean {
    const maxRetries = 3;
    const retryCount = config._networkRetryCount || 0;
    return retryCount < maxRetries;
  }

  private async retryNetworkRequest(
    config: InternalAxiosRequestConfig & { _networkRetryCount?: number },
  ): Promise<any> {
    const retryCount = (config._networkRetryCount || 0) + 1;
    config._networkRetryCount = retryCount;

    // Exponential backoff: 1s, 2s, 4s
    const delay = Math.pow(2, retryCount - 1) * 1000;

    await new Promise((resolve) => setTimeout(resolve, delay));

    try {
      const response = await this.axiosInstance(config);
      return response;
    } catch (retryError) {
      if (retryCount >= 3) {
        return Promise.reject(retryError);
      }
      throw retryError;
    }
  }

  private requiresAuth(config: AxiosRequestConfig): boolean {
    const skipAuthPaths = SKIP_AUTH;

    const url = config.url || "";
    return !skipAuthPaths.some((path) => url.includes(path));
  }

  private async attemptSilentRefresh(): Promise<{
    success: boolean;
    accessToken?: string;
    user?: any;
    error?: string;
  }> {
    try {
      const response = await this.axiosInstance.post(
        "/api/auth/refreshToken",
        {},
        { withCredentials: true, timeout: 10000 },
      );

      if (response.status >= 200 && response.status < 300) {
        let accessToken =
          response.data?.data?.accessToken ||
          response.data?.data?.access_token ||
          response.data?.data?.token ||
          response.data?.accessToken ||
          response.data?.access_token ||
          response.data?.token;

        let user =
          response.data?.data?.user ||
          response.data?.data?.userData ||
          response.data?.user ||
          response.data?.userData;

        if (
          !accessToken &&
          typeof response.data === "string" &&
          response.data.length > 100
        ) {
          accessToken = response.data;
        }

        if (!accessToken) {
          const scanForJWT = (obj: any, path = ""): string | null => {
            if (
              typeof obj === "string" &&
              obj.length > 100 &&
              obj.includes(".")
            ) {
              const parts = obj.split(".");
              if (parts.length === 3) {
                return obj;
              }
            }
            if (typeof obj === "object" && obj !== null) {
              for (const [key, value] of Object.entries(obj)) {
                const result = scanForJWT(value, path ? `${path}.${key}` : key);
                if (result) return result;
              }
            }
            return null;
          };

          accessToken = scanForJWT(response.data) || undefined;
        }

        if (accessToken) {
          return {
            success: true,
            accessToken: accessToken,
            user: user,
          };
        } else {
          return {
            success: false,
            error: "No access token in refresh response",
          };
        }
      } else {
        return {
          success: false,
          error: `Refresh failed with status: ${response.status}`,
        };
      }
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Refresh request failed",
      };
    }
  }

  private processQueue(error: any, newToken?: string): void {
    this.requestQueue.forEach(({ resolve, reject, config }) => {
      if (error) {
        reject(error);
      } else {
        if (newToken) {
          const headers = config.headers || {};

          if (typeof headers === "object" && headers !== null) {
            (headers as any).Authorization = `Bearer ${newToken}`;
            config.headers = headers;
          } else {
            config.headers = { Authorization: `Bearer ${newToken}` } as any;
          }
        }

        resolve(this.axiosInstance(config));
      }
    });

    this.requestQueue = [];
  }

  private handleAuthFailure(): void {
    if (typeof window !== "undefined") {
      useTokenStore.getState().clearAuth();
    }

    if (typeof window !== "undefined") {
      setTimeout(() => {
        window.location.href = "/login";
      }, 100);
    }
  }

  public get<T = any>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.get(url, config);
  }

  public post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.post(url, data, config);
  }

  public put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.put(url, data, config);
  }

  public patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.patch(url, data, config);
  }

  public delete<T = any>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.delete(url, config);
  }

  public getInstance(): AxiosInstance {
    return this.axiosInstance;
  }

  public isAuthenticated(): boolean {
    if (typeof window === "undefined") {
      return false;
    }
    const token = useTokenStore.getState().accessToken;
    const isAuth = useTokenStore.getState().isAuthenticated;
    return !!(token && isAuth);
  }

  public getBaseURL(): string {
    return this.axiosInstance.defaults.baseURL || "";
  }

  public async attemptPublicSilentRefresh(): Promise<{
    success: boolean;
    accessToken?: string;
    user?: any;
    role?: any;
    error?: string;
  }> {
    return this.attemptSilentRefresh();
  }

  public async logout(): Promise<void> {
    const tokenStore = useTokenStore.getState();

    tokenStore.clearAuth();

    try {
      await this.axiosInstance.post(
        "/api/auth/logout",
        {},
        {
          withCredentials: true,
        },
      );

    } catch {
      // Local authentication state is already cleared.
    }
  }
}

export const httpClient = new HttpClient();

export const axiosInstance = httpClient.getInstance();
