import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Page } from './Page'

describe('<Page>', () => {
  it('renders the title, subtitle and action', () => {
    render(
      <Page title="My Title" subtitle="My subtitle" action={<button>Add</button>}>
        <p>body</p>
      </Page>,
    )
    expect(screen.getByRole('heading', { name: 'My Title' })).toBeInTheDocument()
    expect(screen.getByText('My subtitle')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.getByText('body')).toBeInTheDocument()
  })

  it('omits the subtitle when not provided', () => {
    render(<Page title="Only Title" />)
    expect(screen.getByRole('heading', { name: 'Only Title' })).toBeInTheDocument()
  })
})
