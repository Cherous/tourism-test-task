import { render, screen } from '@testing-library/react'
import { Tour } from '@/components/tour'
import { country, hotel, hotelWithDetails, price } from '@/test/fixtures'
import { describe, expect, it } from 'vitest'

describe('Tour', () => {
  it('renders the formatted tour card details and link', () => {
    render(
      <Tour
        isLink
        country={ country }
        price={ price }
        hotel={ hotelWithDetails }
      />
    )

    expect(screen.getByText(hotelWithDetails.name)).toBeInTheDocument()
    expect(screen.getByText('30.04.2026')).toBeInTheDocument()
    expect(screen.getByText('1800 usd')).toBeInTheDocument()
    expect(screen.getByText('WI-FI')).toBeInTheDocument()
    expect(screen.getByText('Прання')).toBeInTheDocument()
    expect(screen.queryByText('Аквапарк')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Відкрити ціну' })).toHaveAttribute('href', '/tour?priceId=price-1&hotelId=1')
  })

  it('omits optional sections when details are not provided', () => {
    render(
      <Tour
        country={ country }
        price={ price }
        hotel={ hotel }
      />
    )

    expect(screen.queryByRole('link', { name: 'Відкрити ціну' })).not.toBeInTheDocument()
    expect(screen.queryByText('WI-FI')).not.toBeInTheDocument()
  })
})
