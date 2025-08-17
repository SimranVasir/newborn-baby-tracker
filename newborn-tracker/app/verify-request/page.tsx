'use client'

import { Mail, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function VerifyRequestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          <div className="inline-flex p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
            <Mail className="h-10 w-10 text-white" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Check Your Email
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            A sign-in link has been sent to your email address. Please check your inbox and click the link to continue.
          </p>

          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 mb-6">
            <p className="text-sm text-purple-700 dark:text-purple-300">
              The email might take a few minutes to arrive. Please also check your spam folder.
            </p>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center justify-center px-4 py-3 text-gray-700 dark:text-gray-300 font-medium hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Sign In
          </Link>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Didn't receive the email?{' '}
            <Link href="/login" className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
              Try signing in again
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}