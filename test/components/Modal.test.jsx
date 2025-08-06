import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Modal from '@/pages/components/Modal'

describe('Modal Component', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onSave: vi.fn(),
    initialValue: 'Test task'
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should not render when isOpen is false', () => {
    render(<Modal {...defaultProps} isOpen={false} />)
    
    expect(screen.queryByText('Edit Task')).not.toBeInTheDocument()
  })

  it('should render when isOpen is true', () => {
    render(<Modal {...defaultProps} />)
    
    expect(screen.getByText('Edit Task')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Test task')).toBeInTheDocument()
    expect(screen.getByText('Save')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('should display initial value in input', () => {
    render(<Modal {...defaultProps} initialValue="Custom task" />)
    
    const input = screen.getByDisplayValue('Custom task')
    expect(input).toBeInTheDocument()
  })

  it('should call onClose when Cancel button is clicked', () => {
    const onClose = vi.fn()
    render(<Modal {...defaultProps} onClose={onClose} />)
    
    const cancelButton = screen.getByText('Cancel')
    fireEvent.click(cancelButton)
    
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('should call onSave with input value when Save button is clicked', () => {
    const onSave = vi.fn()
    render(<Modal {...defaultProps} onSave={onSave} />)
    
    const input = screen.getByDisplayValue('Test task')
    const saveButton = screen.getByText('Save')
    
    // Change the input value
    fireEvent.change(input, { target: { value: 'Updated task' } })
    fireEvent.click(saveButton)
    
    expect(onSave).toHaveBeenCalledWith('Updated task')
  })

  it('should save current input value even if not changed', () => {
    const onSave = vi.fn()
    render(<Modal {...defaultProps} onSave={onSave} />)
    
    const saveButton = screen.getByText('Save')
    fireEvent.click(saveButton)
    
    expect(onSave).toHaveBeenCalledWith('Test task')
  })

  it('should have proper CSS classes applied', () => {
    render(<Modal {...defaultProps} />)
    
    // Check if modal elements have the expected structure
    const modalBackdrop = screen.getByText('Edit Task').closest('div').parentElement
    expect(modalBackdrop).toHaveClass('modalBackdrop')
    
    const input = screen.getByDisplayValue('Test task')
    expect(input).toHaveClass('input')
    expect(input).toHaveAttribute('id', 'taskInput')
  })
})