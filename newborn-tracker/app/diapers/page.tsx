'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Droplet,
  Clock,
  Calendar,
  TrendingUp,
  AlertCircle,
  Plus,
  X,
  Filter,
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const TEMP_BABY_ID = 'test-baby-id'

interface Diaper {
  id: string
  babyId: string
  type: 'pee' | 'poop' | 'both'
  timestamp: string
  notes?: string
  rash?: boolean
  mucusBlood?: boolean
}

export default function DiapersPage() {
  const queryClient = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [filterDate, setFilterDate] = useState('')
  const [formData, setFormData] = useState({
    type: 'pee' as 'pee' | 'poop' | 'both',
    rash: false,
    mucusBlood: false,
    notes: '',
    timestamp: new Date().toISOString().slice(0, 16)
  })

  const { data: diapers = [], isLoading } = useQuery({
    queryKey: ['diapers', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/diapers?babyId=${TEMP_BABY_ID}`)
      if (!response.ok) throw new Error('Failed to fetch diapers')
      return response.json()
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/diapers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          babyId: TEMP_BABY_ID,
          timestamp: new Date(data.timestamp).toISOString()
        }),
      })
      if (!response.ok) throw new Error('Failed to create diaper log')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diapers', TEMP_BABY_ID] })
      setShowAddForm(false)
      setFormData({
        type: 'pee',
        rash: false,
        mucusBlood: false,
        notes: '',
        timestamp: new Date().toISOString().slice(0, 16)
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (diaperId: string) => {
      const response = await fetch(`/api/diapers/${diaperId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete diaper')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diapers', TEMP_BABY_ID] })
    },
  })

  // Quick log function
  const handleQuickLog = async (type: 'pee' | 'poop' | 'both') => {
    const response = await fetch('/api/diapers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        babyId: TEMP_BABY_ID,
        type,
        quickLog: true,
        timestamp: new Date().toISOString()
      }),
    })
    if (response.ok) {
      queryClient.invalidateQueries({ queryKey: ['diapers', TEMP_BABY_ID] })
    }
  }

  // Calculate statistics
  const today = new Date().toDateString()
  const todaysDiapers = diapers.filter((diaper: Diaper) => 
    new Date(diaper.timestamp).toDateString() === today
  )
  
  const wetCount = todaysDiapers.filter((d: Diaper) => d.type === 'pee' || d.type === 'both').length
  const dirtyCount = todaysDiapers.filter((d: Diaper) => d.type === 'poop' || d.type === 'both').length
  const rashCount = todaysDiapers.filter((d: Diaper) => d.rash).length
  
  // Get last diaper change time
  const lastChange = diapers.length > 0 ? diapers[0] : null
  const timeSinceLastChange = lastChange 
    ? Math.floor((Date.now() - new Date(lastChange.timestamp).getTime()) / 1000 / 60)
    : null

  const stats = [
    {
      label: "Today's Changes",
      value: todaysDiapers.length,
      subvalue: `${wetCount} wet, ${dirtyCount} dirty`,
      icon: Droplet,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      label: 'Last Change',
      value: timeSinceLastChange ? `${timeSinceLastChange} min ago` : 'No changes',
      subvalue: lastChange ? lastChange.type : 'Start tracking',
      icon: Clock,
      color: 'from-purple-500 to-pink-500'
    },
    {
      label: 'Health Alert',
      value: rashCount > 0 ? `${rashCount} rash` : 'All clear',
      subvalue: rashCount > 0 ? 'Monitor closely' : 'Healthy skin',
      icon: rashCount > 0 ? AlertCircle : CheckCircle,
      color: rashCount > 0 ? 'from-red-500 to-orange-500' : 'from-green-500 to-emerald-500'
    },
    {
      label: 'Daily Average',
      value: `${Math.round(todaysDiapers.length / (new Date().getHours() || 1))} per hour`,
      subvalue: 'Change rate',
      icon: Activity,
      color: 'from-indigo-500 to-purple-500'
    }
  ]

  // Group diapers by date
  const groupByDate = (diapers: Diaper[]) => {
    return diapers.reduce((groups: any, diaper) => {
      const date = new Date(diaper.timestamp).toLocaleDateString()
      if (!groups[date]) groups[date] = []
      groups[date].push(diaper)
      return groups
    }, {})
  }

  const filteredDiapers = filterDate 
    ? diapers.filter((diaper: Diaper) => {
        // The input date comes as YYYY-MM-DD which JavaScript interprets as UTC midnight
        // We need to interpret it as local date instead
        const [year, month, day] = filterDate.split('-').map(Number)
        const filterStart = new Date(year, month - 1, day, 0, 0, 0, 0)
        const filterEnd = new Date(year, month - 1, day, 23, 59, 59, 999)
        
        // Parse the diaper timestamp
        const diaperTime = new Date(diaper.timestamp)
        
        // Check if diaper timestamp falls within the filter date range
        return diaperTime >= filterStart && diaperTime <= filterEnd
      })
    : diapers

  const groupedDiapers = groupByDate(filteredDiapers)

  const getDiaperIcon = (type: string) => {
    switch(type) {
      case 'pee': return '💧'
      case 'poop': return '💩'
      case 'both': return '💧💩'
      default: return '👶'
    }
  }

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Diaper Tracking
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Monitor diaper changes and baby's health
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Change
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
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{stat.subvalue}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Log</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleQuickLog('pee')}
            className="px-6 py-3 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          >
            <span className="text-2xl mr-2">💧</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">Wet</span>
          </button>
          <button
            onClick={() => handleQuickLog('poop')}
            className="px-6 py-3 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition-all duration-200 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
          >
            <span className="text-2xl mr-2">💩</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">Dirty</span>
          </button>
          <button
            onClick={() => handleQuickLog('both')}
            className="px-6 py-3 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition-all duration-200 hover:bg-purple-50 dark:hover:bg-purple-900/20"
          >
            <span className="text-2xl mr-2">💧💩</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">Both</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
          />
          {filterDate && (
            <button
              onClick={() => setFilterDate('')}
              className="text-sm text-green-600 dark:text-green-400 hover:text-green-700"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Diaper History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Change History</h2>
        </div>
        
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading diaper changes...</p>
          </div>
        ) : Object.keys(groupedDiapers).length === 0 ? (
          <div className="p-12 text-center">
            <Droplet className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No diaper changes recorded yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Click "Add Change" or use quick log buttons
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(groupedDiapers).map(([date, dateDiapers]: [string, any[]]) => (
              <div key={date} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    {date}
                  </h3>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {dateDiapers.length} changes
                  </div>
                </div>
                <div className="space-y-3">
                  {dateDiapers.map((diaper: Diaper) => (
                    <motion.div
                      key={diaper.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-2xl">
                          {getDiaperIcon(diaper.type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-gray-900 dark:text-white capitalize">
                              {diaper.type} diaper
                            </span>
                            {diaper.rash && (
                              <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">
                                Rash detected
                              </span>
                            )}
                            {diaper.mucusBlood && (
                              <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">
                                Blood present
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(diaper.timestamp).toLocaleTimeString('en-US', { 
                                hour: 'numeric', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                            </span>
                            {diaper.notes && (
                              <span className="text-sm text-gray-600 dark:text-gray-400 italic">
                                "{diaper.notes}"
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Delete this diaper log?')) {
                            deleteMutation.mutate(diaper.id)
                          }
                        }}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Diaper Modal */}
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
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Log Diaper Change</h2>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault()
                  createMutation.mutate(formData)
                }} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Diaper Type
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: 'pee', label: 'Wet', emoji: '💧' },
                        { value: 'poop', label: 'Dirty', emoji: '💩' },
                        { value: 'both', label: 'Both', emoji: '💧💩' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, type: option.value as any })}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            formData.type === option.value
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                          }`}
                        >
                          <div className="text-2xl mb-1">{option.emoji}</div>
                          <div className="text-sm font-medium">{option.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.timestamp}
                      onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.rash}
                        onChange={(e) => setFormData({ ...formData, rash: e.target.checked })}
                        className="w-4 h-4 text-red-500 border-gray-300 rounded focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Diaper rash present
                      </span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.mucusBlood}
                        onChange={(e) => setFormData({ ...formData, mucusBlood: e.target.checked })}
                        className="w-4 h-4 text-red-500 border-gray-300 rounded focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Blood detected
                      </span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Notes (optional)
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      rows={3}
                      placeholder="Any additional observations..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-lg shadow hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {createMutation.isPending ? 'Saving...' : 'Save Change'}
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