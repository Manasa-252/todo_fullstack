import { describe, it, expect, vi, beforeEach } from 'vitest'
import jwt from 'jsonwebtoken'
import { verifyToken } from '@/middleware/auth'

// Mock jwt
vi.mock('jsonwebtoken')

describe('Auth Middleware', () => {
  let req, res

  beforeEach(() => {
    req = {
      cookies: {},
      user: null
    }
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    }
    vi.clearAllMocks()
  })

  describe('verifyToken', () => {
    it('should return 401 when no token is provided', () => {
      req.cookies = {}
      
      const result = verifyToken(req, res)
      
      expect(res.status).toHaveBeenCalledWith(401)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Unauthorized User, Please Log in'
      })
      expect(result).toBe(res) // Returns the response object due to method chaining
    })

    it('should return 401 when token is invalid', () => {
      req.cookies.authToken = 'invalid-token'
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token')
      })

      const result = verifyToken(req, res)

      expect(jwt.verify).toHaveBeenCalledWith('invalid-token', process.env.JWT_SECRET)
      expect(res.status).toHaveBeenCalledWith(401)
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid Token, Please login again'
      })
      expect(result).toBe(res) // Returns the response object due to method chaining
    })

    it('should set user and return true when token is valid', () => {
      const mockDecoded = { userId: 1, email: 'test@example.com' }
      req.cookies.authToken = 'valid-token'
      jwt.verify.mockReturnValue(mockDecoded)

      const result = verifyToken(req, res)

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', process.env.JWT_SECRET)
      expect(req.user).toEqual(mockDecoded)
      expect(result).toBe(true)
      expect(res.status).not.toHaveBeenCalled()
      expect(res.json).not.toHaveBeenCalled()
    })
  })
})