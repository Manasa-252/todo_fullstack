import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Next.js router
const mockRouter = {
  push: vi.fn(),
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

// Mock CSS modules
vi.mock('@/styles/Modal.module.css', () => ({
  default: {
    modalBackdrop: 'modalBackdrop',
    modalContent: 'modalContent',
    title: 'title',
    input: 'input',
    buttonGroup: 'buttonGroup',
    saveButton: 'saveButton',
    cancelButton: 'cancelButton',
  },
}))

// Mock axios
vi.mock('axios')

// Mock environment variables
process.env.JWT_SECRET = 'test-secret'
process.env.DB_HOST = 'localhost'
process.env.DB_PORT = '3306'
process.env.DB_USER = 'test'
process.env.DB_PASSWORD = 'test'
process.env.DB_NAME = 'test_db'