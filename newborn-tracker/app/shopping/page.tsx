'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/shared/Button'
import { Loader2, Plus, ShoppingCart, Trash2, Check, X } from 'lucide-react'

interface ShoppingItem {
  id: string
  babyId: string
  name: string
  quantity: number
  category?: string
  estimate?: number
  purchased: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

const TEMP_BABY_ID = 'test-baby-id'

const categories = [
  'Diapering',
  'Feeding',
  'Clothing',
  'Health & Safety',
  'Nursery',
  'Travel',
  'Bath & Care',
  'Other'
]

export default function ShoppingPage() {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    name: '',
    quantity: 1,
    category: 'Diapering',
    estimate: 0,
    notes: ''
  })
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  // Fetch shopping items
  const { data: shoppingData, isLoading } = useQuery({
    queryKey: ['shopping', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/shopping?babyId=${TEMP_BABY_ID}&groupByCategory=true`)
      if (!response.ok) throw new Error('Failed to fetch shopping items')
      return response.json()
    }
  })

  // Create shopping item
  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch('/api/shopping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          babyId: TEMP_BABY_ID,
          ...data
        })
      })
      if (!response.ok) throw new Error('Failed to create shopping item')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shopping'] })
      setFormData({ name: '', quantity: 1, category: 'Diapering', estimate: 0, notes: '' })
      setShowForm(false)
      setError('')
    },
    onError: (err) => {
      setError(err.message)
    }
  })

  // Toggle purchased status
  const toggleMutation = useMutation({
    mutationFn: async ({ id, purchased }: { id: string; purchased: boolean }) => {
      const response = await fetch(`/api/shopping/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purchased })
      })
      if (!response.ok) throw new Error('Failed to update item')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shopping'] })
    }
  })

  // Delete shopping item
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/shopping/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Failed to delete item')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shopping'] })
    }
  })

  // Initialize defaults
  const initializeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/shopping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          babyId: TEMP_BABY_ID,
          initializeDefaults: true
        })
      })
      if (!response.ok) throw new Error('Failed to initialize defaults')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shopping'] })
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Submitting formData:', formData)
    createMutation.mutate(formData)
  }

  const totals = shoppingData?.totals || { total: 0, purchased: 0, remaining: 0 }
  const categories_data = shoppingData?.categories || {}
  const hasItems = Object.keys(categories_data).length > 0

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shopping List</h1>
          <p className="mt-2 text-gray-600">Track items to buy for your baby</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary Cards */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4">Budget Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Estimate:</span>
                  <span className="font-semibold">${totals.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Purchased:</span>
                  <span className="font-semibold text-green-600">${totals.purchased.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Remaining:</span>
                    <span className="font-bold text-lg">${totals.remaining.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                {!hasItems && (
                  <Button
                    onClick={() => initializeMutation.mutate()}
                    disabled={initializeMutation.isPending}
                    className="w-full"
                  >
                    {initializeMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Add Starter Items
                  </Button>
                )}
                <Button
                  onClick={() => setShowForm(!showForm)}
                  variant={showForm ? 'secondary' : 'primary'}
                  className="w-full"
                >
                  {showForm ? (
                    <X className="h-4 w-4 mr-2" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  {showForm ? 'Cancel' : 'Add Item'}
                </Button>
              </div>
            </div>
          </div>

          {/* Add Item Form */}
          {showForm && (
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-4">Add New Item</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Item Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Category</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Estimate ($)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.estimate}
                        onChange={(e) => setFormData({ ...formData, estimate: parseFloat(e.target.value) || 0 })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={2}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <ShoppingCart className="h-4 w-4 mr-2" />
                      )}
                      Add to List
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Shopping Items by Category */}
          {!showForm && (
            <div className="lg:col-span-2">
              {hasItems ? (
                <div className="space-y-6">
                  {Object.entries(categories_data).map(([category, items]: [string, any]) => (
                    <div key={category} className="bg-white rounded-lg shadow">
                      <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">{category}</h3>
                      </div>
                      <div className="divide-y divide-gray-200">
                        {items.map((item: ShoppingItem) => (
                          <div key={item.id} className="px-6 py-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <button
                                  onClick={() => toggleMutation.mutate({ id: item.id, purchased: !item.purchased })}
                                  className={`flex-shrink-0 h-5 w-5 rounded border-2 ${
                                    item.purchased
                                      ? 'bg-green-500 border-green-500'
                                      : 'border-gray-300 hover:border-gray-400'
                                  } transition-colors`}
                                >
                                  {item.purchased && (
                                    <Check className="h-3 w-3 text-white m-auto" />
                                  )}
                                </button>
                                <div className={item.purchased ? 'line-through text-gray-400' : ''}>
                                  <p className="font-medium">{item.name}</p>
                                  <p className="text-sm text-gray-600">
                                    Qty: {item.quantity} • ${item.estimate?.toFixed(2) || '0.00'}
                                    {item.notes && ` • ${item.notes}`}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={() => deleteMutation.mutate(item.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow p-12 text-center">
                  <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No items yet</h3>
                  <p className="text-gray-600 mb-4">Add your first shopping item or use starter items</p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      onClick={() => initializeMutation.mutate()}
                      disabled={initializeMutation.isPending}
                    >
                      {initializeMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Plus className="h-4 w-4 mr-2" />
                      )}
                      Add Starter Items
                    </Button>
                    <Button
                      onClick={() => setShowForm(true)}
                      variant="secondary"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Custom Item
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}