'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/shared/Button'
import { Loader2, Plus, CheckCircle, Circle, Trash2, RefreshCw, X } from 'lucide-react'

interface ChecklistItem {
  id: string
  babyId: string
  text: string
  done: boolean
  daily: boolean
  createdAt: string
  updatedAt: string
}

const TEMP_BABY_ID = 'test-baby-id'

export default function ChecklistPage() {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    text: '',
    daily: false
  })
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')

  // Fetch checklist items
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['checklist', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/checklist?babyId=${TEMP_BABY_ID}`)
      if (!response.ok) throw new Error('Failed to fetch checklist items')
      return response.json()
    }
  })

  // Create checklist item
  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          babyId: TEMP_BABY_ID,
          ...data,
          done: false
        })
      })
      if (!response.ok) throw new Error('Failed to create checklist item')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] })
      setFormData({ text: '', daily: false })
      setShowForm(false)
      setError('')
    },
    onError: (err) => {
      setError(err.message)
    }
  })

  // Toggle done status
  const toggleMutation = useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) => {
      const response = await fetch(`/api/checklist/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done })
      })
      if (!response.ok) throw new Error('Failed to update item')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] })
    }
  })

  // Delete checklist item
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/checklist/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Failed to delete item')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] })
    }
  })

  // Reset daily tasks
  const resetDailyMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/checklist/reset-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ babyId: TEMP_BABY_ID })
      })
      if (!response.ok) throw new Error('Failed to reset daily tasks')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] })
    }
  })

  // Initialize defaults
  const initializeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          babyId: TEMP_BABY_ID,
          createDefaults: true
        })
      })
      if (!response.ok) throw new Error('Failed to initialize defaults')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklist'] })
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const dailyItems = items.filter((item: ChecklistItem) => item.daily)
  const regularItems = items.filter((item: ChecklistItem) => !item.daily)
  const dailyProgress = dailyItems.length > 0 
    ? Math.round((dailyItems.filter((item: ChecklistItem) => item.done).length / dailyItems.length) * 100)
    : 0
  const hasItems = items.length > 0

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
          <h1 className="text-3xl font-bold text-gray-900">Daily Checklist</h1>
          <p className="mt-2 text-gray-600">Track your daily baby care tasks and reminders</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary and Actions */}
          <div className="lg:col-span-1">
            {/* Daily Progress */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4">Daily Progress</h2>
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Completed</span>
                  <span>{dailyProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-green-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${dailyProgress}%` }}
                  />
                </div>
              </div>
              <div className="text-sm text-gray-600">
                {dailyItems.filter((item: ChecklistItem) => item.done).length} of {dailyItems.length} daily tasks completed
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
                    Add Default Tasks
                  </Button>
                )}
                {dailyItems.length > 0 && (
                  <Button
                    onClick={() => resetDailyMutation.mutate()}
                    disabled={resetDailyMutation.isPending}
                    variant="secondary"
                    className="w-full"
                  >
                    {resetDailyMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    Reset Daily Tasks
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
                  {showForm ? 'Cancel' : 'Add Task'}
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Add Task Form */}
            {showForm && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">Add New Task</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Task Description</label>
                    <input
                      type="text"
                      value={formData.text}
                      onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      placeholder="e.g., Give vitamin D drops"
                      required
                    />
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="daily"
                      checked={formData.daily}
                      onChange={(e) => setFormData({ ...formData, daily: e.target.checked })}
                      className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                    />
                    <label htmlFor="daily" className="ml-2 text-sm text-gray-700">
                      Mark as daily recurring task
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Plus className="h-4 w-4 mr-2" />
                      )}
                      Add Task
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Tasks Lists */}
            {hasItems ? (
              <div className="space-y-6">
                {/* Daily Tasks */}
                {dailyItems.length > 0 && (
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">Daily Tasks</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {dailyItems.map((item: ChecklistItem) => (
                        <div key={item.id} className="px-6 py-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() => toggleMutation.mutate({ id: item.id, done: !item.done })}
                                className="flex-shrink-0"
                              >
                                {item.done ? (
                                  <CheckCircle className="h-6 w-6 text-green-500" />
                                ) : (
                                  <Circle className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                                )}
                              </button>
                              <span className={item.done ? 'line-through text-gray-400' : 'text-gray-900'}>
                                {item.text}
                              </span>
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
                )}

                {/* Regular Tasks */}
                {regularItems.length > 0 && (
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">One-time Tasks</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {regularItems.map((item: ChecklistItem) => (
                        <div key={item.id} className="px-6 py-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() => toggleMutation.mutate({ id: item.id, done: !item.done })}
                                className="flex-shrink-0"
                              >
                                {item.done ? (
                                  <CheckCircle className="h-6 w-6 text-green-500" />
                                ) : (
                                  <Circle className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                                )}
                              </button>
                              <span className={item.done ? 'line-through text-gray-400' : 'text-gray-900'}>
                                {item.text}
                              </span>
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
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks yet</h3>
                <p className="text-gray-600 mb-4">Start by adding your first task or use default daily tasks</p>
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
                    Add Default Tasks
                  </Button>
                  <Button
                    onClick={() => setShowForm(true)}
                    variant="secondary"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Custom Task
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}