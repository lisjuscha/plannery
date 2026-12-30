import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { Sidequest } from './types'

const SAMPLE: Sidequest[] = [
  { id: '1', title: 'Skydiving', type: 'sidequest', status: 'idea' } as Sidequest,
  { id: '2', title: 'Quantum computing', type: 'curiosity', status: 'done' } as Sidequest,
]

// Replace the Firestore repo with fixed data so the page renders deterministically.
vi.mock('@/data/firestore', () => ({
  useRepo: () => ({ items: SAMPLE, loading: false, add: vi.fn(), update: vi.fn(), remove: vi.fn() }),
}))

import { SidequestsPage } from './SidequestsPage'

describe('<SidequestsPage>', () => {
  it('lists both entries and filters by type', () => {
    render(<SidequestsPage />)
    expect(screen.getByText('Skydiving')).toBeInTheDocument()
    expect(screen.getByText('Quantum computing')).toBeInTheDocument()

    // Click the "Curiosity" type chip -> only the curiosity entry remains.
    fireEvent.click(screen.getByRole('button', { name: 'Curiosity' }))
    expect(screen.queryByText('Skydiving')).not.toBeInTheDocument()
    expect(screen.getByText('Quantum computing')).toBeInTheDocument()
  })

  it('filters by status', () => {
    render(<SidequestsPage />)
    fireEvent.click(screen.getByRole('button', { name: 'Idea' }))
    expect(screen.getByText('Skydiving')).toBeInTheDocument()
    expect(screen.queryByText('Quantum computing')).not.toBeInTheDocument()
  })
})
