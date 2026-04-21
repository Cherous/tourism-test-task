import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import RootLayout, { metadata } from '@/app/layout'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/store/provider', () => ({
  default: ({ children }: { children: ReactNode }) => <>{ children }</>
}))

describe('RootLayout', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('renders the shared page chrome and children', () => {
    const { container } = render(
      <RootLayout>
        <div>page content</div>
      </RootLayout>
    )

    expect(metadata.title).toBe('Tourism test task')
    expect(screen.getByText('page content')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/')
    expect(screen.getByAltText('logo')).toHaveAttribute('src', '/logo.png')
    expect(container.querySelector('footer')).toBeInTheDocument()
  })
})
