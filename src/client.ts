import {
  QuoteRequest,
  QuoteResponse,
  SwapRequest,
  SwapResponse,
  APIError,
  SDKConfig,
} from './types';

export class DedustRouterV2Client {
  private baseURL: string;
  private timeout: number;
  private headers: Record<string, string>;

  constructor(config: SDKConfig = {}) {
    this.baseURL = config.baseURL || 'https://api-mainnet.dedust.io/v1/router';
    this.timeout = config.timeout || 30000;
    this.headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...config.headers,
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.headers,
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage: string;
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error || errorText;
        } catch {
          errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`;
        }

        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error(`Request timeout after ${this.timeout}ms`);
        }
        throw error;
      }
      
      throw new Error('Unknown error occurred');
    }
  }

  async getQuote(request: QuoteRequest): Promise<QuoteResponse> {
    try {
      return await this.request<QuoteResponse>('/quote', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    } catch (error) {
      throw this.handleError(error, 'Failed to get quote');
    }
  }

  async buildSwap(request: SwapRequest): Promise<SwapResponse> {
    try {
      return await this.request<SwapResponse>('/swap', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    } catch (error) {
      throw this.handleError(error, 'Failed to build swap');
    }
  }

  private handleError(error: unknown, context: string): APIError {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      message: `${context}: ${message}`,
      details: error,
    };
  }

  setBaseURL(baseURL: string): void {
    this.baseURL = baseURL;
  }

  setTimeout(timeout: number): void {
    this.timeout = timeout;
  }

  setHeaders(headers: Record<string, string>): void {
    this.headers = { ...this.headers, ...headers };
  }

  getConfig(): { baseURL: string; timeout: number; headers: Record<string, string> } {
    return {
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: { ...this.headers },
    };
  }
}