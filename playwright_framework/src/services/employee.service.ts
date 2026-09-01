import { ApiClient } from '@services/api.client.js';

export interface ApiEmployeePayload {
  firstName: string;
  middleName?: string;
  lastName: string;
  empPicture?: null;
  employeeId: string;
}

export class EmployeeService {
  private apiClient: ApiClient;

  constructor(apiClient?: ApiClient) {
    this.apiClient = apiClient || new ApiClient();
  }

  /**
   * Fetch employees via backend API endpoint
   */
  async getEmployees(limit: number = 10): Promise<any[]> {
    try {
      const context = await this.apiClient.getContext();
      const response = await context.get(`/web/index.php/api/v2/pim/employees?limit=${limit}&offset=0`);
      if (response.ok()) {
        const json = await response.json();
        return json.data || [];
      }
      return [];
    } catch {
      return [];
    }
  }
}
