import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { List } from '@/components/list'
import { country, hotel } from '@/test/fixtures'
import { describe, expect, it, vi } from 'vitest'

describe('List', () => {
  it('renders country and hotel items and notifies when an item is clicked', async () => {
    const onItem = vi.fn()
    const user = userEvent.setup()

    render(
      <List
        isOpen
        data={ [ country, { ...hotel, type: 'hotel' as const } ] }
        onItem={ onItem }
      />
    )

    await user.click(screen.getByText(country.name))
    await user.click(screen.getByText(hotel.name))

    expect(screen.getByAltText(country.name)).toBeInTheDocument()
    expect(onItem).toHaveBeenNthCalledWith(1, country)
    expect(onItem).toHaveBeenNthCalledWith(2, { ...hotel, type: 'hotel' })
    expect(document.querySelector('.list')).toHaveClass('is-open')
  })

  it('renders the empty state when there are no results', () => {
    render(
      <List
        isOpen={ false }
        data={ [] }
        onItem={ vi.fn() }
      />
    )

    expect(screen.getByText('Результати пошуку порожні')).toBeInTheDocument()
  })
})
