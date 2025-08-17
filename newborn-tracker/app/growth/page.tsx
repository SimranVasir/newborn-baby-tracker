'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  TrendingUp,
  Ruler,
  Weight,
  Brain,
  Calendar,
  Plus,
  X,
  Filter,
  BarChart3,
  Activity
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const TEMP_BABY_ID = 'test-baby-id'

interface GrowthRecord {
  id: string
  babyId: string
  date: string
  weight?: number
  height?: number
  headCircumference?: number
  notes?: string
}

export default function GrowthPage() {
  const queryClient = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '',
    headCircumference: '',
    notes: ''
  })

  const { data: growthRecords = [], isLoading } = useQuery({
    queryKey: ['growth', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/growth?babyId=${TEMP_BABY_ID}`)
      if (!response.ok) throw new Error('Failed to fetch growth records')
      return response.json()
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/growth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          babyId: TEMP_BABY_ID,
          weight: data.weight ? parseFloat(data.weight) : undefined,
          height: data.height ? parseFloat(data.height) : undefined,
          headCircumference: data.headCircumference ? parseFloat(data.headCircumference) : undefined
        }),
      })
      if (!response.ok) throw new Error('Failed to create growth record')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['growth', TEMP_BABY_ID] })
      setShowAddForm(false)
      setFormData({
        date: new Date().toISOString().split('T')[0],
        weight: '',
        height: '',
        headCircumference: '',
        notes: ''
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (recordId: string) => {
      const response = await fetch(`/api/growth/${recordId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete growth record')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['growth', TEMP_BABY_ID] })
    },
  })

  // Calculate statistics
  const latestRecord = growthRecords[0]
  const previousRecord = growthRecords[1]
  
  const weightChange = latestRecord && previousRecord && latestRecord.weight && previousRecord.weight
    ? (latestRecord.weight - previousRecord.weight).toFixed(2)
    : null

  const heightChange = latestRecord && previousRecord && latestRecord.height && previousRecord.height
    ? (latestRecord.height - previousRecord.height).toFixed(1)
    : null

  // Convert kg to lbs and cm to inches for display
  const kgToLbs = (kg: number) => (kg * 2.20462).toFixed(1)
  const cmToInches = (cm: number) => (cm * 0.393701).toFixed(1)

  const stats = [
    {
      label: 'Current Weight',
      value: latestRecord?.weight ? `${latestRecord.weight} kg` : 'No data',
      subvalue: latestRecord?.weight ? `${kgToLbs(latestRecord.weight)} lbs` : 'Add measurement',
      icon: Weight,
      color: 'from-blue-500 to-cyan-500',
      change: weightChange ? `${weightChange > '0' ? '+' : ''}${weightChange} kg` : null
    },
    {
      label: 'Current Height',
      value: latestRecord?.height ? `${latestRecord.height} cm` : 'No data',
      subvalue: latestRecord?.height ? `${cmToInches(latestRecord.height)} inches` : 'Add measurement',
      icon: Ruler,
      color: 'from-green-500 to-emerald-500',
      change: heightChange ? `${heightChange > '0' ? '+' : ''}${heightChange} cm` : null
    },
    {
      label: 'Head Circumference',
      value: latestRecord?.headCircumference ? `${latestRecord.headCircumference} cm` : 'No data',
      subvalue: latestRecord?.headCircumference ? `${cmToInches(latestRecord.headCircumference)} inches` : 'Add measurement',
      icon: Brain,
      color: 'from-purple-500 to-pink-500',
      change: null
    },
    {
      label: 'Last Measured',
      value: latestRecord ? new Date(latestRecord.date).toLocaleDateString() : 'Never',
      subvalue: growthRecords.length > 0 ? `${growthRecords.length} records` : 'Start tracking',
      icon: Calendar,
      color: 'from-orange-500 to-red-500',
      change: null
    }
  ]

  // Growth chart data
  const chartData = growthRecords.slice(0, 10).reverse()

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Growth Tracking
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Monitor your baby's growth and development
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Measurement
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              {stat.change && (
                <span className="text-xs font-medium text-green-600 dark:text-green-400">
                  {stat.change}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{stat.subvalue}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Growth Chart */}
      {chartData.length > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Growth Trend
          </h2>
          <div className="space-y-4">
            {/* Weight Chart */}
            {chartData.some(r => r.weight) && (
              <div>
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Weight (kg)</h3>
                <div className="flex items-end gap-2 h-32">
                  {chartData.map((record: GrowthRecord) => (
                    <div key={record.id} className="flex-1 flex flex-col items-center">
                      {record.weight && (
                        <div 
                          className="w-full bg-gradient-to-t from-blue-500 to-cyan-500 rounded-t-lg transition-all hover:opacity-80"
                          style={{ height: `${(record.weight / Math.max(...chartData.map((r: any) => r.weight || 0))) * 100}%` }}
                        />
                      )}
                      <span className="text-xs text-gray-500 mt-1">
                        {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Height Chart */}
            {chartData.some(r => r.height) && (
              <div>
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Height (cm)</h3>
                <div className="flex items-end gap-2 h-32">
                  {chartData.map((record: GrowthRecord) => (
                    <div key={record.id} className="flex-1 flex flex-col items-center">
                      {record.height && (
                        <div 
                          className="w-full bg-gradient-to-t from-green-500 to-emerald-500 rounded-t-lg transition-all hover:opacity-80"
                          style={{ height: `${(record.height / Math.max(...chartData.map((r: any) => r.height || 0))) * 100}%` }}
                        />
                      )}
                      <span className="text-xs text-gray-500 mt-1">
                        {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Growth History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Measurement History</h2>
        </div>
        
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading growth records...</p>
          </div>
        ) : growthRecords.length === 0 ? (
          <div className="p-12 text-center">
            <TrendingUp className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No growth records yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Click "Add Measurement" to start tracking
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {growthRecords.map((record: GrowthRecord) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Calendar className="h-5 w-5 text-gray-500" />
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {new Date(record.date).toLocaleDateString('en-US', { 
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {record.weight && (
                        <div className="flex items-center gap-2">
                          <Weight className="h-4 w-4 text-blue-500" />
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {record.weight} kg
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                              ({kgToLbs(record.weight)} lbs)
                            </span>
                          </div>
                        </div>
                      )}
                      {record.height && (
                        <div className="flex items-center gap-2">
                          <Ruler className="h-4 w-4 text-green-500" />
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {record.height} cm
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                              ({cmToInches(record.height)} in)
                            </span>
                          </div>
                        </div>
                      )}
                      {record.headCircumference && (
                        <div className="flex items-center gap-2">
                          <Brain className="h-4 w-4 text-purple-500" />
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {record.headCircumference} cm
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                              ({cmToInches(record.headCircumference)} in)
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    {record.notes && (
                      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 italic">
                        "{record.notes}"
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Delete this growth record?')) {
                        deleteMutation.mutate(record.id)
                      }
                    }}
                    className="ml-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Measurement Modal */}
      <AnimatePresence>
        {showAddForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40"
              onClick={() => setShowAddForm(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[500px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 max-h-[80vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add Growth Measurement</h2>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault()
                  if (!formData.weight && !formData.height && !formData.headCircumference) {
                    alert('Please enter at least one measurement')
                    return
                  }
                  createMutation.mutate(formData)
                }} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., 4.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., 55.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Head Circumference (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.headCircumference}
                      onChange={(e) => setFormData({ ...formData, headCircumference: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., 35.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Notes (optional)
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      rows={3}
                      placeholder="Doctor visit notes, milestones, etc..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-lg shadow hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {createMutation.isPending ? 'Saving...' : 'Save Measurement'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}