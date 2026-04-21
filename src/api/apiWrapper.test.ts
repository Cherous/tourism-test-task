import * as mockedAPI from '@/api/api'
import { describe, expect, it, beforeEach, vi } from 'vitest'
import { API } from '@/api/apiWrapper'
import { country, hotel, price } from '@/test/fixtures'

vi.mock('@/api/api', () => ({
  getCountries: vi.fn(),
  searchGeo: vi.fn(),
  getSearchPrices: vi.fn(),
  startSearchPrices: vi.fn(),
  stopSearchPrices: vi.fn(),
  getHotels: vi.fn(),
  getHotel: vi.fn(),
  getPrice: vi.fn()
}))

describe('API wrapper', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it.each([
    {
      name: 'getCountries',
      run: () => API.getCountries(),
      fn: mockedAPI.getCountries,
      args: [],
      body: { [country.id]: country }
    },
    {
      name: 'searchGeo',
      run: () => API.searchGeo('eg'),
      fn: mockedAPI.searchGeo,
      args: [ 'eg' ],
      body: { [country.id]: { ...country, type: 'country' } }
    },
    {
      name: 'getSearchPrices',
      run: () => API.getSearchPrices('token-1'),
      fn: mockedAPI.getSearchPrices,
      args: [ 'token-1' ],
      body: { prices: { [price.id]: price } }
    },
    {
      name: 'startSearchPrices',
      run: () => API.startSearchPrices(country.id),
      fn: mockedAPI.startSearchPrices,
      args: [ country.id ],
      body: { token: 'token-1', waitUntil: '2026-04-30T00:00:00.000Z' }
    },
    {
      name: 'stopSearchPrices',
      run: () => API.stopSearchPrices('token-1'),
      fn: mockedAPI.stopSearchPrices,
      args: [ 'token-1' ],
      body: { status: 'cancelled', message: 'Search stopped' }
    },
    {
      name: 'getHotels',
      run: () => API.getHotels(country.id),
      fn: mockedAPI.getHotels,
      args: [ country.id ],
      body: { [hotel.id]: hotel }
    },
    {
      name: 'getHotel',
      run: () => API.getHotel(hotel.id),
      fn: mockedAPI.getHotel,
      args: [ hotel.id ],
      body: hotel
    },
    {
      name: 'getPrice',
      run: () => API.getPrice(price.id),
      fn: mockedAPI.getPrice,
      args: [ price.id ],
      body: price
    }
  ])('returns parsed data for $name', async ({ run, fn, args, body }) => {
    vi.mocked(fn).mockResolvedValue(new Response(JSON.stringify(body)))

    await expect(run()).resolves.toEqual(body)
    expect(fn).toHaveBeenCalledWith(...args)
  })

  it('throws the parsed error payload when the request rejects', async () => {
    const error = {
      code: 404,
      error: true,
      message: 'Search with this token was not found.'
    }

    vi.mocked(mockedAPI.getSearchPrices).mockRejectedValue(new Response(JSON.stringify(error), { status: 404 }))

    await expect(API.getSearchPrices('missing-token')).rejects.toEqual(error)
  })
})
