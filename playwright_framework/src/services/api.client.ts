import { type APIRequestContext, request } from '@playwright/test';

export class ApiClient {
  private requestContext: APIRequestContext | null = null;
  readonly baseURL: string;

  constructor(baseURL?: string) {
    this.baseURL = baseURL || process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com';
  }

  async getContext(): Promise<APIRequestContext> {
    if (!this.requestContext) {
      this.requestContext = await request.newContext({
        baseURL: this.baseURL,
        extraHTTPHeaders: {
          'Accept': 'application/json',
        },
      });
    }
    return this.requestContext;
  }

  async dispose() {
    if (this.requestContext) {
      await this.requestContext.dispose();
      this.requestContext = null;
    }
  }
}
