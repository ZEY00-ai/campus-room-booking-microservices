import { request } from './client'
import { getToken } from './auth'

export const changePassword = (body) => request('/auth/password', { method: 'PUT', token: getToken(), body })
export const listUsers = (page = 1) => request(`/auth/users?page=${page}`, { token: getToken() })
export const resetPassword = (id, body) =>
  request(`/auth/users/${id}/password`, { method: 'PUT', token: getToken(), body })