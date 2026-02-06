import type { ReactNode } from 'react'
import styles from './Layout.module.css'

export interface LayoutProps {
  children: ReactNode
  title?: string
}

export function Layout({ children, title = 'User Manager' }: LayoutProps) {
  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  )
}
