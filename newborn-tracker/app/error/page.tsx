'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, Home, RefreshCw } from 'lucide-react'

export default function ErrorPage() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  const getErrorMessage = () => {
    switch (error) {
      case 'Configuration':
        return 'There is a problem with the server configuration.'
      case 'AccessDenied':
        return 'You do not have permission to access this resource.'
      case 'Verification':
        return 'The verification token has expired or has already been used.'
      case 'CredentialsSignin':
        return 'Invalid email or password. Please try again.'
      case 'SessionRequired':
        return 'Please sign in to access this page.'
      case 'OAuthSignin':
        return 'Error connecting to the authentication provider. Please try again.'
      case 'OAuthCallback':
        return 'Error during authentication callback. Please try again.'
      case 'OAuthCreateAccount':
        return 'Could not create account. Email may already be in use.'
      case 'EmailCreateAccount':
        return 'Could not create account. Please try again.'
      case 'Callback':
        return 'Error during authentication. Please try again.'
      default:
        return 'An unexpected error occurred. Please try again.'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          <div className="inline-flex p-3 bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
            <AlertCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Authentication Error
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {getErrorMessage()}
          </p>

          {error && (
            <div className="mb-6 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Error code: <span className="font-mono">{error}</span>
              </p>
            </div>
          )}

          <div className="space-y-3">
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-lg shadow hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <RefreshCw className="h-5 w-5 mr-2" />
              Try Again
            </Link>

            <Link
              href="/"
              className="w-full inline-flex items-center justify-center px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Home className="h-5 w-5 mr-2" />
              Go to Home
            </Link>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          If this problem persists, please contact support.
        </p>
      </div>
    </div>
  )
}