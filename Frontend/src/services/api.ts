import type {
  ApiUserDto,
  AuthActivityResponse,
  CreateRequestPayload,
  DemoAccount,
  MaintenanceRequest,
  RequestStatus,
  UserRole,
} from '../types/maintenance';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const body = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

  if (!response.ok) {
    const message =
      (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : null) || `CampusCare API request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return body as T;
}

export const maintenanceApi = {
  async getRequests(status?: RequestStatus | 'all'): Promise<MaintenanceRequest[]> {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const response = await fetch(`${API_BASE_URL}/requests${query}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return parseResponse<MaintenanceRequest[]>(response);
  },

  async createRequest(payload: CreateRequestPayload): Promise<MaintenanceRequest> {
    const response = await fetch(`${API_BASE_URL}/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        location: payload.location.trim(),
        description: payload.description.trim(),
        ...(payload.reported_by_user_id !== undefined
          ? { reported_by_user_id: payload.reported_by_user_id }
          : {}),
      }),
    });
    return parseResponse<MaintenanceRequest>(response);
  },

  async updateRequestStatus(requestId: number, status: RequestStatus): Promise<MaintenanceRequest> {
    const response = await fetch(`${API_BASE_URL}/requests/${requestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return parseResponse<MaintenanceRequest>(response);
  },
};

export const authApi = {
  async login(payload: { email: string; password: string; role?: UserRole }): Promise<{ user: ApiUserDto }> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    return parseResponse<{ user: ApiUserDto }>(response);
  },

  async register(payload: {
    full_name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
    campus_id?: string;
  }): Promise<{ user: ApiUserDto }> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    return parseResponse<{ user: ApiUserDto }>(response);
  },

  async getDemoAccounts(): Promise<DemoAccount[]> {
    const response = await fetch(`${API_BASE_URL}/auth/demo-accounts`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return parseResponse<DemoAccount[]>(response);
  },

  async getActivity(): Promise<AuthActivityResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/activity`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return parseResponse<AuthActivityResponse>(response);
  },
};
