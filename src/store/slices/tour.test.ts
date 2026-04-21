import { configureStore } from '@reduxjs/toolkit'
import { API } from '@/api/apiWrapper'
import { country, hotel, secondHotel } from '@/test/fixtures'
import reducer, { clearState, fetchHotels, getHotel, setCountry } from '@/store/slices/tour'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/apiWrapper', () => ({
  API: {
    getHotels: vi.fn()
  }
}))

const createStore = (preloadedState?: {
  tour: ReturnType<typeof reducer>
}) => configureStore({
  reducer: {
    tour: reducer
  },
  preloadedState
})

describe('tour slice', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('sets and clears the selected country', () => {
    const withCountry = reducer(undefined, setCountry(country))
    const clearedState = reducer(withCountry, clearState())

    expect(withCountry.selectedCountry).toEqual(country)
    expect(clearedState).toEqual({
      selectedCountry: {},
      hotels: []
    })
  })

  it('stores hotels returned by fetchHotels', async () => {
    vi.mocked(API.getHotels).mockResolvedValue({
      [hotel.id]: hotel,
      [secondHotel.id]: secondHotel
    })

    const store = createStore()
    const action = await store.dispatch(fetchHotels(country.id))

    expect(action.type).toBe('hotels/fetch/fulfilled')
    expect(API.getHotels).toHaveBeenCalledWith(country.id)
    expect(store.getState().tour.hotels).toEqual([ hotel, secondHotel ])
  })

  it('returns a readable rejection payload when fetchHotels fails', async () => {
    vi.mocked(API.getHotels).mockRejectedValue(new Error('Network down'))

    const store = createStore()
    const action = await store.dispatch(fetchHotels(country.id))

    expect(action.type).toBe('hotels/fetch/rejected')
    expect(action.payload).toBe('Network down')
  })

  it('returns an already cached hotel without requesting hotels again', async () => {
    const store = createStore({
      tour: {
        selectedCountry: country,
        hotels: [ hotel ]
      }
    })

    await expect(store.dispatch(getHotel({
      hotelId: String(hotel.id),
      countryId: country.id
    })).unwrap()).resolves.toEqual(hotel)

    expect(API.getHotels).not.toHaveBeenCalled()
  })

  it('fetches hotels when the requested hotel is not cached', async () => {
    vi.mocked(API.getHotels).mockResolvedValue({
      [hotel.id]: hotel
    })

    const store = createStore()

    await expect(store.dispatch(getHotel({
      hotelId: String(hotel.id),
      countryId: country.id
    })).unwrap()).resolves.toEqual(hotel)

    expect(API.getHotels).toHaveBeenCalledWith(country.id)
  })

  it('rejects with the fallback hotel when no hotel matches the id', async () => {
    vi.mocked(API.getHotels).mockResolvedValue({
      [secondHotel.id]: secondHotel
    })

    const store = createStore()

    await expect(store.dispatch(getHotel({
      hotelId: String(hotel.id),
      countryId: country.id
    })).unwrap()).rejects.toEqual({
      id: 0,
      name: 'No name',
      img: '',
      cityId: 0,
      cityName: 'No City',
      countryId: '0',
      countryName: 'No Country'
    })
  })
})
