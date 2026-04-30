import axios from 'axios'
import type { ApiResponse } from './types'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export async function login(username: string, password: string): Promise<ApiResponse<{ token: string; admin: any }>> {
  return api.post('/auth/admin-login', { username, password })
}

export async function getMerchants(params?: { status?: string }): Promise<ApiResponse<any[]>> {
  return api.get('/merchants', { params })
}

export async function approveMerchant(id: string): Promise<ApiResponse> {
  return api.post(`/merchants/${id}/approve`)
}

export async function rejectMerchant(id: string, reason: string): Promise<ApiResponse> {
  return api.post(`/merchants/${id}/reject`, { reason })
}

export async function getOrders(params?: { status?: string }): Promise<ApiResponse<any[]>> {
  return api.get('/orders', { params })
}

export async function getDashboardStats(): Promise<ApiResponse<any>> {
  return api.get('/dashboard/stats')
}