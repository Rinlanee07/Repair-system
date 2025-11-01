// API Client for connecting to backend or local Next.js API routes
// Prefer relative '/api' so frontend uses built-in API routes if NEXT_PUBLIC_API_URL is not set
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface Organization {
  id: number;
  name: string;
  code: string;
  phone?: string;
  address?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'MEMBER' | 'SHOP' | 'TECHNICIAN' | 'ADMIN';
  phone?: string;
  image?: string;
}

export interface RepairRequest {
  id: number;
  printerModel: string;
  serialNumber: string;
  customerId: number;
  customer: {
    name: string;
    email: string;
  };
  address?: string;
  issueDesc: string;
  accessories?: string;
  requestDate: string;
  contactInfo?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'WAITING_PARTS' | 'WAITING_CONFIRM' | 'COMPLETED' | 'SHIPPED' | 'CLOSED';
  images?: RepairImage[];
  details?: RepairDetail;
  shipping?: Shipping;
  closedJob?: CloseRepair;
}

export interface RepairImage {
  id: number;
  repairRequestId: number;
  url: string;
  uploadedAt: string;
}

export interface RepairDetail {
  id: number;
  repairRequestId: number;
  notes?: string;
  technicianId?: number;
  technician?: User;
  parts: RepairPart[];
  updatedAt: string;
}

export interface RepairPart {
  id: number;
  detailId: number;
  partName: string;
  price: number;
  quantity: number;
}

export interface Shipping {
  id: number;
  repairRequestId: number;
  company: string;
  trackingNumber: string;
  sentDate: string;
  status?: string;
}

export interface CloseRepair {
  id: number;
  repairRequestId: number;
  finishedDate: string;
  receivedDate?: string;
  receiptUrl?: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // If the body is FormData we must NOT set Content-Type (browser will set multipart boundary)
    const isFormData = options.body instanceof FormData;

    const headers = {
      // only include default Content-Type when not FormData
      ...(isFormData ? {} : defaultHeaders),
      ...(options.headers as Record<string, string> | undefined),
    };

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.error || data.message || `HTTP ${response.status}`,
        };
      }

      return { data };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: 'MEMBER' | 'SHOP' | 'TECHNICIAN' | 'ADMIN';
  }): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getProfile(token: string): Promise<ApiResponse<User>> {
    return this.request('/auth/profile', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // Repair endpoints
  async getRepairRequests(token: string, params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<RepairRequest[]>> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    
    const queryString = queryParams.toString();
    const endpoint = queryString ? `/repairs?${queryString}` : '/repairs';
    
    return this.request(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async createRepairRequest(token: string, data: {
    printerModel: string;
    serialNumber: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail: string;
    customerAddress?: string;
    issueDesc: string;
    accessories?: string;
    contactInfo?: string;
    notes?: string;
    images?: string[];
  }): Promise<ApiResponse<{ repairRequestId: number }>> {
    return this.request('/repairs', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  }

  async getRepairRequest(token: string, id: number): Promise<ApiResponse<RepairRequest>> {
    return this.request(`/repairs/${id}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async updateRepairStatus(token: string, id: number, status: string): Promise<ApiResponse<RepairRequest>> {
    return this.request(`/repairs/${id}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
  }

  async closeRepair(token: string, id: number, data: {
    finishedDate: string;
    receivedDate?: string;
    receiptUrl?: string;
  }): Promise<ApiResponse<CloseRepair>> {
    return this.request(`/repairs/${id}/close`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  }

  async addShipping(token: string, id: number, data: {
    company: string;
    trackingNumber: string;
    sentDate: string;
    status?: string;
  }): Promise<ApiResponse<Shipping>> {
    return this.request(`/repairs/${id}/shipping`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  }

  // 🔹 NEW: Get Repair Detail (เชื่อมกับ backend module repair-detail)
  async getRepairDetail(token: string, id: number): Promise<ApiResponse<RepairDetail & { repairRequest: RepairRequest }>> {
    return this.request(`/repair-detail/${id}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // Upload endpoint
  async uploadFile(token: string, file: File): Promise<ApiResponse<{ url: string; fileName: string; size: number }>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.request('/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
  }

  // Organization endpoints
  async getOrganizations(token: string): Promise<ApiResponse<{ organizations: Organization[] }>> {
    return this.request('/organizations', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}

export const apiClient = new ApiClient();
export default apiClient;