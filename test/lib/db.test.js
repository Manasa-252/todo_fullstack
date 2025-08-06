import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock mysql2
vi.mock('mysql2/promise', () => ({
  default: {
    createPool: vi.fn(() => ({
      query: vi.fn()
    }))
  }
}))

describe('Database Connection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create a connection pool with correct configuration', async () => {
    const mysql = await import('mysql2/promise')
    
    // Import db after mocking is set up
    await import('@/lib/db')

    expect(mysql.default.createPool).toHaveBeenCalledWith({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    })
  })

  it('should export the database connection', async () => {
    const dbModule = await import('@/lib/db')
    
    expect(dbModule.default).toBeDefined()
  })
})