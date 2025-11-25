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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { Trash, Edit } from 'lucide-react'
import { useDebounce } from '@/lib/hooks/use-debounce'
import { Car } from '@/types'

import AddCarDialog from '@/components/admin/cars/AddCarDialog'
import EditCarDialog from '@/components/admin/cars/EditCarDialog'
import DeleteConfirmDialog from '@/components/ui/confirm-delete-dialog'
import { toast } from 'sonner'

const PAGE_SIZE = 10

export default function CarsPage() {
  const [cars, setCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [typeFilter, setTypeFilter] = useState<'all' | string>('all')
  const [availability, setAvailability] = useState<
    'all' | 'available' | 'unavailable'
  >('all')

  const [sortBy, setSortBy] = useState<
    'name' | 'model' | 'year' | 'price_per_day' | 'type'
  >('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const toggleSelect = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )

  const toggleSelectAll = () => {
    if (cars.length === 0) return
    if (selectedIds.length === cars.length) setSelectedIds([])
    else setSelectedIds(cars.map((c) => c.id))
  }

  const [addOpen, setAddOpen] = useState(false)
  const [adding, setAdding] = useState(false)

  const [editingCar, setEditingCar] = useState<Car | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const [deletingCar, setDeletingCar] = useState<Car | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  // Fetch cars
  const fetchCars = useCallback(async () => {
    setLoading(true)
    try {
      const q = new URLSearchParams()
      q.set('page', String(page))
      q.set('limit', String(PAGE_SIZE))

      if (debouncedSearch) q.set('q', debouncedSearch)
      if (typeFilter !== 'all') q.set('type', typeFilter)
      if (availability !== 'all') q.set('availability', availability)

      q.set('sortBy', sortBy)
      q.set('sortDir', sortDir)

      const res = await fetch(`/api/admin/cars?${q.toString()}`)
      const data = await res.json()

      setCars(data.cars || [])
      setTotal(data.total ?? 0)
      setSelectedIds([])
    } catch (err) {
      console.error('Failed to load cars', err)
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, typeFilter, availability, sortBy, sortDir])

  useEffect(
    () => setPage(1),
    [debouncedSearch, typeFilter, availability, sortBy, sortDir]
  )

  useEffect(() => {
    fetchCars()
  }, [fetchCars])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  // Add Car
  const addCar = async (data: any) => {
    setAdding(true)
    try {
      const formData = new FormData()

      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'image_file') {
          formData.append(key, value as any)
        }
      })

      if (data.image_file) {
        formData.append('image', data.image_file)
      }

      const res = await fetch('/api/admin/cars/create', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) throw new Error('Failed to add')
      toast.success('Car added successfully')
      await fetchCars()
      setAddOpen(false)
    } catch (err) {
      toast.error('Failed to add car')
    } finally {
      setAdding(false)
    }
  }

  // Edit Car
  const openEdit = (car: Car) => {
    setEditingCar(car)
    setEditOpen(true)
  }

  const handleUpdate = async (data: any) => {
    if (!editingCar) return

    setSaving(true)
    try {
      const res = await fetch(`/api/admin/cars/${editingCar.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Save failed')

      const updated = await res.json()
      setCars((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
      toast.success('Car updated successfully')
      setEditOpen(false)
    } catch {
      toast.error('Failed to save car')
    } finally {
      setSaving(false)
    }
  }

  // Delete Car
  const confirmDelete = (car: Car) => setDeletingCar(car)

  const handleDelete = async () => {
    if (!deletingCar) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/cars/${deletingCar.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Delete failed')
      toast.success('Car deleted successfully')
      setDeletingCar(null)
      await fetchCars()
    } catch {
      toast.error('Failed to delete car')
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
      const res = await fetch('/api/admin/cars/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      })

      if (!res.ok) throw new Error('Bulk delete failed')
      toast.success('Car deleted successfully')
      await fetchCars()
      setSelectedIds([])
      setBulkDeleteOpen(false)
    } catch {
      toast.error('Failed to delete selected cars')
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
        <h1 className="text-3xl font-bold text-white">Cars</h1>

        <div className="flex items-center gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cars"
            className="w-72"
          />

          {/* Type Filter */}
          <Select onValueChange={(v) => setTypeFilter(v)} value={typeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="sedan">Sedan</SelectItem>
              <SelectItem value="suv">SUV</SelectItem>
              <SelectItem value="sports">Sports</SelectItem>
              <SelectItem value="luxury">Luxury</SelectItem>
              <SelectItem value="hatchback">Hatchback</SelectItem>
            </SelectContent>
          </Select>

          {/* Availability Filter */}
          <Select
            onValueChange={(v) =>
              setAvailability(v as 'all' | 'available' | 'unavailable')
            }
            value={availability}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="unavailable">Unavailable</SelectItem>
            </SelectContent>
          </Select>

          <Button className='py-6' onClick={() => setAddOpen(true)}>Add Car</Button>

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
        {/* Loading skeleton */}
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
                        selectedIds.length === cars.length && cars.length > 0
                      }
                      onChange={toggleSelectAll}
                    />
                  </TableHead>

                  <TableHead
                    onClick={() => toggleSort('name')}
                    className="cursor-pointer"
                  >
                    Name{' '}
                    {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </TableHead>

                  <TableHead
                    onClick={() => toggleSort('model')}
                    className="cursor-pointer"
                  >
                    Model
                  </TableHead>

                  <TableHead
                    onClick={() => toggleSort('year')}
                    className="cursor-pointer"
                  >
                    Year{' '}
                    {sortBy === 'year' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </TableHead>

                  <TableHead
                    onClick={() => toggleSort('price_per_day')}
                    className="cursor-pointer"
                  >
                    Price{' '}
                    {sortBy === 'price_per_day'
                      ? sortDir === 'asc'
                        ? '↑'
                        : '↓'
                      : ''}
                  </TableHead>

                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {cars.map((car) => (
                  <TableRow key={car.id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(car.id)}
                        onChange={() => toggleSelect(car.id)}
                      />
                    </TableCell>

                    <TableCell className="font-medium">{car.name}</TableCell>
                    <TableCell>{car.model}</TableCell>
                    <TableCell>{car.year}</TableCell>
                    <TableCell>₹{car.price_per_day}</TableCell>

                    <TableCell>
                      <span className="px-2 py-1 text-xs rounded bg-gray-700/30">
                        {car.type}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          car.is_available
                            ? 'bg-green-500/20 text-green-300'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {car.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(car)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => confirmDelete(car)}
                        >
                          <Trash className="h-4 w-4" />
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

      {/* Add Car */}
      <AddCarDialog
        open={addOpen}
        setOpen={setAddOpen}
        loading={adding}
        onAdd={addCar}
      />

      {/* Edit Car */}
      <EditCarDialog
        car={editingCar}
        open={editOpen}
        setOpen={setEditOpen}
        loading={saving}
        onSave={handleUpdate}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={!!deletingCar}
        itemName={deletingCar?.name}
        loading={deleting}
        onCancel={() => setDeletingCar(null)}
        onConfirm={handleDelete}
      />

      <DeleteConfirmDialog
        open={bulkDeleteOpen}
        title="Delete Selected Cars"
        description={`Are you sure you want to delete ${selectedIds.length} selected cars?`}
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  )
}
