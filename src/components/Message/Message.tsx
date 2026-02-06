import type { ReactNode } from 'react'
import styles from './Message.module.css'

export interface MessageProps {
  type: 'error' | 'success' | 'info'
  children: ReactNode
}

export function Message({ type, children }: MessageProps) {
  return (
    <div className={`${styles.message} ${styles[type]}`} role="alert">
      {children}
    </div>
  )
}
