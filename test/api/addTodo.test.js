import { describe, it, expect, vi, beforeEach } from 'vitest'
import handler from '@/pages/api/addTodo'

// Mock the database
vi.mock('@/lib/db', () => ({
  default: {
    execute: vi.fn()
  }
}))

describe('/api/addTodo', () => {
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
    
    const dbModule = await import('@/lib/db')
    mockDb = vi.mocked(dbModule).default
    vi.clearAllMocks()
  })

  it('should return 405 for non-POST requests', async () => {
    req.method = 'GET'

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(405)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Method Not Supperted'
    })
  })

  it('should return 400 when task is missing', async () => {
    req.body = { user_email: 'test@example.com' }

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'task Cannot be Empty'
    })
  })

  it('should return 400 when task is empty string', async () => {
    req.body = { task: '', user_email: 'test@example.com' }

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      message: 'task Cannot be Empty'
    })
  })

  it('should create todo successfully', async () => {
    const mockResult = {
      insertId: 123,
      affectedRows: 1
    }
    
    req.body = { task: 'New todo task', user_email: 'test@example.com' }
    mockDb.execute.mockResolvedValue([mockResult])

    // Mock console.log to avoid noise in test output
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await handler(req, res)

    expect(mockDb.execute).toHaveBeenCalledWith(
      'insert into todos (task, user_email) values (?,?)',
      ['New todo task', 'test@example.com']
    )
    expect(consoleSpy).toHaveBeenCalledWith('Inserted ID:', 123)
    expect(consoleSpy).toHaveBeenCalledWith('Rows affected:', 1)
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Todo Task Added Successfully'
    })

    consoleSpy.mockRestore()
  })

  it('should handle database errors', async () => {
    req.body = { task: 'New todo task', user_email: 'test@example.com' }
    mockDb.execute.mockRejectedValue(new Error('Database error'))

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await handler(req, res)

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Internal Server Error'
    })
    expect(consoleSpy).toHaveBeenCalledWith(
      'Error while adding Todos: ',
      expect.any(Error)
    )

    consoleSpy.mockRestore()
  })

  it('should allow missing user_email (optional parameter)', async () => {
    const mockResult = {
      insertId: 456,
      affectedRows: 1
    }
    
    req.body = { task: 'Task without user email' }
    mockDb.execute.mockResolvedValue([mockResult])

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await handler(req, res)

    expect(mockDb.execute).toHaveBeenCalledWith(
      'insert into todos (task, user_email) values (?,?)',
      ['Task without user email', undefined]
    )
    expect(res.status).toHaveBeenCalledWith(201)

    consoleSpy.mockRestore()
  })
})