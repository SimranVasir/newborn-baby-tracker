'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Baby, 
  Clock, 
  Calendar,
  TrendingUp,
  Droplet,
  Plus,
  X,
  ChevronDown,
  Filter,
  Download,
  BarChart3
} from 'lucide-react'
import { formatDate, formatTime, groupByDate } from '@/lib/utils'
import { useActiveBaby } from '@/lib/hooks/useActiveBaby'
// import { motion, AnimatePresence } from 'framer-motion'

export default function FeedsPage() {
  const queryClient = useQueryClient()
  const { babyId, baby, isLoading: babyLoading } = useActiveBaby()
  const [showAddForm, setShowAddForm] = useState(false)
  const [filterDate, setFilterDate] = useState('')
  const [formData, setFormData] = useState({
    feedType: 'Breastmilk',
    method: 'Direct breast',
    amountMl: 0,
    handExpression: false,
    notes: '',
    timestamp: new Date().toISOString().slice(0, 16)
  })

  const { data: feeds = [], isLoading: feedsLoading } = useQuery({
    queryKey: ['feeds', babyId],
    queryFn: async () => {
      if (!babyId) return []
      const response = await fetch(`/api/feeds?babyId=${babyId}`)
      if (!response.ok) throw new Error('Failed to fetch feeds')
      return response.json()
    },
    enabled: !!babyId,
  })

  const isLoading = babyLoading || feedsLoading

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/feeds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          babyId: babyId!,
          timestamp: new Date(data.timestamp).toISOString()
        }),
      })
      if (!response.ok) throw new Error('Failed to create feed')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeds', babyId] })
      setShowAddForm(false)
      setFormData({
        feedType: 'Breastmilk',
        method: 'Direct breast',
        amountMl: 0,
        handExpression: false,
        notes: '',
        timestamp: new Date().toISOString().slice(0, 16)
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (feedId: string) => {
      const response = await fetch(`/api/feeds/${feedId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete feed')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeds', babyId] })
    },
  })

  // Calculate statistics
  const today = new Date().toDateString()
  const todaysFeeds = feeds.filter((feed: any) => 
    new Date(feed.timestamp).toDateString() === today
  )
  const todaysTotal = todaysFeeds.reduce((sum: number, feed: any) => 
    sum + feed.amountMl, 0
  )

  // Calculate weekly average
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekFeeds = feeds.filter((feed: any) => 
    new Date(feed.timestamp) >= weekAgo
  )
  const weeklyAverage = weekFeeds.length > 0 
    ? Math.round(weekFeeds.reduce((sum: number, feed: any) => sum + feed.amountMl, 0) / 7)
    : 0

  const groupedFeeds = groupByDate(
    filterDate 
      ? feeds.filter((feed: any) => {
          // The input date comes as YYYY-MM-DD which JavaScript interprets as UTC midnight
          // We need to interpret it as local date instead
          const [year, month, day] = filterDate.split('-').map(Number)
          const filterStart = new Date(year, month - 1, day, 0, 0, 0, 0)
          const filterEnd = new Date(year, month - 1, day, 23, 59, 59, 999)
          
          // Parse the feed timestamp
          const feedTime = new Date(feed.timestamp)
          
          // Check if feed timestamp falls within the filter date range
          return feedTime >= filterStart && feedTime <= filterEnd
        })
      : feeds
  )

  const handleQuickAdd = (amount: number) => {
    createMutation.mutate({
      feedType: 'Breastmilk',
      method: 'Direct breast',
      amountMl: amount,
      handExpression: false,
      notes: 'Quick log',
      timestamp: new Date().toISOString()
    })
  }

  const stats = [
    {
      label: "Today's Total",
      value: `${todaysTotal} mL`,
      subvalue: `${todaysFeeds.length} feeds`,
      icon: Baby,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      label: 'Daily Average',
      value: todaysFeeds.length > 0 ? `${Math.round(todaysTotal / todaysFeeds.length)} mL` : '0 mL',
      subvalue: 'per feed',
      icon: TrendingUp,
      color: 'from-green-500 to-emerald-500'
    },
    {
      label: 'Weekly Average',
      value: `${weeklyAverage} mL`,
      subvalue: 'per day',
      icon: BarChart3,
      color: 'from-purple-500 to-pink-500'
    },
    {
      label: 'Last Feed',
      value: feeds.length > 0 
        ? `${Math.floor((Date.now() - new Date(feeds[0].timestamp).getTime()) / 1000 / 60)} min`
        : 'No feeds',
      subvalue: feeds.length > 0 ? `${feeds[0].amountMl} mL` : 'Start tracking',
      icon: Clock,
      color: 'from-orange-500 to-red-500'
    }
  ]

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Feed Tracking
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              {baby ? `Tracking ${baby.name}'s feeding schedule` : 'Monitor your baby\'s feeding schedule and nutrition'}
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-3">
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Feed
            </button>
            <button className="p-2 bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition-shadow">
              <Download className="h-5 w-5 text-gray-600 dark:text-gray-400" />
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
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Add</h2>
        <div className="flex flex-wrap gap-3">
          {[30, 60, 90, 120, 150].map((amount) => (
            <button
              key={amount}
              onClick={() => handleQuickAdd(amount)}
              className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-xl shadow hover:shadow-lg hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white transition-all duration-200"
            >
              {amount} mL
            </button>
          ))}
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
              className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Feed History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Feed History</h2>
        </div>
        
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading feeds...</p>
          </div>
        ) : Object.keys(groupedFeeds).length === 0 ? (
          <div className="p-12 text-center">
            <Baby className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No feeds recorded yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Click "Add Feed" to start tracking
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(groupedFeeds).map(([date, dateFeeds]: [string, any[]]) => (
              <div key={date} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    {date}
                  </h3>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {dateFeeds.reduce((sum, f) => sum + f.amountMl, 0)} mL total • {dateFeeds.length} feeds
                  </div>
                </div>
                <div className="space-y-3">
                  {dateFeeds.map((feed: any) => (
                    <div
                      key={feed.id}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow">
                          <Baby className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {feed.amountMl} mL
                            </span>
                            <span className="text-sm px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg">
                              {feed.feedType}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {feed.method}
                            </span>
                            {feed.handExpression && (
                              <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                                Hand Expression
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(feed.timestamp)}
                            </span>
                            {feed.notes && (
                              <span className="text-sm text-gray-600 dark:text-gray-400 italic">
                                "{feed.notes}"
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Delete this feed?')) {
                            deleteMutation.mutate(feed.id)
                          }
                        }}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Feed Modal */}
      {showAddForm && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setShowAddForm(false)}
          />
          <div
            className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[500px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 max-h-[80vh] overflow-y-auto"
          >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Feed</h2>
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
                      Feed Type
                    </label>
                    <select
                      value={formData.feedType}
                      onChange={(e) => setFormData({ ...formData, feedType: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="Breastmilk">Breastmilk</option>
                      <option value="Formula">Formula</option>
                      <option value="Mixed">Mixed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Method
                    </label>
                    <select
                      value={formData.method}
                      onChange={(e) => setFormData({ ...formData, method: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="Direct breast">Direct breast</option>
                      <option value="Bottle">Bottle</option>
                      <option value="Syringe">Syringe</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Amount (mL)
                    </label>
                    <input
                      type="number"
                      value={formData.amountMl}
                      onChange={(e) => setFormData({ ...formData, amountMl: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      min="0"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.timestamp}
                      onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.handExpression}
                        onChange={(e) => setFormData({ ...formData, handExpression: e.target.checked })}
                        className="w-4 h-4 text-purple-500 border-gray-300 rounded focus:ring-purple-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Hand Expression Used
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
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      rows={3}
                      placeholder="Any additional notes..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={createMutation.isPending}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-lg shadow hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {createMutation.isPending ? 'Saving...' : 'Save Feed'}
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
            </div>
          </>
        )}
    </div>
  )
}