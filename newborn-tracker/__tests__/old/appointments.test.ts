import { createMocks } from 'node-mocks-http'
import { Appointment } from '@prisma/client'
import { prismaMock } from '../../lib/db/prisma.mock'

// Mock NextAuth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(() => ({
    user: { id: 'test-user-id', email: 'test@example.com' }
  }))
}))

describe('/api/appointments', () => {
  const mockBabyId = 'test-baby-id'
  const mockUserId = 'test-user-id'
  
  const mockAppointment: Appointment = {
    id: 'test-appointment-id',
    babyId: mockBabyId,
    userId: mockUserId,
    datetime: new Date('2025-02-01T10:00:00Z'),
    title: 'Well-baby visit',
    type: 'Checkup',
    provider: 'Dr. Smith',
    location: 'Pediatric Clinic',
    notesBefore: 'Questions: feeds, diapers, sleep',
    notesAfter: null,
    status: 'Upcoming',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/appointments', () => {
    it('should return appointments for a baby', async () => {
      const appointments = [mockAppointment]
      prismaMock.appointment.findMany.mockResolvedValue(appointments)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/appointments/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(appointments)
      expect(prismaMock.appointment.findMany).toHaveBeenCalledWith({
        where: { babyId: mockBabyId },
        orderBy: { datetime: 'asc' },
      })
    })

    it('should separate upcoming and completed appointments', async () => {
      const upcomingAppointment = { ...mockAppointment, status: 'Upcoming' }
      const completedAppointment = { 
        ...mockAppointment, 
        id: 'completed-1',
        status: 'Done',
        datetime: new Date('2025-01-15T10:00:00Z')
      }
      
      prismaMock.appointment.findMany.mockResolvedValue([
        upcomingAppointment,
        completedAppointment
      ])

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId, grouped: 'true' },
      })

      const handler = (await import('../../app/api/appointments/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.upcoming).toHaveLength(1)
      expect(jsonData.completed).toHaveLength(1)
      expect(jsonData.upcoming[0].status).toBe('Upcoming')
      expect(jsonData.completed[0].status).toBe('Done')
    })

    it('should filter by status', async () => {
      const upcomingAppointments = [
        { ...mockAppointment, status: 'Upcoming' }
      ]
      prismaMock.appointment.findMany.mockResolvedValue(upcomingAppointments)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId, status: 'Upcoming' },
      })

      const handler = (await import('../../app/api/appointments/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toHaveLength(1)
      expect(prismaMock.appointment.findMany).toHaveBeenCalledWith({
        where: { 
          babyId: mockBabyId,
          status: 'Upcoming'
        },
        orderBy: { datetime: 'asc' },
      })
    })
  })

  describe('POST /api/appointments', () => {
    it('should create a new appointment', async () => {
      prismaMock.appointment.create.mockResolvedValue(mockAppointment)

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          datetime: '2025-02-01T10:00:00Z',
          title: 'Well-baby visit',
          type: 'Checkup',
          provider: 'Dr. Smith',
          location: 'Pediatric Clinic',
          notesBefore: 'Questions: feeds, diapers, sleep',
        },
      })

      const handler = (await import('../../app/api/appointments/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toEqual(mockAppointment)
      expect(prismaMock.appointment.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          babyId: mockBabyId,
          userId: mockUserId,
          title: 'Well-baby visit',
          type: 'Checkup',
          status: 'Upcoming',
        }),
      })
    })

    it('should validate required fields', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          // Missing required datetime and title
        },
      })

      const handler = (await import('../../app/api/appointments/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toBeDefined()
    })

    it('should set default values', async () => {
      prismaMock.appointment.create.mockResolvedValue({
        ...mockAppointment,
        notesBefore: 'Questions: feeds, diapers, sleep',
      })

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          datetime: '2025-02-01T10:00:00Z',
          title: 'Well-baby visit',
          type: 'Checkup',
          // No notesBefore provided, should use default
        },
      })

      const handler = (await import('../../app/api/appointments/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(201)
      expect(prismaMock.appointment.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          notesBefore: 'Questions: feeds, diapers, sleep',
        }),
      })
    })

    it('should validate appointment type', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          babyId: mockBabyId,
          datetime: '2025-02-01T10:00:00Z',
          title: 'Test appointment',
          type: 'InvalidType', // Invalid type
        },
      })

      const handler = (await import('../../app/api/appointments/route')).POST
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(400)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.error).toContain('type')
    })
  })

  describe('PATCH /api/appointments/[id]', () => {
    it('should mark appointment as done', async () => {
      const completedAppointment = { 
        ...mockAppointment, 
        status: 'Done',
        notesAfter: 'Baby is healthy and developing well'
      }
      prismaMock.appointment.update.mockResolvedValue(completedAppointment)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-appointment-id' },
        body: { 
          status: 'Done',
          notesAfter: 'Baby is healthy and developing well'
        },
      })

      const handler = (await import('../../app/api/appointments/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.status).toBe('Done')
      expect(jsonData.notesAfter).toBe('Baby is healthy and developing well')
      expect(prismaMock.appointment.update).toHaveBeenCalledWith({
        where: { id: 'test-appointment-id' },
        data: { 
          status: 'Done',
          notesAfter: 'Baby is healthy and developing well'
        },
      })
    })

    it('should update appointment details', async () => {
      const updatedAppointment = { 
        ...mockAppointment, 
        datetime: new Date('2025-02-02T14:00:00Z'),
        location: 'New Clinic'
      }
      prismaMock.appointment.update.mockResolvedValue(updatedAppointment)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-appointment-id' },
        body: { 
          datetime: '2025-02-02T14:00:00Z',
          location: 'New Clinic'
        },
      })

      const handler = (await import('../../app/api/appointments/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.location).toBe('New Clinic')
    })

    it('should move completed appointment back to upcoming', async () => {
      const reopenedAppointment = { 
        ...mockAppointment, 
        status: 'Upcoming',
        notesAfter: null
      }
      prismaMock.appointment.update.mockResolvedValue(reopenedAppointment)

      const { req, res } = createMocks({
        method: 'PATCH',
        query: { id: 'test-appointment-id' },
        body: { 
          status: 'Upcoming',
          notesAfter: null
        },
      })

      const handler = (await import('../../app/api/appointments/[id]/route')).PATCH
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.status).toBe('Upcoming')
      expect(jsonData.notesAfter).toBeNull()
    })
  })

  describe('DELETE /api/appointments/[id]', () => {
    it('should delete an appointment', async () => {
      prismaMock.appointment.delete.mockResolvedValue(mockAppointment)

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: 'test-appointment-id' },
      })

      const handler = (await import('../../app/api/appointments/[id]/route')).DELETE
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData.message).toBe('Appointment deleted successfully')
      expect(prismaMock.appointment.delete).toHaveBeenCalledWith({
        where: { id: 'test-appointment-id' },
      })
    })
  })

  describe('GET /api/appointments/upcoming-reminders', () => {
    it('should return appointments in next 24 hours', async () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      const upcomingAppointments = [
        { ...mockAppointment, datetime: tomorrow }
      ]
      prismaMock.appointment.findMany.mockResolvedValue(upcomingAppointments)

      const { req, res } = createMocks({
        method: 'GET',
        query: { babyId: mockBabyId },
      })

      const handler = (await import('../../app/api/appointments/upcoming-reminders/route')).GET
      await handler(req as any, res as any)

      expect(res._getStatusCode()).toBe(200)
      const jsonData = JSON.parse(res._getData())
      expect(jsonData).toHaveLength(1)
      expect(prismaMock.appointment.findMany).toHaveBeenCalledWith({
        where: {
          babyId: mockBabyId,
          status: 'Upcoming',
          datetime: {
            gte: expect.any(Date),
            lte: expect.any(Date),
          },
        },
        orderBy: { datetime: 'asc' },
      })
    })
  })
})