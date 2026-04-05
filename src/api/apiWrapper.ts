'use client'

import * as mockedAPI from '@/api/api'
import {
  Country,
  ErrorResponse,
  GeoEntity,
  GetSearchPricesResponse,
  Hotel,
  PriceOffer,
  StartSearchResponse
} from '@/type'

export const API = {
  getCountries: async (): Promise<Record<string, Country>> => {
    return (await mockedAPI.getCountries()).json()
  },
  searchGeo: async (string: string = ''): Promise<Record<string | number, GeoEntity>> => {
    return (await mockedAPI.searchGeo(string)).json()
  },
  startSearchPrices: async (countryID: string): Promise<StartSearchResponse> => {
    return (await mockedAPI.startSearchPrices(countryID)).json()
  },
  getSearchPrices: async (token: string): Promise<GetSearchPricesResponse | ErrorResponse> => {
    try {
      return (await (mockedAPI.getSearchPrices(token))).json()
    } catch (e: unknown) {
      throw await (e as ErrorResponse).json()
    }
  },
  stopSearchPrices: async (token: string): Promise<any> => {
    return (await mockedAPI.stopSearchPrices(token)).json()
  },
  getHotels: async (countryID: string): Promise<Record<number, Hotel>> => {
    return (await mockedAPI.getHotels(countryID)).json()
  },
  getHotel: async (hotelId: number): Promise<Hotel> => {
    return (await mockedAPI.getHotel(hotelId)).json()
  },
  getPrice: async (priceId: string): Promise<PriceOffer> => {
    return (await mockedAPI.getPrice(priceId)).json()
  }
}
