'use client'

import React, { useState } from 'react'
import { Button } from '@/components/shared/Button'
import { useMutation, useQueryClient } from '@tanstack/react-query'

interface FeedFormProps {
  babyId: string
  onSuccess?: () => void
}

export default function FeedForm({ babyId, onSuccess }: FeedFormProps) {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    timestamp: new Date().toISOString().slice(0, 16),
    amountMl: 0,
    feedType: 'Breastmilk',
    method: 'Bottle',
    handExpression: false,
    notes: '',
  })
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch('/api/feeds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          babyId,
          ...data,
          amountMl: Number(data.amountMl),
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add feed')
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeds', babyId] })
      setFormData({
        timestamp: new Date().toISOString().slice(0, 16),
        amountMl: 0,
        feedType: 'Breastmilk',
        method: 'Bottle',
        handExpression: false,
        notes: '',
      })
      setError('')
      onSuccess?.()
    },
    onError: (error: Error) => {
      setError(error.message)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.amountMl <= 0) {
      setError('Amount must be greater than 0')
      return
    }
    
    mutation.mutate(formData)
  }

  const handleQuickAdd = (amount: number) => {
    setFormData(prev => ({
      ...prev,
      amountMl: prev.amountMl + amount,
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="datetime" className="block text-sm font-medium text-gray-700">
            Date/Time
          </label>
          <input
            type="datetime-local"
            id="datetime"
            value={formData.timestamp}
            onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
            Amount (mL)
          </label>
          <input
            type="number"
            id="amount"
            value={formData.amountMl}
            onChange={(e) => setFormData({ ...formData, amountMl: Number(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
            min="0"
            max="500"
            required
          />
        </div>

        <div>
          <label htmlFor="feedType" className="block text-sm font-medium text-gray-700">
            Feed Type
          </label>
          <select
            id="feedType"
            value={formData.feedType}
            onChange={(e) => setFormData({ ...formData, feedType: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
          >
            <option value="Breastmilk">Breastmilk</option>
            <option value="Formula">Formula</option>
            <option value="Mixed">Mixed</option>
          </select>
        </div>

        <div>
          <label htmlFor="method" className="block text-sm font-medium text-gray-700">
            Method
          </label>
          <select
            id="method"
            value={formData.method}
            onChange={(e) => setFormData({ ...formData, method: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
          >
            <option value="Bottle">Bottle</option>
            <option value="Direct breast">Direct breast</option>
            <option value="Syringe">Syringe</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.handExpression}
            onChange={(e) => setFormData({ ...formData, handExpression: e.target.checked })}
            className="rounded border-gray-300 text-black focus:ring-black"
          />
          <span className="ml-2 text-sm text-gray-700">Hand Expression</span>
        </label>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Notes
        </label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
          rows={3}
        />
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleQuickAdd(30)}
        >
          +30 mL
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleQuickAdd(60)}
        >
          +60 mL
        </Button>
      </div>

      {error && (
        <div className="text-red-600 text-sm">
          Error adding feed: {error}
        </div>
      )}

      <Button type="submit" loading={mutation.isPending}>
        Add Feed
      </Button>
    </form>
  )
}