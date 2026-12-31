import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { ClosetItem } from './types'

const add = vi.fn<(d: Record<string, unknown>) => Promise<string>>(() => Promise.resolve('id'))

vi.mock('@/data/firestore', () => ({
  useRepo: () => ({ items: [] as ClosetItem[], loading: false, add, update: vi.fn(), remove: vi.fn() }),
}))

import { Teile } from './Teile'

describe('<Teile> item form', () => {
  beforeEach(() => add.mockClear())

  it('saves multiple seasons as an array of canonical values', async () => {
    render(<Teile />)
    fireEvent.click(screen.getByRole('button', { name: /Item/ }))
    fireEvent.change(screen.getByPlaceholderText(/linen shirt/i), { target: { value: 'Beige shirt' } })
    fireEvent.click(screen.getByRole('button', { name: 'Spring' }))
    fireEvent.click(screen.getByRole('button', { name: 'Summer' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(add).toHaveBeenCalledTimes(1)
    expect(add.mock.calls[0][0]).toMatchObject({ name: 'Beige shirt', seasons: ['Frühling', 'Sommer'] })
  })

  it('does not save when Enter is pressed in a text field', () => {
    render(<Teile />)
    fireEvent.click(screen.getByRole('button', { name: /Item/ }))
    const nameInput = screen.getByPlaceholderText(/linen shirt/i)
    fireEvent.change(nameInput, { target: { value: 'Beige shirt' } })
    fireEvent.keyDown(nameInput, { key: 'Enter', code: 'Enter' })
    expect(add).not.toHaveBeenCalled()
  })
})
