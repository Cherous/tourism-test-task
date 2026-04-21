import { render, screen, waitFor } from '@testing-library/react'
import StoreProvider from '@/store/provider'
import { describe, expect, it } from 'vitest'

describe('StoreProvider', () => {
  it('renders children inside the Redux provider tree', async () => {
    render(
      <StoreProvider>
        <span>wrapped content</span>
      </StoreProvider>
    )

    await waitFor(() => {
      expect(screen.getByText('wrapped content')).toBeInTheDocument()
    })
  })
})
