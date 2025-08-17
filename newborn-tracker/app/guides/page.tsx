'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Book,
  Baby,
  Moon,
  Heart,
  Shield,
  Brain,
  Play,
  TrendingUp,
  AlertCircle,
  Search,
  Filter,
  Clock,
  Eye,
  ThumbsUp,
  Share2,
  ChevronRight,
  Star,
  X
} from 'lucide-react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'

const TEMP_BABY_ID = 'test-baby-id'

const categories = [
  { id: 'ALL', name: 'All Guides', icon: Book, color: 'from-gray-500 to-gray-600' },
  { id: 'FEEDING', name: 'Feeding', icon: Baby, color: 'from-blue-500 to-cyan-500' },
  { id: 'SLEEP', name: 'Sleep', icon: Moon, color: 'from-purple-500 to-pink-500' },
  { id: 'DEVELOPMENT', name: 'Development', icon: TrendingUp, color: 'from-green-500 to-emerald-500' },
  { id: 'HEALTH', name: 'Health', icon: Heart, color: 'from-red-500 to-rose-500' },
  { id: 'SAFETY', name: 'Safety', icon: Shield, color: 'from-yellow-500 to-orange-500' },
  { id: 'BEHAVIOR', name: 'Behavior', icon: Brain, color: 'from-indigo-500 to-violet-500' },
  { id: 'PLAY', name: 'Play', icon: Play, color: 'from-pink-500 to-purple-500' },
  { id: 'EMERGENCY', name: 'Emergency', icon: AlertCircle, color: 'from-red-600 to-red-700' },
]

export default function GuidesPage() {
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGuide, setSelectedGuide] = useState<any>(null)
  const [showGuideViewer, setShowGuideViewer] = useState(false)

  const { data: guidesData, isLoading } = useQuery({
    queryKey: ['guides', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedCategory && selectedCategory !== 'ALL') {
        params.append('category', selectedCategory)
      }
      if (searchQuery) {
        params.append('search', searchQuery)
      }
      const response = await fetch(`/api/guides?${params}`)
      if (!response.ok) throw new Error('Failed to fetch guides')
      return response.json()
    },
  })

  const { data: featuredGuides } = useQuery({
    queryKey: ['guides', 'featured'],
    queryFn: async () => {
      const response = await fetch('/api/guides?featured=true&limit=3')
      if (!response.ok) throw new Error('Failed to fetch featured guides')
      return response.json()
    },
  })

  const viewGuide = async (guide: any) => {
    // Fetch full guide details
    const response = await fetch(`/api/guides/${guide.slug}`)
    if (response.ok) {
      const fullGuide = await response.json()
      setSelectedGuide(fullGuide)
      setShowGuideViewer(true)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'BEGINNER': return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
      case 'INTERMEDIATE': return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30'
      case 'ADVANCED': return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
      default: return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/30'
    }
  }

  const getAgeRangeText = (minAge?: number, maxAge?: number) => {
    if (!minAge && !maxAge) return 'All ages'
    if (!maxAge) return `${minAge}+ months`
    if (!minAge) return `0-${maxAge} months`
    return `${minAge}-${maxAge} months`
  }

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Parenting Guides
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Expert-reviewed guides and educational content for every stage
            </p>
          </div>
        </div>
      </div>

      {/* Featured Guides */}
      {featuredGuides?.guides && featuredGuides.guides.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Featured Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredGuides.guides.map((guide: any) => (
              <div
                key={guide.id}
                onClick={() => viewGuide(guide)}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105"
              >
                <div className="absolute top-2 right-2">
                  <Star className="h-5 w-5 fill-yellow-300 text-yellow-300" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{guide.title}</h3>
                <p className="text-white/90 text-sm mb-3 line-clamp-2">{guide.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-white/80">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {guide.readTime} min read
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {guide.views} views
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search guides..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mb-8 overflow-x-auto">
        <div className="flex gap-2 min-w-max pb-2">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r text-white shadow-lg ' + category.color
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-md'
                }`}
              >
                <Icon className="h-4 w-4" />
                {category.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6 mb-4"></div>
                <div className="flex gap-2">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16"></div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
                </div>
              </div>
            ))}
          </>
        ) : guidesData?.guides && guidesData.guides.length > 0 ? (
          guidesData.guides.map((guide: any) => {
            const categoryInfo = categories.find(c => c.id === guide.category)
            const Icon = categoryInfo?.icon || Book
            
            return (
              <motion.div
                key={guide.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group"
                onClick={() => viewGuide(guide)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${categoryInfo?.color || 'from-gray-500 to-gray-600'} shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    {guide.featured && (
                      <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
                    )}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    {guide.title}
                  </h3>
                  
                  {guide.subtitle && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {guide.subtitle}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {guide.difficulty && (
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${getDifficultyColor(guide.difficulty)}`}>
                        {guide.difficulty}
                      </span>
                    )}
                    <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                      {getAgeRangeText(guide.minAgeMonths, guide.maxAgeMonths)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {guide.readTime} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {guide.views}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            )
          })
        ) : (
          <div className="col-span-full text-center py-12">
            <Book className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No guides found</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>

      {/* Guide Viewer Modal */}
      <AnimatePresence>
        {showGuideViewer && selectedGuide && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40"
              onClick={() => setShowGuideViewer(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed inset-4 md:inset-8 lg:inset-12 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedGuide.title}
                  </h2>
                  {selectedGuide.subtitle && (
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      {selectedGuide.subtitle}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setShowGuideViewer(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto">
                  {/* Guide Metadata */}
                  <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {selectedGuide.readTime} min read
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {selectedGuide.views} views
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4" />
                      {selectedGuide.likes} likes
                    </span>
                    {selectedGuide.author && (
                      <span>By {selectedGuide.author}</span>
                    )}
                    {selectedGuide.reviewedBy && (
                      <span>Reviewed by {selectedGuide.reviewedBy}</span>
                    )}
                  </div>

                  {/* Guide Content */}
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: selectedGuide.content.replace(/\n/g, '<br />') }} />
                  </div>

                  {/* Sections */}
                  {selectedGuide.sections && selectedGuide.sections.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Additional Content
                      </h3>
                      <div className="space-y-4">
                        {selectedGuide.sections.map((section: any) => (
                          <div key={section.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                              {section.title}
                            </h4>
                            {section.type === 'VIDEO' ? (
                              <div className="text-sm text-blue-600 dark:text-blue-400">
                                [Video: {section.content}]
                              </div>
                            ) : section.type === 'CHECKLIST' ? (
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                ✓ {section.content}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {section.content}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Resources */}
                  {selectedGuide.resources && selectedGuide.resources.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Resources
                      </h3>
                      <div className="space-y-3">
                        {selectedGuide.resources.map((resource: any) => (
                          <a
                            key={resource.id}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {resource.title}
                              </div>
                              {resource.description && (
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  {resource.description}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded">
                                {resource.type}
                              </span>
                              {resource.trusted && (
                                <Shield className="h-4 w-4 text-green-500" />
                              )}
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* FAQs */}
                  {selectedGuide.faqs && selectedGuide.faqs.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Frequently Asked Questions
                      </h3>
                      <div className="space-y-4">
                        {selectedGuide.faqs.map((faq: any) => (
                          <div key={faq.id} className="border-l-4 border-purple-500 pl-4">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                              {faq.question}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {faq.answer}
                            </p>
                            {faq.helpful > 0 && (
                              <div className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                                {faq.helpful} people found this helpful
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
                      <ThumbsUp className="h-4 w-4" />
                      Like
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                      <Share2 className="h-4 w-4" />
                      Share
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}