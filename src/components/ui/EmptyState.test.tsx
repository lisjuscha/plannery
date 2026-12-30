import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EmptyState } from './EmptyState'

describe('<EmptyState>', () => {
  it('renders the title and hint', () => {
    render(<EmptyState title="Nothing here" hint="Add your first item" />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.getByText('Add your first item')).toBeInTheDocument()
  })

  it('works without a hint', () => {
    render(<EmptyState title="Empty" />)
    expect(screen.getByText('Empty')).toBeInTheDocument()
  })
})
