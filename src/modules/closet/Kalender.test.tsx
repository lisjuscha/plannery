import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { todayKey } from '@/lib/date'
import type { Outfit } from './types'

const update = vi.fn()
const OUTFITS: Outfit[] = [{ id: 'o1', name: 'Office look', itemIds: ['a'] } as Outfit]

vi.mock('@/data/firestore', () => ({
  useRepo: () => ({ items: OUTFITS, loading: false, add: vi.fn(), update, remove: vi.fn() }),
}))

import { Kalender } from './Kalender'

describe('<Kalender>', () => {
  it('plans an outfit onto the tapped day', () => {
    render(<Kalender />)
    const today = new Date()
    const dayCell = screen.getByRole('button', { name: new RegExp(`^${today.getDate()}`) })
    fireEvent.click(dayCell)

    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'o1' } })
    fireEvent.click(screen.getByRole('button', { name: /Plan|Einplanen/ }))

    expect(update).toHaveBeenCalledWith('o1', { date: todayKey() })
  })
})
