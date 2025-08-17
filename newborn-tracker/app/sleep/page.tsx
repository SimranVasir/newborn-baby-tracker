'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Moon,
  Sun,
  Clock,
  Calendar,
  TrendingUp,
  Play,
  Square,
  Plus,
  X,
  Filter,
  Bed,
  Baby,
  Home,
  Car,
  ShoppingCart,
  BarChart3
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const TEMP_BABY_ID = 'test-baby-id'

interface SleepSession {
  id: string
  babyId: string
  startTime: string
  endTime?: string
  duration?: number
  quality?: 'good' | 'fair' | 'poor'
  location?: 'crib' | 'bassinet' | 'arms' | 'stroller' | 'car_seat' | 'other'
  notes?: string
  isActive?: boolean
}

export default function SleepPage() {
  const queryClient = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [filterDate, setFilterDate] = useState('')
  const [activeSleepId, setActiveSleepId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    startTime: new Date().toISOString().slice(0, 16),
    endTime: '',
    quality: 'good' as 'good' | 'fair' | 'poor',
    location: 'crib' as any,
    notes: ''
  })

  const { data: sleepSessions = [], isLoading } = useQuery({
    queryKey: ['sleep', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/sleep?babyId=${TEMP_BABY_ID}`)
      if (!response.ok) throw new Error('Failed to fetch sleep sessions')
      return response.json()
    },
    refetchInterval: 10000 // Refetch every 10 seconds to update active sessions
  })

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/sleep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          babyId: TEMP_BABY_ID
        }),
      })
      if (!response.ok) throw new Error('Failed to create sleep session')
      return response.json()
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['sleep', TEMP_BABY_ID] })
      if (!data.endTime) {
        setActiveSleepId(data.id)
      }
      setShowAddForm(false)
      setFormData({
        startTime: new Date().toISOString().slice(0, 16),
        endTime: '',
        quality: 'good',
        location: 'crib',
        notes: ''
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await fetch(`/api/sleep/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to update sleep session')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep', TEMP_BABY_ID] })
      setActiveSleepId(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await fetch(`/api/sleep/${sessionId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete sleep session')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep', TEMP_BABY_ID] })
    },
  })

  // Find active sleep session
  const activeSession = sleepSessions.find((s: SleepSession) => s.isActive)

  // Start sleep tracking
  const startSleep = () => {
    createMutation.mutate({
      startTime: new Date().toISOString(),
      location: 'crib'
    })
  }

  // End sleep tracking
  const endSleep = (sessionId: string) => {
    updateMutation.mutate({
      id: sessionId,
      endTime: new Date().toISOString()
    })
  }

  // Calculate statistics
  const today = new Date().toDateString()
  const todaysSessions = sleepSessions.filter((session: SleepSession) => 
    new Date(session.startTime).toDateString() === today
  )
  
  const totalSleepToday = todaysSessions.reduce((total: number, session: SleepSession) => {
    return total + (session.duration || 0)
  }, 0)

  const avgSleepDuration = todaysSessions.length > 0
    ? Math.round(totalSleepToday / todaysSessions.length)
    : 0

  // Get location icon
  const getLocationIcon = (location?: string) => {
    switch(location) {
      case 'crib': return <Bed className="h-4 w-4" />
      case 'bassinet': return <Baby className="h-4 w-4" />
      case 'arms': return <Home className="h-4 w-4" />
      case 'stroller': return <ShoppingCart className="h-4 w-4" />
      case 'car_seat': return <Car className="h-4 w-4" />
      default: return <Moon className="h-4 w-4" />
    }
  }

  const getQualityColor = (quality?: string) => {
    switch(quality) {
      case 'good': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400'
      case 'fair': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'poor': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400'
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400'
    }
  }

  const formatDuration = (minutes?: number) => {
    if (!minutes) return '0m'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const stats = [
    {
      label: "Today's Sleep",
      value: formatDuration(totalSleepToday),
      subvalue: `${todaysSessions.length} naps`,
      icon: Moon,
      color: 'from-indigo-500 to-purple-500'
    },
    {
      label: 'Average Nap',
      value: formatDuration(avgSleepDuration),
      subvalue: 'per session',
      icon: Clock,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      label: 'Current Status',
      value: activeSession ? 'Sleeping' : 'Awake',
      subvalue: activeSession 
        ? `Started ${new Date(activeSession.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
        : 'Ready for nap',
      icon: activeSession ? Moon : Sun,
      color: activeSession ? 'from-purple-500 to-pink-500' : 'from-yellow-500 to-orange-500'
    },
    {
      label: 'Sleep Quality',
      value: todaysSessions.filter((s: SleepSession) => s.quality === 'good').length > 0 ? 'Good' : 'Monitor',
      subvalue: 'Overall trend',
      icon: BarChart3,
      color: 'from-green-500 to-emerald-500'
    }
  ]

  // Group sessions by date
  const groupByDate = (sessions: SleepSession[]) => {
    return sessions.reduce((groups: any, session) => {
      const date = new Date(session.startTime).toLocaleDateString()
      if (!groups[date]) groups[date] = []
      groups[date].push(session)
      return groups
    }, {})
  }

  const filteredSessions = filterDate 
    ? sleepSessions.filter((session: SleepSession) => {
        // The input date comes as YYYY-MM-DD which JavaScript interprets as UTC midnight
        // We need to interpret it as local date instead
        const [year, month, day] = filterDate.split('-').map(Number)
        const filterStart = new Date(year, month - 1, day, 0, 0, 0, 0)
        const filterEnd = new Date(year, month - 1, day, 23, 59, 59, 999)
        
        // Parse the session start time
        const sessionTime = new Date(session.startTime)
        
        // Check if session start time falls within the filter date range
        return sessionTime >= filterStart && sessionTime <= filterEnd
      })
    : sleepSessions

  const groupedSessions = groupByDate(filteredSessions)

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Sleep Tracking
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Monitor sleep patterns and quality
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-3">
            {activeSession ? (
              <button
                onClick={() => endSleep(activeSession.id)}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Square className="h-5 w-5 mr-2" />
                End Sleep
              </button>
            ) : (
              <button
                onClick={startSleep}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Play className="h-5 w-5 mr-2" />
                Start Sleep
              </button>
            )}
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl shadow hover:shadow-lg transition-all duration-200"
            >
              <Plus className="h-5 w-5 mr-2" />
              Manual Entry
            </button>
          </div>
        </div>
      </div>

      {/* Active Sleep Banner */}
      {activeSession && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="animate-pulse">
                <Moon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">Baby is sleeping</p>
                <p className="text-sm text-white/80">
                  Started at {new Date(activeSession.startTime).toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit',
                    hour12: true 
                  })}
                </p>
              </div>
            </div>
            <button
              onClick={() => endSleep(activeSession.id)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Wake Up
            </button>
          </div>
        </motion.div>
      )}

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
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Sleep History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Sleep History</h2>
        </div>
        
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading sleep sessions...</p>
          </div>
        ) : Object.keys(groupedSessions).length === 0 ? (
          <div className="p-12 text-center">
            <Moon className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No sleep sessions recorded yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Click "Start Sleep" when baby falls asleep
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(groupedSessions).map(([date, dateSessions]: [string, any[]]) => (
              <div key={date} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    {date}
                  </h3>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {dateSessions.length} sessions • {formatDuration(
                      dateSessions.reduce((t: number, s: SleepSession) => t + (s.duration || 0), 0)
                    )} total
                  </div>
                </div>
                <div className="space-y-3">
                  {dateSessions.map((session: SleepSession) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow">
                          {session.isActive ? (
                            <div className="animate-pulse">
                              <Moon className="h-5 w-5 text-indigo-500" />
                            </div>
                          ) : (
                            <Moon className="h-5 w-5 text-indigo-500" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {session.isActive ? 'Sleeping...' : formatDuration(session.duration)}
                            </span>
                            {session.location && (
                              <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                                {getLocationIcon(session.location)}
                                <span className="capitalize">{session.location.replace('_', ' ')}</span>
                              </span>
                            )}
                            {session.quality && (
                              <span className={`text-xs px-2 py-1 rounded capitalize ${getQualityColor(session.quality)}`}>
                                {session.quality}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(session.startTime).toLocaleTimeString('en-US', { 
                                hour: 'numeric', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                              {session.endTime && (
                                <> - {new Date(session.endTime).toLocaleTimeString('en-US', { 
                                  hour: 'numeric', 
                                  minute: '2-digit',
                                  hour12: true 
                                })}</>
                              )}
                            </span>
                            {session.notes && (
                              <span className="text-sm text-gray-600 dark:text-gray-400 italic">
                                "{session.notes}"
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {!session.isActive && (
                        <button
                          onClick={() => {
                            if (confirm('Delete this sleep session?')) {
                              deleteMutation.mutate(session.id)
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Sleep Modal */}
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
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Log Sleep Session</h2>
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
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Start Time
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      End Time (optional - leave empty for ongoing)
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location
                    </label>
                    <select
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value as any })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="crib">Crib</option>
                      <option value="bassinet">Bassinet</option>
                      <option value="arms">In Arms</option>
                      <option value="stroller">Stroller</option>
                      <option value="car_seat">Car Seat</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Sleep Quality
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: 'good', label: 'Good', emoji: '😴' },
                        { value: 'fair', label: 'Fair', emoji: '😐' },
                        { value: 'poor', label: 'Poor', emoji: '😫' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, quality: option.value as any })}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            formData.quality === option.value
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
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
                      Notes (optional)
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      rows={3}
                      placeholder="Any observations about sleep quality..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-lg shadow hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {createMutation.isPending ? 'Saving...' : 'Save Session'}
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