import type { User } from '../../types/user'
import styles from './UserList.module.css'

export interface UserListProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (user: User) => void
  isDeletingId: string | null
}

export function UserList({
  users,
  onEdit,
  onDelete,
  isDeletingId,
}: UserListProps) {
  if (users.length === 0) {
    return (
      <p className={styles.empty}>
        No users yet. Add one using the form above.
      </p>
    )
  }

  return (
    <ul className={styles.list} role="list">
      {users.map((user) => (
        <li key={user.id} className={styles.item}>
          <div className={styles.info}>
            <span className={styles.name}>
              {user.firstName} {user.lastName}
            </span>
            <span className={styles.email}>{user.email}</span>
            <span className={styles.phone}>{user.phoneNumber}</span>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.editBtn}
              onClick={() => onEdit(user)}
              aria-label={`Edit ${user.firstName} ${user.lastName}`}
            >
              Edit
            </button>
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={() => onDelete(user)}
              disabled={isDeletingId === user.id}
              aria-label={`Delete ${user.firstName} ${user.lastName}`}
            >
              {isDeletingId === user.id ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
