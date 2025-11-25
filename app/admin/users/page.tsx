'use client'

import { useCallback, useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { Trash, Edit } from 'lucide-react'
import { useDebounce } from '@/lib/hooks/use-debounce'
import { User, UserRole } from '@/types'

import AddUserDialog from '@/components/admin/users/AddUserDialog'
import EditUserDialog from '@/components/admin/users/EditUserDialog'
import DeleteConfirmDialog from '@/components/ui/confirm-delete-dialog'
import { toast } from 'sonner'

const PAGE_SIZE = 10

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all')
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'role' | 'id'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  // Multi-select
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const toggleSelect = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )

  const toggleSelectAll = () => {
    if (users.length === 0) return
    if (selectedIds.length === users.length) setSelectedIds([])
    else setSelectedIds(users.map((u) => u.id))
  }

  // Add User Modal
  const [addOpen, setAddOpen] = useState(false)
  const [adding, setAdding] = useState(false)

  // Edit Modal
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // Delete Modal
  const [deletingUser, setDeletingUser] = useState<User | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  // Fetch users
  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const q = new URLSearchParams()
      q.set('page', String(page))
      q.set('limit', String(PAGE_SIZE))

      if (debouncedSearch) q.set('q', debouncedSearch)
      if (roleFilter !== 'all') q.set('role', roleFilter)
      q.set('sortBy', sortBy)
      q.set('sortDir', sortDir)

      const res = await fetch(`/api/admin/users?${q.toString()}`)
      const data = await res.json()

      setUsers(data.users || [])
      setTotal(data.total ?? 0)
      setSelectedIds([])
    } catch (err) {
      console.error('Failed to load users', err)
    } finally {
      setLoading(false)
    }
  }, [page, roleFilter, debouncedSearch, sortBy, sortDir])

  useEffect(() => setPage(1), [debouncedSearch, sortBy, sortDir])
  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  // Add User
  const addUser = async (data: {
    name: string
    email: string
    role: UserRole
  }) => {
    setAdding(true)
    try {
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to add')

      const newUser = await res.json()
      setUsers((prev) => [newUser, ...prev])
      setAddOpen(false)
    } catch (err) {
      alert('Failed to create user')
    } finally {
      setAdding(false)
    }
  }

  // Edit User
  const openEdit = (user: User) => {
    setEditingUser(user)
    setEditOpen(true)
  }

  const handleSave = async (data: {
    name: string
    email: string
    role: UserRole
  }) => {
    if (!editingUser) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Save failed')

      const updated = await res.json()
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
      setEditOpen(false)
      setEditingUser(null)
    } catch (err) {
      alert('Failed to save user')
    } finally {
      setSaving(false)
    }
  }

  // Delete
  const confirmDelete = (user: User) => setDeletingUser(user)

  const handleDelete = async () => {
    if (!deletingUser) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/users/${deletingUser.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Delete failed')
      toast.success('User deleted successfully')
      setDeletingUser(null)
      await fetchUsers()
    } catch {
      toast.error('Failed to delete user')
    } finally {
      setDeleting(false)
    }
  }

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return
    setBulkDeleteOpen(true)
  }

  const handleBulkDeleteConfirm = async () => {
    if (selectedIds.length === 0) return

    try {
      const res = await fetch('/api/admin/users/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      })

      if (!res.ok) throw new Error('Bulk delete failed')
      toast.success('User deleted successfully')
      await fetchUsers()
      setSelectedIds([])
      setBulkDeleteOpen(false)
    } catch {
      toast.error('Failed to delete selected users')
    }
  }

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortBy(col)
      setSortDir('asc')
    }
  }

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-white">Users</h1>

        <div className="flex items-center gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users"
            className="w-72"
          />

          <Select
            onValueChange={(v) => setRoleFilter(v as any)}
            value={roleFilter}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="user">User</SelectItem>
            </SelectContent>
          </Select>

          <Button className='py-6' onClick={() => setAddOpen(true)}>Add User</Button>

          <Button
            className='py-6'
            variant="destructive"
            onClick={handleBulkDelete}
            disabled={selectedIds.length === 0}
          >
            Delete Selected ({selectedIds.length})
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-brand-secondary p-4 rounded-lg">
        {loading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-12 bg-gray-700/40 rounded-md animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <input
                      type="checkbox"
                      checked={
                        selectedIds.length === users.length && users.length > 0
                      }
                      onChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead
                    onClick={() => toggleSort('id')}
                    className="cursor-pointer"
                  >
                    ID {sortBy === 'id' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </TableHead>
                  <TableHead
                    onClick={() => toggleSort('name')}
                    className="cursor-pointer"
                  >
                    Name{' '}
                    {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </TableHead>
                  <TableHead
                    onClick={() => toggleSort('email')}
                    className="cursor-pointer"
                  >
                    Email{' '}
                    {sortBy === 'email' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </TableHead>
                  <TableHead
                    onClick={() => toggleSort('role')}
                    className="cursor-pointer"
                  >
                    Role{' '}
                    {sortBy === 'role' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={user.id}
                    className="hover:bg-brand-secondary/50"
                  >
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(user.id)}
                        onChange={() => toggleSelect(user.id)}
                      />
                    </TableCell>

                    <TableCell className="font-mono text-sm">
                      {user.id}
                    </TableCell>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>

                    <TableCell>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          user.role === 'admin'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-gray-500/20 text-gray-300'
                        }`}
                      >
                        {user.role}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(user)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => confirmDelete(user)}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-brand-light">
                Showing {(page - 1) * PAGE_SIZE + 1} –{' '}
                {Math.min(page * PAGE_SIZE, total)} of {total}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Prev
                </Button>
                <div className="px-3 py-1 bg-gray-800 rounded">
                  Page {page} / {totalPages}
                </div>
                <Button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add User */}
      <AddUserDialog
        open={addOpen}
        setOpen={setAddOpen}
        loading={adding}
        onAdd={addUser}
      />

      {/* Edit User */}
      <EditUserDialog
        user={editingUser}
        open={editOpen}
        setOpen={setEditOpen}
        loading={saving}
        onSave={handleSave}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={!!deletingUser}
        itemName={deletingUser?.name}
        loading={deleting}
        onCancel={() => setDeletingUser(null)}
        onConfirm={handleDelete}
      />

      <DeleteConfirmDialog
        open={bulkDeleteOpen}
        title="Delete Selected Users"
        description={`Are you sure you want to delete ${selectedIds.length} selected users?`}
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  )
}
