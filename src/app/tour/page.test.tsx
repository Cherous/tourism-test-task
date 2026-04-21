import { render, screen, waitFor } from '@testing-library/react'
import Page from '@/app/tour/page'
import { API } from '@/api/apiWrapper'
import { useSearchParams } from 'next/navigation'
import { useAppSelector } from '@/store'
import { country, hotelWithDetails, price } from '@/test/fixtures'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({
  useSearchParams: vi.fn()
}))

vi.mock('@/api/apiWrapper', () => ({
  API: {
    getPrice: vi.fn(),
    getHotel: vi.fn()
  }
}))

vi.mock('@/store', () => ({
  useAppSelector: vi.fn()
}))

describe('Tour details page', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useSearchParams).mockReturnValue({
      get: (key: string) => {
        if (key === 'priceId') return price.id
        if (key === 'hotelId') return String(hotelWithDetails.id)
        return null
      }
    } as ReturnType<typeof useSearchParams>)
    vi.mocked(useAppSelector).mockImplementation((selector) => selector({
      tour: {
        selectedCountry: country
      }
    }))
    vi.mocked(API.getPrice).mockResolvedValue(price)
    vi.mocked(API.getHotel).mockResolvedValue(hotelWithDetails)
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('loads the requested price and hotel details', async () => {
    render(<Page />)

    expect(screen.getByText('Loading...')).toBeInTheDocument()

    await waitFor(() => {
      expect(API.getPrice).toHaveBeenCalledWith(price.id)
      expect(API.getHotel).toHaveBeenCalledWith(hotelWithDetails.id)
    })

    expect(screen.getByText(hotelWithDetails.name)).toBeInTheDocument()
    expect(screen.getByText(`${ country.name }, ${ hotelWithDetails.cityName }`)).toBeInTheDocument()
    expect(screen.getByText(hotelWithDetails.description)).toBeInTheDocument()
  })
})
