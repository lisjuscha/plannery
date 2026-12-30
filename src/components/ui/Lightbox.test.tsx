import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Lightbox } from './Lightbox'

describe('<Lightbox>', () => {
  it('renders the image', () => {
    render(<Lightbox src="data:image/png;base64,AAAA" alt="photo" onClose={() => {}} />)
    const img = screen.getByRole('img') as HTMLImageElement
    expect(img.src).toContain('data:image/png')
  })

  it('calls onClose on overlay click', () => {
    const onClose = vi.fn()
    render(<Lightbox src="data:x" onClose={onClose} />)
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose on Escape', () => {
    const onClose = vi.fn()
    render(<Lightbox src="data:x" onClose={onClose} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
