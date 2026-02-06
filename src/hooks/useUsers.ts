import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { User, UserCreate } from '../types/user'
import { usersApi } from '../api/users'

const QUERY_KEY = ['users'] as const

export function useUsers() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: usersApi.getAll,
  })
}

export function useUser(id: string | null) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => (id ? usersApi.getById(id) : Promise.reject(new Error('No id'))),
    enabled: !!id,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UserCreate) => usersApi.create(payload),
    onSuccess: (newUser: User) => {
      if (newUser && typeof newUser === 'object' && newUser.id) {
        queryClient.setQueryData<User[]>(QUERY_KEY, (old) => {
          const list = Array.isArray(old) ? old : []
          return [...list, newUser]
        })
      }
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<UserCreate> }) =>
      usersApi.update(id, payload),
    onSuccess: (updatedUser: User) => {
      if (updatedUser?.id) {
        queryClient.setQueryData<User[]>(QUERY_KEY, (old) => {
          const list = Array.isArray(old) ? old : []
          return list.map((u) => (u.id === updatedUser.id ? updatedUser : u))
        })
      }
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: (_, deletedId) => {
      queryClient.setQueryData<User[]>(QUERY_KEY, (old) => {
        const list = Array.isArray(old) ? old : []
        return list.filter((u) => u.id !== deletedId)
      })
    },
    onError: (error: Error, deletedId) => {
      if (error?.message?.toLowerCase().includes('not found')) {
        queryClient.setQueryData<User[]>(QUERY_KEY, (old) => {
          const list = Array.isArray(old) ? old : []
          return list.filter((u) => u.id !== deletedId)
        })
      }
    },
  })
}
