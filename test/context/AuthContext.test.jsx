import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { renderHook, act } from '@testing-library/react'
import axios from 'axios'
import { AuthProvider, useAuth } from '@/context/AuthContext'

// Mock axios and next/router
vi.mock('axios')

const mockPush = vi.fn()
const mockRouter = {
  push: mockPush,
  replace: vi.fn(),
  back: vi.fn(),
  reload: vi.fn(),
  pathname: '/',
  query: {},
  asPath: '/',
}

vi.mock('next/router', () => ({
  useRouter: () => mockRouter,
}))

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPush.mockClear()
  })

  describe('AuthProvider', () => {
    it('should provide initial user state as null', () => {
      const TestComponent = () => {
        const { user } = useAuth()
        return <div>{user ? 'Logged in' : 'Not logged in'}</div>
      }

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })

    it('should set user when protected API call succeeds', async () => {
      const mockUser = { id: 1, email: 'test@example.com' }
      axios.get.mockResolvedValue({ data: { user: mockUser } })

      const TestComponent = () => {
        const { user } = useAuth()
        return <div>{user ? `Welcome ${user.email}` : 'Not logged in'}</div>
      }

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByText('Welcome test@example.com')).toBeInTheDocument()
      })

      expect(axios.get).toHaveBeenCalledWith('/api/protected')
    })

    it('should keep user as null when protected API call fails', async () => {
      axios.get.mockRejectedValue(new Error('Unauthorized'))

      const TestComponent = () => {
        const { user } = useAuth()
        return <div>{user ? 'Logged in' : 'Not logged in'}</div>
      }

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByText('Not logged in')).toBeInTheDocument()
      })

      expect(axios.get).toHaveBeenCalledWith('/api/protected')
    })
  })

  describe('useAuth hook', () => {
    it('should provide logout function', async () => {
      axios.post.mockResolvedValue({})

      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })

      await act(async () => {
        await result.current.logout()
      })

      expect(axios.post).toHaveBeenCalledWith('/api/logout')
      expect(mockPush).toHaveBeenCalledWith('/login')
    })

    it('should return undefined when used outside AuthProvider', () => {
      const { result } = renderHook(() => useAuth())

      expect(result.current).toBeUndefined()
    })
  })

  describe('logout functionality', () => {
    it('should clear user state and redirect on logout', async () => {
      const mockUser = { id: 1, email: 'test@example.com' }
      
      // Set up initial authenticated state
      axios.get.mockResolvedValue({ data: { user: mockUser } })
      axios.post.mockResolvedValue({})

      const TestComponent = () => {
        const { user, logout } = useAuth()
        return (
          <div>
            <div>{user ? `Welcome ${user.email}` : 'Not logged in'}</div>
            <button onClick={logout}>Logout</button>
          </div>
        )
      }

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // Wait for initial auth check
      await waitFor(() => {
        expect(screen.getByText('Welcome test@example.com')).toBeInTheDocument()
      })

      // Perform logout
      const logoutButton = screen.getByText('Logout')
      await act(async () => {
        logoutButton.click()
      })

      expect(axios.post).toHaveBeenCalledWith('/api/logout')
      expect(mockPush).toHaveBeenCalledWith('/login')
    })
  })
})