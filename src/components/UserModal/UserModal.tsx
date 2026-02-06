import { Dialog, DialogTitle, DialogContent, useMediaQuery, useTheme } from '@mui/material'
import type { UserFormData } from '../../validation/userSchema'
import { UserForm } from '../UserForm'

export interface UserModalProps {
  open: boolean
  onClose: () => void
  title: string
  defaultValues?: Partial<UserFormData>
  formKey?: string
  onSubmit: (data: UserFormData) => void
  submitLabel: string
  isSubmitting?: boolean
}

export function UserModal({
  open,
  onClose,
  title,
  defaultValues,
  formKey,
  onSubmit,
  submitLabel,
  isSubmitting = false,
}: UserModalProps) {
  const handleSubmit = (data: UserFormData) => {
    onSubmit(data)
    onClose()
  }

  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>
        <UserForm
          key={formKey ?? (defaultValues ? 'edit' : 'new')}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          onCancel={onClose}
          submitLabel={submitLabel}
          isSubmitting={isSubmitting}
        />
      </DialogContent>
    </Dialog>
  )
}
