'use client'

import { useState } from 'react'
import { 
  Settings,
  User,
  Baby,
  Bell,
  Moon,
  Sun,
  Globe,
  Shield,
  Smartphone,
  Download,
  Upload,
  Save,
  Check
} from 'lucide-react'
import { motion } from 'framer-motion'

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const [settings, setSettings] = useState({
    babyName: 'My Baby',
    birthDate: '',
    feedingReminder: true,
    diaperReminder: true,
    sleepReminder: false,
    reminderInterval: '3',
    theme: 'system',
    language: 'en',
    weightUnit: 'kg',
    heightUnit: 'cm',
    timeFormat: '12h',
    notifications: true,
    soundAlerts: false
  })

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('babyTrackerSettings', JSON.stringify(settings))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleExport = () => {
    const dataStr = JSON.stringify({
      settings,
      exportDate: new Date().toISOString()
    }, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `baby-tracker-export-${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string)
          if (data.settings) {
            setSettings(data.settings)
            handleSave()
          }
        } catch (error) {
          alert('Invalid file format')
        }
      }
      reader.readAsText(file)
    }
  }

  const settingSections = [
    {
      title: 'Baby Information',
      icon: Baby,
      fields: [
        {
          label: 'Baby Name',
          type: 'text',
          key: 'babyName',
          placeholder: 'Enter baby name'
        },
        {
          label: 'Birth Date',
          type: 'date',
          key: 'birthDate'
        }
      ]
    },
    {
      title: 'Reminders & Notifications',
      icon: Bell,
      fields: [
        {
          label: 'Feeding Reminders',
          type: 'toggle',
          key: 'feedingReminder'
        },
        {
          label: 'Diaper Change Reminders',
          type: 'toggle',
          key: 'diaperReminder'
        },
        {
          label: 'Sleep Reminders',
          type: 'toggle',
          key: 'sleepReminder'
        },
        {
          label: 'Reminder Interval (hours)',
          type: 'select',
          key: 'reminderInterval',
          options: [
            { value: '2', label: '2 hours' },
            { value: '3', label: '3 hours' },
            { value: '4', label: '4 hours' },
            { value: '6', label: '6 hours' }
          ]
        },
        {
          label: 'Push Notifications',
          type: 'toggle',
          key: 'notifications'
        },
        {
          label: 'Sound Alerts',
          type: 'toggle',
          key: 'soundAlerts'
        }
      ]
    },
    {
      title: 'Display Preferences',
      icon: Globe,
      fields: [
        {
          label: 'Theme',
          type: 'select',
          key: 'theme',
          options: [
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'System' }
          ]
        },
        {
          label: 'Language',
          type: 'select',
          key: 'language',
          options: [
            { value: 'en', label: 'English' },
            { value: 'es', label: 'Español' },
            { value: 'fr', label: 'Français' },
            { value: 'de', label: 'Deutsch' }
          ]
        },
        {
          label: 'Weight Unit',
          type: 'select',
          key: 'weightUnit',
          options: [
            { value: 'kg', label: 'Kilograms (kg)' },
            { value: 'lbs', label: 'Pounds (lbs)' }
          ]
        },
        {
          label: 'Height Unit',
          type: 'select',
          key: 'heightUnit',
          options: [
            { value: 'cm', label: 'Centimeters (cm)' },
            { value: 'in', label: 'Inches (in)' }
          ]
        },
        {
          label: 'Time Format',
          type: 'select',
          key: 'timeFormat',
          options: [
            { value: '12h', label: '12-hour' },
            { value: '24h', label: '24-hour' }
          ]
        }
      ]
    }
  ]

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Settings
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Customize your baby tracking experience
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            {saved && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-2"
              >
                <Check className="h-5 w-5" />
                <span>Settings saved!</span>
              </motion.div>
            )}
            <button
              onClick={handleSave}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <Save className="h-5 w-5 mr-2" />
              Save Settings
            </button>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingSections.map((section) => (
          <div key={section.title} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                <section.icon className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {section.title}
              </h2>
            </div>

            <div className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.key}>
                  {field.type === 'toggle' ? (
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {field.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSettings({
                          ...settings,
                          [field.key]: !settings[field.key as keyof typeof settings]
                        })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings[field.key as keyof typeof settings] 
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings[field.key as keyof typeof settings] ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </label>
                  ) : field.type === 'select' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {field.label}
                      </label>
                      <select
                        value={settings[field.key as keyof typeof settings] as string}
                        onChange={(e) => setSettings({
                          ...settings,
                          [field.key]: e.target.value
                        })}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {field.label}
                      </label>
                      <input
                        type={field.type}
                        value={settings[field.key as keyof typeof settings] as string}
                        onChange={(e) => setSettings({
                          ...settings,
                          [field.key]: e.target.value
                        })}
                        placeholder={field.placeholder}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Data Management */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Data Management
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Export Data
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Download all your baby tracking data as a JSON file for backup or transfer.
              </p>
              <button
                onClick={handleExport}
                className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </button>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Import Data
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Restore your data from a previously exported JSON file.
              </p>
              <label className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                <Upload className="h-4 w-4 mr-2" />
                Import Data
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg">
              <Smartphone className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              About
            </h2>
          </div>

          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>
              <span className="font-medium text-gray-700 dark:text-gray-300">Version:</span> 1.0.0
            </p>
            <p>
              <span className="font-medium text-gray-700 dark:text-gray-300">Developer:</span> BabyTracker Team
            </p>
            <p className="pt-3 border-t border-gray-200 dark:border-gray-700">
              This app is for educational purposes only. Always consult with your healthcare provider for medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}