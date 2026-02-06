import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { UserCreate } from '../types/user'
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
    onSuccess: (newUser) => {
      // Update cache immediately so the new user appears without refresh
      // (avoids relying on refetch with eventual consistency / Blobs)
      queryClient.setQueryData(QUERY_KEY, (old: unknown) => {
        const list = Array.isArray(old) ? old : []
        return [...list, newUser]
      })
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<UserCreate> }) =>
      usersApi.update(id, payload),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(QUERY_KEY, (old: unknown) => {
        const list = Array.isArray(old) ? old : []
        return list.map((u: { id: string }) =>
          u.id === updatedUser.id ? updatedUser : u
        )
      })
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: (_, deletedId) => {
      queryClient.setQueryData(QUERY_KEY, (old: unknown) => {
        const list = Array.isArray(old) ? old : []
        return list.filter((u: { id: string }) => u.id !== deletedId)
      })
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
  })
}
