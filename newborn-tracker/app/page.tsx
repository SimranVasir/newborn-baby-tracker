'use client'

import { 
  Baby, 
  Droplet, 
  Moon, 
  TrendingUp, 
  Clock,
  Calendar,
  Heart,
  Activity,
  ShoppingCart,
  CheckSquare,
  Book
} from 'lucide-react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { useActiveBaby } from '@/lib/hooks/useActiveBaby'

export default function DashboardPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const { babyId, baby } = useActiveBaby()
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Fetch feeds data
  const { data: feeds = [] } = useQuery({
    queryKey: ['feeds', babyId],
    queryFn: async () => {
      if (!babyId) return []
      const response = await fetch(`/api/feeds?babyId=${babyId}`)
      if (!response.ok) return []
      return response.json()
    },
    enabled: !!babyId,
  })

  // Calculate statistics
  const today = new Date().toDateString()
  const todaysFeeds = feeds.filter((feed: any) => 
    new Date(feed.timestamp).toDateString() === today
  )
  const todaysFeedTotal = todaysFeeds.reduce((sum: number, feed: any) => 
    sum + feed.amountMl, 0
  )
  
  // Get last feed time
  const lastFeed = feeds.length > 0 ? feeds[0] : null
  const timeSinceLastFeed = lastFeed 
    ? Math.floor((Date.now() - new Date(lastFeed.timestamp).getTime()) / 1000 / 60)
    : null

  const quickActions = [
    { 
      title: 'Log Feed', 
      href: '/feeds', 
      icon: Baby,
      color: 'from-blue-500 to-cyan-500',
      description: 'Track feeding'
    },
    { 
      title: 'Diaper Change', 
      href: '/diapers', 
      icon: Droplet,
      color: 'from-green-500 to-emerald-500',
      description: 'Log diaper'
    },
    { 
      title: 'Sleep', 
      href: '/sleep', 
      icon: Moon,
      color: 'from-purple-500 to-pink-500',
      description: 'Track sleep'
    },
    { 
      title: 'Growth', 
      href: '/growth', 
      icon: TrendingUp,
      color: 'from-orange-500 to-red-500',
      description: 'Record growth'
    },
    { 
      title: 'Shopping', 
      href: '/shopping', 
      icon: ShoppingCart,
      color: 'from-yellow-500 to-amber-500',
      description: 'Shopping list'
    },
    { 
      title: 'Checklist', 
      href: '/checklist', 
      icon: CheckSquare,
      color: 'from-indigo-500 to-violet-500',
      description: 'Daily tasks'
    },
    { 
      title: 'Appointments', 
      href: '/appointments', 
      icon: Calendar,
      color: 'from-pink-500 to-rose-500',
      description: 'Medical visits'
    },
    { 
      title: 'Guides', 
      href: '/guides', 
      icon: Book,
      color: 'from-teal-500 to-cyan-500',
      description: 'Parenting tips'
    },
  ]

  const statsCards = [
    {
      title: "Today's Feeds",
      value: todaysFeeds.length,
      subtitle: `${todaysFeedTotal} mL total`,
      icon: Baby,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Last Feed',
      value: timeSinceLastFeed ? `${timeSinceLastFeed}m ago` : 'No feeds yet',
      subtitle: lastFeed ? `${lastFeed.amountMl} mL` : 'Start tracking',
      icon: Clock,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Daily Average',
      value: todaysFeeds.length > 0 ? Math.round(todaysFeedTotal / todaysFeeds.length) : 0,
      subtitle: 'mL per feed',
      icon: Activity,
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'Care Score',
      value: '98%',
      subtitle: 'Great job!',
      icon: Heart,
      color: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-900/20'
    },
  ]

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 18 ? 'Afternoon' : 'Evening'}{baby ? `, ${baby.name}` : ''}! 👶
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
              <div className="relative">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${action.color} shadow-lg`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {action.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Today's Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat) => (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Today
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {stat.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Feeds
          </h3>
          {feeds.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No feeds recorded yet
            </p>
          ) : (
            <div className="space-y-3">
              {feeds.slice(0, 5).map((feed: any) => (
                <div key={feed.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Baby className="h-5 w-5 text-blue-500" />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {feed.amountMl} mL
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(feed.timestamp).toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit',
                          hour12: true 
                        })}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    {feed.feedType}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link 
            href="/feeds" 
            className="mt-4 block text-center text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300"
          >
            View all feeds →
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Upcoming Tasks
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Next feeding due
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    In approximately 2 hours
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <Droplet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Check diaper
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Last changed 3 hours ago
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <Moon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Nap time
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Recommended in 30 minutes
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Health Tip */}
      <div className="mt-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
        <div className="flex items-start space-x-4">
          <Heart className="h-8 w-8 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Daily Tip</h3>
            <p className="text-white/90">
              Remember to track feeding times consistently. This helps identify patterns and ensures your baby is getting proper nutrition. Most newborns feed 8-12 times per day.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}