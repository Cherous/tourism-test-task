import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from '@/app/page'
import { API } from '@/api/apiWrapper'
import { useAppDispatch, useAppSelector } from '@/store'
import { getHotel, setCountry } from '@/store/slices/tour'
import { country, hotel, price, secondHotel, secondPrice } from '@/test/fixtures'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/apiWrapper', () => ({
  API: {
    getCountries: vi.fn(),
    searchGeo: vi.fn(),
    getSearchPrices: vi.fn(),
    startSearchPrices: vi.fn(),
    stopSearchPrices: vi.fn()
  }
}))

vi.mock('@/store', () => ({
  useAppDispatch: vi.fn(),
  useAppSelector: vi.fn()
}))

vi.mock('@/store/slices/tour', () => ({
  getHotel: vi.fn((payload: { hotelId: string, countryId: string }) => ({
    type: 'tour/getHotel',
    payload
  })),
  setCountry: vi.fn((payload: unknown) => ({
    type: 'tour/setCountry',
    payload
  }))
}))

describe('Home page', () => {
  let dispatchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.resetAllMocks()

    const hotelsById = {
      '1': hotel,
      '2': secondHotel
    }

    dispatchMock = vi.fn((action: { type: string, payload?: { hotelId?: string } }) => {
      if (action.type === 'tour/getHotel') {
        return {
          unwrap: vi.fn().mockResolvedValue(hotelsById[action.payload?.hotelId ?? '1'])
        }
      }

      return action
    })

    vi.mocked(useAppDispatch).mockReturnValue(dispatchMock)
    vi.mocked(useAppSelector).mockImplementation((selector) => selector({
      tour: {
        selectedCountry: country
      }
    }))
    vi.mocked(API.getCountries).mockResolvedValue({
      [country.id]: country
    })
    vi.mocked(API.searchGeo).mockResolvedValue({
      [country.id]: {
        ...country,
        type: 'country'
      }
    })
    vi.mocked(API.startSearchPrices).mockResolvedValue({
      token: 'token-1',
      waitUntil: '2026-04-20T23:59:59.000Z'
    })
    vi.mocked(API.getSearchPrices).mockResolvedValue({
      prices: {
        [secondPrice.id]: secondPrice,
        [price.id]: price
      }
    })
    vi.mocked(API.stopSearchPrices).mockResolvedValue({
      status: 'cancelled',
      message: 'stopped'
    })
  })

  it('searches tours and renders them sorted by price', async () => {
    const user = userEvent.setup()

    render(<Home />)

    await waitFor(() => expect(API.getCountries).toHaveBeenCalledTimes(1))

    const input = screen.getByPlaceholderText('Пошук')

    await user.click(input)
    await user.type(input, 'eg')

    await waitFor(() => expect(API.searchGeo).toHaveBeenLastCalledWith('eg'))

    await user.click(screen.getByText(country.name))
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(setCountry).toHaveBeenCalledWith(expect.objectContaining({
      id: country.id,
      name: country.name
    }))
    expect(API.startSearchPrices).toHaveBeenCalledWith(country.id)

    await waitFor(() => expect(API.getSearchPrices).toHaveBeenCalledWith('token-1'))
    await waitFor(() => expect(screen.getByText('Budget Hotel')).toBeInTheDocument())

    const hotelNames = screen.getAllByText(/Hotel$/).map(element => element.textContent)
    const links = screen.getAllByRole('link', { name: 'Відкрити ціну' })

    expect(hotelNames).toEqual([ 'Budget Hotel', 'Luxury Hotel' ])
    expect(links[0]).toHaveAttribute('href', '/tour?priceId=price-1&hotelId=1')
    expect(links[1]).toHaveAttribute('href', '/tour?priceId=price-2&hotelId=2')
    expect(getHotel).toHaveBeenCalledTimes(2)
  })

  it('shows a readable error when starting a search fails', async () => {
    const user = userEvent.setup()

    vi.mocked(API.startSearchPrices).mockRejectedValue({
      code: 400,
      error: true,
      message: 'Country id is required param.'
    })

    render(<Home />)

    await waitFor(() => expect(API.getCountries).toHaveBeenCalledTimes(1))

    await user.click(screen.getByPlaceholderText('Пошук'))
    await user.click(screen.getByText(country.name))
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    await waitFor(() => {
      expect(screen.getByText('400: Country id is required param.')).toBeInTheDocument()
    })
  })
})
