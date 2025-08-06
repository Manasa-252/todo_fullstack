import { describe, it, expect, vi, beforeEach } from 'vitest'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { serialize } from 'cookie'
import handler from '@/pages/api/login'

// Mock dependencies
vi.mock('@/lib/db', () => ({
  default: {
    query: vi.fn()
  }
}))
vi.mock('bcryptjs')
vi.mock('jsonwebtoken')
vi.mock('cookie')

describe('/api/login', () => {
  let req, res, mockDb

  beforeEach(async () => {
    req = {
      method: 'POST',
      body: {}
    }
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      setHeader: vi.fn()
    }
    
    const dbModule = await import('@/lib/db')
    mockDb = vi.mocked(dbModule).default
    vi.clearAllMocks()
  })

  it('should return 405 for non-POST requests', async () => {
    req.method = 'GET'

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(405)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Method Not Supported'
    })
  })

  it('should return 400 when email is missing', async () => {
    req.body = { password: 'password123' }

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Email or Password cannot be empty'
    })
  })

  it('should return 400 when password is missing', async () => {
    req.body = { email: 'test@example.com' }

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Email or Password cannot be empty'
    })
  })

  it('should return 401 when user is not found', async () => {
    req.body = { email: 'test@example.com', password: 'password123' }
    mockDb.query.mockResolvedValue([[]])

    await handler(req, res)

    expect(mockDb.query).toHaveBeenCalledWith(
      'select * from users where email = ?',
      ['test@example.com']
    )
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'User Not Found'
    })
  })

  it('should return 401 when password is incorrect', async () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      password: 'hashedpassword'
    }
    
    req.body = { email: 'test@example.com', password: 'wrongpassword' }
    mockDb.query.mockResolvedValue([[mockUser]])
    bcrypt.compare.mockResolvedValue(false)

    await handler(req, res)

    expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', 'hashedpassword')
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid Email or Password'
    })
  })

  it('should login successfully with correct credentials', async () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      password: 'hashedpassword'
    }
    const mockToken = 'mock-jwt-token'
    const mockCookie = 'authToken=mock-jwt-token; HttpOnly; ...'
    
    req.body = { email: 'test@example.com', password: 'password123' }
    mockDb.query.mockResolvedValue([[mockUser]])
    bcrypt.compare.mockResolvedValue(true)
    jwt.sign.mockReturnValue(mockToken)
    serialize.mockReturnValue(mockCookie)

    await handler(req, res)

    expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedpassword')
    expect(jwt.sign).toHaveBeenCalledWith(
      { id: 1, email: 'test@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )
    expect(serialize).toHaveBeenCalledWith('authToken', mockToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 3600,
    })
    expect(res.setHeader).toHaveBeenCalledWith('Set-Cookie', mockCookie)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Login Successful',
      token: mockToken
    })
  })

  it('should handle database errors', async () => {
    req.body = { email: 'test@example.com', password: 'password123' }
    mockDb.query.mockRejectedValue(new Error('Database error'))

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Internal Server Error'
    })
    expect(consoleSpy).toHaveBeenCalledWith(
      'Database Failure',
      expect.any(Error)
    )

    consoleSpy.mockRestore()
  })
})