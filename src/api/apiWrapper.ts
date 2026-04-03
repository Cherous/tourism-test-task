'use client'

import * as mockedAPI from '@/api/api'
import { Country, GeoEntity, Hotel, PriceOffer } from '@/type'

const parseResponse = async <T>(responsePromise: Promise<Response>): Promise<T> => {
  const response = await responsePromise
  return response.ok ? response.json() : Promise.reject(response.statusText)
}

const getCountries = async (): Promise<Record<string, Country>> => {
  return parseResponse(mockedAPI.getCountries())
}

const searchGeo = async (string: string = ''): Promise<Record<string | number, GeoEntity>> => {
  return parseResponse(mockedAPI.searchGeo(string))
}

const startSearchPrices = async (countryID: string): Promise<any> => {
  return parseResponse(mockedAPI.startSearchPrices(countryID))
}

const getSearchPrices = async (token: string): Promise<any> => {
  return parseResponse(mockedAPI.getSearchPrices(token))
}

const stopSearchPrices = async (token: string): Promise<any> => {
  return parseResponse(mockedAPI.stopSearchPrices(token))
}

const getHotels = async (countryID: string): Promise<Record<number, Hotel>> => {
  return parseResponse(mockedAPI.getHotels(countryID))
}

const getHotel = async (hotelId: number): Promise<Hotel> => {
  return parseResponse(mockedAPI.getHotel(hotelId))
}

const getPrice = async (priceId: string): Promise<PriceOffer> => {
  return parseResponse(mockedAPI.getPrice(priceId))
}

export const API = {
  getCountries,
  searchGeo,
  startSearchPrices,
  getSearchPrices,
  stopSearchPrices,
  getHotels,
  getHotel,
  getPrice
}
