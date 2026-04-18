const API_URL = process.env.NEXT_PUBLIC_API_URL!

export class ApiClient {
  private token: string | null = null

  setToken(token: string) {
    this.token = token
  }

  clearToken() {
    this.token = null
  }

  private async request<T>(
    path: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
      body?: unknown
      params?: Record<string, string>
    } = {}
  ): Promise<{ success: boolean; data?: T; error?: string; total?: number }> {
    const { method = 'GET', body, params } = options

    let url = `${API_URL}${path}`
    if (params) {
      const query = new URLSearchParams(params).toString()
      url += `?${query}`
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    const fetchOptions: RequestInit = {
      method,
      headers,
    }

    if (body) {
      fetchOptions.body = JSON.stringify(body)
    }

    const response = await fetch(url, fetchOptions)
    return response.json()
  }

  // Devices
  async getDevices(params?: { page?: number; limit?: number; merchantId?: string }) {
    const stringParams: Record<string, string> = {}
    if (params?.page) stringParams.page = String(params.page)
    if (params?.limit) stringParams.limit = String(params.limit)
    if (params?.merchantId) stringParams.merchantId = params.merchantId
    return this.request<{ id: string; deviceId: string; name: string; status: string; lastOnline: string; merchantId: string; appVersion: string; model: string }[]>('/devices', { params: stringParams })
  }

  async getDevice(id: string) {
    return this.request<{ id: string; deviceId: string; name: string; status: string; lastOnline: string }>(`/devices/${id}`)
  }

  async createDevice(data: { deviceId: string; name?: string; merchantId?: string }) {
    return this.request<{ id: string; deviceId: string }>('/devices', { method: 'POST', body: data })
  }

  async updateDevice(id: string, data: { name?: string; status?: string; merchantId?: string }) {
    return this.request<{ id: string }>(`/devices/${id}`, { method: 'PUT', body: data })
  }

  async deleteDevice(id: string) {
    return this.request(`/devices/${id}`, { method: 'DELETE' })
  }

  // Analytics
  async getDevicesStatus() {
    return this.request<{ total: number; online: number; offline: number; active: number }>('/analytics/devices/status')
  }

  async getDailyReport(date?: string) {
    const params = date ? { date } : undefined
    return this.request<{ date: string; totalTransactions: number; totalAmount: number; successCount: number; failedCount: number }>('/analytics/reports/daily', { params })
  }

  async getMonthlyReport(month?: string) {
    const params = month ? { month } : undefined
    return this.request<{ month: string; totalTransactions: number; totalAmount: number }>('/analytics/reports/monthly', { params })
  }

  async getTransactions(params?: { page?: number; limit?: number; startDate?: string; endDate?: string }) {
    const stringParams: Record<string, string> = {}
    if (params?.page) stringParams.page = String(params.page)
    if (params?.limit) stringParams.limit = String(params.limit)
    if (params?.startDate) stringParams.startDate = params.startDate
    if (params?.endDate) stringParams.endDate = params.endDate
    return this.request<{ id: string; deviceId: string; amount: number; status: string; timestamp: string }[]>('/analytics/transactions', { params: stringParams })
  }

  // Config
  async getMerchants() {
    return this.request<{ id: string; merchantId: string; name: string; active: boolean }[]>('/config/merchant')
  }

  async getMerchant(id: string) {
    return this.request<{ id: string; merchantId: string; name: string; address: string; phone: string; active: boolean }>(`/config/merchant/${id}`)
  }

  async createMerchant(data: { merchantId: string; name: string; address?: string; phone?: string }) {
    return this.request<{ id: string; merchantId: string }>('/config/merchant', { method: 'POST', body: data })
  }

  // Logs
  async getLogs(deviceId: string, params?: { page?: number; limit?: number }) {
    const stringParams: Record<string, string> = {}
    if (params?.page) stringParams.page = String(params.page)
    if (params?.limit) stringParams.limit = String(params.limit)
    return this.request<{ id: string; deviceId: string; filename: string; size: number; createdAt: string }[]>(`/logs/${deviceId}`, { params: stringParams })
  }

  // Notifications
  async sendNotification(data: { deviceId: string; title: string; message: string; type?: string }) {
    return this.request<{ id: string; deviceId: string; title: string }>('/notifications/send', { method: 'POST', body: data })
  }

  async broadcastNotification(data: { title: string; message: string; type?: string }) {
    return this.request<{ success: boolean; sentCount: number }>('/notifications/broadcast', { method: 'POST', body: data })
  }

  async getNotifications(deviceId: string) {
    return this.request<{ id: string; title: string; message: string; read: boolean; createdAt: string }[]>(`/notifications/${deviceId}`)
  }
}

export const apiClient = new ApiClient()