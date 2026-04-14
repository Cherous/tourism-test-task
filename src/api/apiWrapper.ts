'use client'
import * as mockedAPI from '@/api/api'
import {
  CountriesMap,
  GeoResponse,
  GetSearchPricesResponse,
  StartSearchResponse,
  StopSearchResponse,
  HotelsMap,
  Hotel,
  ErrorResponse,
  PriceOffer
} from '@/type'

export class API {

  private static async errorWrap<T>(response: Promise<Response>): Promise<T> {
    try {
      const res = await response
      return Object(res).json()
    } catch (error: unknown) {
      throw await Object(error as ErrorResponse).json()
    }
  }

  public static async getCountries(): Promise<CountriesMap> {
    return this.errorWrap<CountriesMap>(mockedAPI.getCountries())
  }

  public static async searchGeo(value: string = ''): Promise<GeoResponse> {
    return this.errorWrap<GeoResponse>(mockedAPI.searchGeo(value))
  }

  public static async getSearchPrices(token: string): Promise<GetSearchPricesResponse> {
    return this.errorWrap<GetSearchPricesResponse>(mockedAPI.getSearchPrices(token))
  }

  public static async startSearchPrices(countryID: string): Promise<StartSearchResponse> {
    return this.errorWrap<StartSearchResponse>(mockedAPI.startSearchPrices(countryID))
  }

  public static async stopSearchPrices(token: string): Promise<StopSearchResponse> {
    return this.errorWrap<StopSearchResponse>(mockedAPI.stopSearchPrices(token))
  }

  public static async getHotels(countryID: string | number): Promise<HotelsMap> {
    return this.errorWrap<HotelsMap>(mockedAPI.getHotels(countryID))
  }

  public static async getHotel(hotelId: string): Promise<Hotel> {
    return this.errorWrap<Hotel>(mockedAPI.getHotel(hotelId))
  }

  public static async getPrice(priceId: string): Promise<PriceOffer> {
    return this.errorWrap<PriceOffer>(mockedAPI.getPrice(priceId))
  }
}
