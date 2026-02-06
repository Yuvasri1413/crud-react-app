import { useState, useEffect } from 'react'
import type { User } from '../../types/user'
import { TABLE_FIELDS, getUserDisplayName } from '../../config/userFields'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import MoreVertIcon from '@mui/icons-material/MoreVert'

export interface UserTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (user: User) => void
  isDeletingId: string | null
}

export function UserTable({
  users,
  onEdit,
  onDelete,
  isDeletingId,
}: UserTableProps) {
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const isTabletOrBelow = useMediaQuery(theme.breakpoints.down('md'))
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null)
  const [menuUser, setMenuUser] = useState<null | User>(null)

  const openMenu = (event: React.MouseEvent<HTMLElement>, user: User) => {
    event.stopPropagation()
    const target = event.currentTarget
    const rect = target.getBoundingClientRect()
    setMenuPosition({ top: rect.bottom, left: rect.right })
    setMenuUser(user)
  }

  const closeMenu = () => {
    setMenuPosition(null)
    setMenuUser(null)
  }

  const handleMenuEdit = () => {
    if (menuUser) {
      onEdit(menuUser)
      closeMenu()
    }
  }

  const handleMenuDelete = () => {
    if (menuUser) {
      onDelete(menuUser)
      closeMenu()
    }
  }

  // Close menu when switching to large screen
  useEffect(() => {
    if (!isSmallScreen && menuPosition) {
      setMenuPosition(null)
      setMenuUser(null)
    }
  }, [isSmallScreen, menuPosition])

  if (users.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
        No users yet. Add one using the button above.
      </Typography>
    )
  }

  const COL_MIN_WIDTH = 90
  const cellSx = {
    fontWeight: 'bold' as const,
    px: { xs: 1, sm: 2 },
    py: { xs: 1.25, sm: 1.5 },
    fontSize: { xs: '0.8125rem', sm: '0.875rem' },
    whiteSpace: 'nowrap',
    ...(isTabletOrBelow && { minWidth: COL_MIN_WIDTH }),
  }
  const bodyCellSx = {
    px: { xs: 1, sm: 2 },
    py: { xs: 1.25, sm: 1.5 },
    fontSize: { xs: '0.8125rem', sm: '0.875rem' },
    ...(isTabletOrBelow && { minWidth: COL_MIN_WIDTH }),
  }
  const ELLIPSIS_MIN_LENGTH = 50
  const ELLIPSIS_SHOW_CHARS = 10

  const menuOpen = Boolean(menuPosition && menuUser)

  return (
    <>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          width: '100%',
        }}
      >
        <Table
          size="medium"
          aria-label="Users table"
          sx={{
            minWidth: isTabletOrBelow ? TABLE_FIELDS.length * COL_MIN_WIDTH + 100 : 400,
            width: '100%',
          }}
        >
          <TableHead>
            <TableRow>
              {TABLE_FIELDS.map((field) => (
                <TableCell key={field.key} sx={cellSx}>
                  {field.label.length > ELLIPSIS_MIN_LENGTH ? (
                    <Box component="span" title={field.label}>
                      {field.label.slice(0, ELLIPSIS_SHOW_CHARS)}…
                    </Box>
                  ) : (
                    field.label
                  )}
                </TableCell>
              ))}
              <TableCell align="right" sx={{ ...cellSx, ...(isTabletOrBelow && { minWidth: 72 }) }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} hover>
                {TABLE_FIELDS.map((field) => {
                  const value = String((user as Record<string, unknown>)[field.key] ?? '')
                  const useEllipsis = value.length > ELLIPSIS_MIN_LENGTH
                  return (
                    <TableCell key={field.key} sx={bodyCellSx}>
                      {useEllipsis ? (
                        <Box component="span" title={value}>
                          {value.slice(0, ELLIPSIS_SHOW_CHARS)}…
                        </Box>
                      ) : (
                        value
                      )}
                    </TableCell>
                  )
                })}
                <TableCell align="right" sx={{ ...bodyCellSx, ...(isTabletOrBelow && { minWidth: 72 }) }}>
                  <Box component="span" sx={{ display: 'inline-flex', gap: 0.5, flexWrap: 'nowrap', alignItems: 'center' }}>
                    {isSmallScreen ? (
                      <IconButton
                        size="small"
                        onClick={(e) => openMenu(e, user)}
                        aria-label={`Actions for ${getUserDisplayName(user)}`}
                        aria-haspopup="true"
                        aria-controls={menuUser?.id === user.id ? 'row-actions-menu' : undefined}
                        aria-expanded={menuUser?.id === user.id ? true : undefined}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    ) : (
                      <>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => onEdit(user)}
                          aria-label={`Edit ${getUserDisplayName(user)}`}
                          sx={{ minWidth: 42, py: 0.2, px: 0.6, fontSize: '0.7rem', whiteSpace: 'nowrap' }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => onDelete(user)}
                          disabled={isDeletingId === user.id}
                          aria-label={`Delete ${getUserDisplayName(user)}`}
                          sx={{ minWidth: 42, py: 0.2, px: 0.6, fontSize: '0.7rem', whiteSpace: 'nowrap' }}
                        >
                          {isDeletingId === user.id ? 'Deleting…' : 'Delete'}
                        </Button>
                      </>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Menu
        id="row-actions-menu"
        open={menuOpen}
        onClose={closeMenu}
        anchorReference="anchorPosition"
        anchorPosition={menuPosition ?? { top: 0, left: 0 }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        disableScrollLock
        disableAutoFocus
        disableEnforceFocus
        MenuListProps={{ disableListWrap: true }}
      >
        <MenuItem onClick={handleMenuEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={handleMenuDelete}
          disabled={menuUser ? isDeletingId === menuUser.id : false}
        >
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>
            {menuUser && isDeletingId === menuUser.id ? 'Deleting…' : 'Delete'}
          </ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}
