import type { User, UserCreate } from '../types/user'
import { apiClient } from './client'

const USERS = '/users'

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const { data } = await apiClient.get<User[]>(USERS)
    return data
  },

  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get<User>(`${USERS}/${id}`)
    return data
  },

  create: async (payload: UserCreate): Promise<User> => {
    const { data } = await apiClient.post<User>(USERS, payload)
    return data
  },

  update: async (id: string, payload: Partial<UserCreate>): Promise<User> => {
    const { data } = await apiClient.patch<User>(`${USERS}/${id}`, payload)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`${USERS}/${id}`)
  },
}
