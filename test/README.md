# Testing Setup with Vitest

This project uses [Vitest](https://vitest.dev/) for testing React components, API routes, and utility functions.

## Test Structure

```
test/
├── api/                 # API route tests
│   ├── getTodos.test.js
│   └── login.test.js
├── components/          # React component tests
│   └── Modal.test.jsx
├── context/            # Context provider tests
│   └── AuthContext.test.jsx
├── lib/                # Utility function tests
│   └── db.test.js
├── middleware/         # Middleware tests
│   └── auth.test.js
├── setup.js           # Test configuration
└── README.md          # This file
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests once (CI mode)
```bash
npm run test:run
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with UI
```bash
npm run test:ui
```

### Run tests with coverage
```bash
npm run test:coverage
```

## Test Features

### ✅ API Route Testing
- Tests HTTP methods and status codes
- Database interaction mocking
- Error handling verification
- Request/response validation

### ✅ React Component Testing
- Component rendering
- User interactions
- Props validation
- CSS class verification
- Event handling

### ✅ Context Provider Testing
- State management
- Hook functionality
- Side effects (API calls, routing)
- Provider/consumer patterns

### ✅ Middleware Testing
- Authentication logic
- JWT token validation
- Error responses
- Request/response flow

### ✅ Utility Function Testing
- Database connection setup
- Configuration validation
- Module exports

## Test Configuration

### Key Features:
- **JSX Support**: Files with JSX use `.jsx` extension
- **Mock Setup**: Automatic mocking of external dependencies
- **Environment**: Tests run in jsdom environment
- **Globals**: Testing utilities available globally
- **Path Aliases**: `@/` alias resolves to project root

### Mocked Dependencies:
- `next/router` - Router functionality
- `axios` - HTTP client
- `mysql2/promise` - Database connections
- `jsonwebtoken` - JWT operations
- `bcryptjs` - Password hashing
- CSS modules - Style imports

## Writing New Tests

### API Route Test Example:
```javascript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import handler from '@/pages/api/your-endpoint'

vi.mock('@/lib/db', () => ({
  default: { query: vi.fn() }
}))

describe('/api/your-endpoint', () => {
  let req, res

  beforeEach(() => {
    req = { method: 'POST', body: {} }
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    }
    vi.clearAllMocks()
  })

  it('should handle requests correctly', async () => {
    await handler(req, res)
    expect(res.status).toHaveBeenCalledWith(200)
  })
})
```

### React Component Test Example:
```javascript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import YourComponent from '@/path/to/YourComponent'

describe('YourComponent', () => {
  it('should render correctly', () => {
    render(<YourComponent prop="value" />)
    expect(screen.getByText('Expected Text')).toBeInTheDocument()
  })

  it('should handle user interactions', () => {
    const mockHandler = vi.fn()
    render(<YourComponent onClick={mockHandler} />)
    
    fireEvent.click(screen.getByRole('button'))
    expect(mockHandler).toHaveBeenCalled()
  })
})
```

## Coverage

To generate test coverage reports:
```bash
npm run test:coverage
```

This will create a coverage report showing:
- Line coverage
- Function coverage
- Branch coverage
- Statement coverage

## Best Practices

1. **Mock External Dependencies**: Always mock database, API calls, and third-party services
2. **Test User Behavior**: Focus on what users do, not implementation details
3. **Descriptive Test Names**: Use clear, descriptive test descriptions
4. **Setup and Teardown**: Use `beforeEach`/`afterEach` for test isolation
5. **Async Testing**: Use `async/await` and `waitFor` for asynchronous operations
6. **Error Cases**: Always test both success and error scenarios