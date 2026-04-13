import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { Country, Hotel } from '@/type'
import { API } from '@/api/apiWrapper'
import { RootState } from '@/store'

interface TourState {
  selectedCountry: Country
  hotels: Hotel[]
}

const initialState: TourState = {
  selectedCountry: {} as Country,
  hotels: [],
}

export const fetchHotels = createAsyncThunk(
  'hotels/fetch',
  async (id: string, { rejectWithValue }) => {
    try {
      const hotels = await API.getHotels(id)
      return Object.values(hotels)
    } catch (error: unknown) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to search hotels'
      )
    }
  }
)

export const getHotel = createAsyncThunk(
  'hotel/get',
  async (
    { hotelId, countryId }: { hotelId: string; countryId: string },
    { getState, dispatch, rejectWithValue }
  ) => {
    try {
      const { tour } = getState() as RootState

      const existingHotel = tour.hotels.find(h => String(h.id) === hotelId)
      if (existingHotel) {
        return existingHotel
      }

      const result = await dispatch(fetchHotels(countryId)).unwrap()

      const hotel = result.find((h: Hotel) => String(h.id) === hotelId)
      if (hotel) {
        return hotel
      }

      return rejectWithValue({
        id: 0,
        name: 'No name',
        img: '',
        cityId: 0,
        cityName: 'No City',
        countryId: '0',
        countryName: 'No Country'
      })
    } catch (error: unknown) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to get hotel'
      )
    }
  }
)

const hotelsSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    setCountry: (state, action: PayloadAction<Country>) => {
      state.selectedCountry = action.payload
    },
    clearState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, () => {})
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.hotels = action.payload
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        console.error('Error fetching hotels:', action.payload)
      })
  }
})

export const {
  setCountry,
  clearState,
} = hotelsSlice.actions

export default hotelsSlice.reducer
