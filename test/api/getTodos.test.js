import { describe, it, expect, vi, beforeEach } from 'vitest'
import handler from '@/pages/api/getTodos'

// Mock the database
vi.mock('@/lib/db', () => ({
  default: {
    query: vi.fn()
  }
}))

describe('/api/getTodos', () => {
  let req, res, mockDb

  beforeEach(async () => {
    req = {
      method: 'POST',
      body: {}
    }
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    }
    
    // Get the mocked db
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

  it('should fetch todos successfully', async () => {
    const mockTodos = [
      { id: 1, task: 'Test todo 1', user_email: 'test@example.com' },
      { id: 2, task: 'Test todo 2', user_email: 'test@example.com' }
    ]
    
    req.body = { user_email: 'test@example.com' }
    mockDb.query.mockResolvedValue([mockTodos])

    await handler(req, res)

    expect(mockDb.query).toHaveBeenCalledWith(
      'select * from todos where user_email = ?',
      ['test@example.com']
    )
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Data Fetched Successfully',
      rows: mockTodos
    })
  })

  it('should handle database errors', async () => {
    req.body = { user_email: 'test@example.com' }
    mockDb.query.mockRejectedValue(new Error('Database error'))

    // Mock console.log to avoid noise in test output
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Internal Server Error'
    })
    expect(consoleSpy).toHaveBeenCalledWith(
      'Error while retrieving todos: ',
      expect.any(Error)
    )

    consoleSpy.mockRestore()
  })
})