'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/shared/Button'
import { Loader2, Plus, Calendar, Clock, MapPin, User, Trash2, CheckCircle2, X } from 'lucide-react'

interface Appointment {
  id: string
  babyId: string
  title: string
  datetime: string
  type: 'checkup' | 'vaccination' | 'specialist' | 'other'
  doctor?: string
  location?: string
  notesBefore?: string
  notesAfter?: string
  status: 'Upcoming' | 'Done'
  createdAt: string
  updatedAt: string
}

const TEMP_BABY_ID = 'test-baby-id'

const appointmentTypes = [
  { value: 'Checkup', label: 'Regular Checkup' },
  { value: 'Vaccination', label: 'Vaccination' },
  { value: 'Specialist', label: 'Specialist Visit' },
  { value: 'Other', label: 'Other' }
]

export default function AppointmentsPage() {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    title: '',
    datetime: '',
    type: 'Checkup' as const,
    doctor: '',
    location: '',
    notesBefore: 'Questions: feeds, diapers, sleep',
    status: 'Upcoming' as const
  })
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')

  // Fetch appointments (grouped)
  const { data: appointmentsData, isLoading } = useQuery({
    queryKey: ['appointments', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/appointments?babyId=${TEMP_BABY_ID}&grouped=true`)
      if (!response.ok) throw new Error('Failed to fetch appointments')
      return response.json()
    }
  })

  // Fetch upcoming reminders
  const { data: reminders = [] } = useQuery({
    queryKey: ['appointments-reminders', TEMP_BABY_ID],
    queryFn: async () => {
      const response = await fetch(`/api/appointments/upcoming-reminders?babyId=${TEMP_BABY_ID}`)
      if (!response.ok) throw new Error('Failed to fetch reminders')
      return response.json()
    },
    refetchInterval: 60000 // Refresh every minute
  })

  // Create appointment
  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          babyId: TEMP_BABY_ID,
          ...data
        })
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create appointment')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['appointments-reminders'] })
      setFormData({
        title: '',
        datetime: '',
        type: 'checkup',
        doctor: '',
        location: '',
        notesBefore: 'Questions: feeds, diapers, sleep',
        status: 'Upcoming'
      })
      setShowForm(false)
      setError('')
    },
    onError: (err) => {
      setError(err.message)
    }
  })

  // Mark appointment as done
  const markDoneMutation = useMutation({
    mutationFn: async ({ id, notesAfter }: { id: string; notesAfter?: string }) => {
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Done', notesAfter })
      })
      if (!response.ok) throw new Error('Failed to update appointment')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['appointments-reminders'] })
    }
  })

  // Delete appointment
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Failed to delete appointment')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['appointments-reminders'] })
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime)
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }
  }

  const upcoming = appointmentsData?.upcoming || []
  const completed = appointmentsData?.completed || []
  const hasAppointments = upcoming.length > 0 || completed.length > 0

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          <p className="mt-2 text-gray-600">Manage medical appointments and checkups</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Reminders */}
        {reminders.length > 0 && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-800 mb-2">⏰ Upcoming in next 24 hours</h3>
            <div className="space-y-2">
              {reminders.map((appointment: Appointment) => {
                const { date, time } = formatDateTime(appointment.datetime)
                return (
                  <div key={appointment.id} className="text-sm text-yellow-700">
                    <span className="font-medium">{appointment.title}</span> - {date} at {time}
                    {appointment.location && ` at ${appointment.location}`}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
              <Button
                onClick={() => setShowForm(!showForm)}
                variant={showForm ? 'secondary' : 'primary'}
                className="w-full"
              >
                {showForm ? (
                  <X className="h-4 w-4 mr-2" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                {showForm ? 'Cancel' : 'Schedule Appointment'}
              </Button>

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Upcoming:</span>
                    <span className="font-semibold">{upcoming.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-semibold">{completed.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Add Appointment Form */}
            {showForm && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">Schedule New Appointment</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Title</label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                        placeholder="e.g., 2-month checkup"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Type</label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      >
                        {appointmentTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date & Time</label>
                      <input
                        type="datetime-local"
                        value={formData.datetime}
                        onChange={(e) => setFormData({ ...formData, datetime: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Doctor</label>
                      <input
                        type="text"
                        value={formData.doctor}
                        onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                        placeholder="Dr. Smith"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Location</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                        placeholder="Children's Medical Center"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Notes/Questions</label>
                      <textarea
                        value={formData.notesBefore}
                        onChange={(e) => setFormData({ ...formData, notesBefore: e.target.value })}
                        rows={3}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                        placeholder="Questions to ask, things to remember..."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Calendar className="h-4 w-4 mr-2" />
                      )}
                      Schedule Appointment
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Appointments Lists */}
            {hasAppointments ? (
              <div className="space-y-6">
                {/* Upcoming Appointments */}
                {upcoming.length > 0 && (
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {upcoming.map((appointment: Appointment) => {
                        const { date, time } = formatDateTime(appointment.datetime)
                        return (
                          <div key={appointment.id} className="px-6 py-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">{appointment.title}</h4>
                                <div className="mt-2 space-y-1 text-sm text-gray-600">
                                  <div className="flex items-center">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    {date}
                                  </div>
                                  <div className="flex items-center">
                                    <Clock className="h-4 w-4 mr-2" />
                                    {time}
                                  </div>
                                  {appointment.doctor && (
                                    <div className="flex items-center">
                                      <User className="h-4 w-4 mr-2" />
                                      {appointment.doctor}
                                    </div>
                                  )}
                                  {appointment.location && (
                                    <div className="flex items-center">
                                      <MapPin className="h-4 w-4 mr-2" />
                                      {appointment.location}
                                    </div>
                                  )}
                                </div>
                                {appointment.notesBefore && (
                                  <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                                    <span className="font-medium">Notes: </span>
                                    {appointment.notesBefore}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center space-x-2 ml-4">
                                <button
                                  onClick={() => markDoneMutation.mutate({ id: appointment.id })}
                                  className="text-green-600 hover:text-green-800"
                                  title="Mark as done"
                                >
                                  <CheckCircle2 className="h-5 w-5" />
                                </button>
                                <button
                                  onClick={() => deleteMutation.mutate(appointment.id)}
                                  className="text-red-600 hover:text-red-800"
                                  title="Delete"
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Completed Appointments */}
                {completed.length > 0 && (
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">Completed Appointments</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {completed.map((appointment: Appointment) => {
                        const { date, time } = formatDateTime(appointment.datetime)
                        return (
                          <div key={appointment.id} className="px-6 py-4 opacity-75">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-700">{appointment.title}</h4>
                                <div className="mt-2 space-y-1 text-sm text-gray-500">
                                  <span>{date} at {time}</span>
                                  {appointment.doctor && <span> • {appointment.doctor}</span>}
                                </div>
                                {appointment.notesAfter && (
                                  <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                                    <span className="font-medium">Post-visit notes: </span>
                                    {appointment.notesAfter}
                                  </div>
                                )}
                              </div>
                              <button
                                onClick={() => deleteMutation.mutate(appointment.id)}
                                className="text-red-600 hover:text-red-800 ml-4"
                                title="Delete"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments scheduled</h3>
                <p className="text-gray-600 mb-4">Schedule your baby's first appointment</p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule Appointment
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}