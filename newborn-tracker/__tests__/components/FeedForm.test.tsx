import React from 'react'
import { render, screen } from '@testing-library/react'
import FeedForm from '@/components/features/feeds/FeedForm'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
})

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
)

describe('FeedForm Component', () => {
  const mockBabyId = 'test-baby-id'
  const mockOnSuccess = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render all form fields', () => {
    render(<FeedForm babyId={mockBabyId} onSuccess={mockOnSuccess} />, { wrapper })

    // Check for form elements
    expect(screen.getByLabelText(/date\/time/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/amount \(ml\)/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/feed type/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/method/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/hand expression/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/notes/i)).toBeInTheDocument()
  })

  it('should have quick add buttons', () => {
    render(<FeedForm babyId={mockBabyId} onSuccess={mockOnSuccess} />, { wrapper })

    expect(screen.getByRole('button', { name: /\+30 ml/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /\+60 ml/i })).toBeInTheDocument()
  })

  it('should have an add feed button', () => {
    render(<FeedForm babyId={mockBabyId} onSuccess={mockOnSuccess} />, { wrapper })

    expect(screen.getByRole('button', { name: /add feed/i })).toBeInTheDocument()
  })
})