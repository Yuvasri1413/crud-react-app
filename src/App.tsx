import { useState } from 'react'
import { Button } from '@mui/material'
import type { User } from './types/user'
import type { UserFormData } from './validation/userSchema'
import { FORM_FIELDS, getUserDisplayName } from './config/userFields'
import { Layout } from './components/Layout'
import { Message } from './components/Message'
import { UserTable } from './components/UserTable'
import { UserModal } from './components/UserModal'
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
} from './hooks/useUsers'

export default function App() {
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const { data: users = [], isLoading, isError, error } = useUsers()
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()

  const handleSubmit = async (data: UserFormData) => {
    try {
      if (editingUser) {
        await updateUser.mutateAsync({
          id: editingUser.id,
          payload: data,
        })
        setSuccessMessage('User updated successfully.')
        setEditingUser(null)
      } else {
        await createUser.mutateAsync(data)
        setSuccessMessage('User created successfully.')
        setAddModalOpen(false)
      }
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch {
      // Error is shown via mutation error state
    }
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setSuccessMessage(null)
  }

  const handleCloseEditModal = () => {
    setEditingUser(null)
  }

  const handleDelete = async (user: User) => {
    if (!window.confirm(`Delete ${getUserDisplayName(user)}?`)) return
    try {
      await deleteUser.mutateAsync(user.id)
      setSuccessMessage('User deleted.')
      if (editingUser?.id === user.id) setEditingUser(null)
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch {
      // Error shown via mutation
    }
  }

  const deleteNotFound =
    deleteUser.isError && deleteUser.error?.message?.toLowerCase().includes('not found')
  const formError =
    createUser.isError || updateUser.isError || (deleteUser.isError && !deleteNotFound)
  const errorMessage =
    deleteNotFound
      ? null
      : createUser.error?.message ??
        updateUser.error?.message ??
        deleteUser.error?.message ??
        (isError ? error?.message : null)

  return (
    <Layout>
      
      {successMessage && (
        <Message type="success">{successMessage}</Message>
      )}
      {formError && errorMessage && (
        <Message type="error">{errorMessage}</Message>
      )}

      <section aria-labelledby="list-heading" className="section-users">
        <div className="section-header">
          <h2 id="list-heading" className="section-title">
            Users
          </h2>
          <Button
            variant="contained"
            onClick={() => setAddModalOpen(true)}
            aria-label="Add user"
          >
            Add user
          </Button>
        </div>
        {isLoading ? (
          <p className="loading">Loading users…</p>
        ) : (
          <UserTable
            users={users}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isDeletingId={deleteUser.isPending ? deleteUser.variables ?? null : null}
          />
        )}
      </section>

      <UserModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add user"
        onSubmit={handleSubmit}
        submitLabel="Add user"
        isSubmitting={createUser.isPending}
      />

      <UserModal
        open={!!editingUser}
        onClose={handleCloseEditModal}
        title="Edit user"
        formKey={editingUser?.id}
        defaultValues={
          editingUser
            ? Object.fromEntries(
                FORM_FIELDS.map((f) => [
                  f.key,
                  (editingUser as Record<string, unknown>)[f.key] ?? '',
                ])
              ) as Partial<UserFormData>
            : undefined
        }
        onSubmit={handleSubmit}
        submitLabel="Update"
        isSubmitting={updateUser.isPending}
      />
    </Layout>
  )
}
