import axios from 'axios'

const baseURL =
  import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL ?? '/api'

export const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ??
      error.message ??
      'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  }
)
