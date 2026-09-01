import { ApiClient } from '@services/api.client.js';

export class AuthService {
  private apiClient: ApiClient;

  constructor(apiClient?: ApiClient) {
    this.apiClient = apiClient || new ApiClient();
  }

  /**
   * Health check endpoint probe
   */
  async checkServerHealth(): Promise<boolean> {
    try {
      const context = await this.apiClient.getContext();
      const response = await context.get('/web/index.php/auth/login');
      return response.status() === 200;
    } catch {
      return false;
    }
  }
}
