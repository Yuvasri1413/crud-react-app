import type { UserFormData } from '../config/userFields'

/**
 * User entity. Field set is driven by config/userFields – add fields there only.
 */
export type User = { id: string } & UserFormData

export type UserCreate = UserFormData

export type UserUpdate = Partial<UserCreate>
