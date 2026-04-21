'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { API } from '@/api/apiWrapper'
import { Country, ErrorResponse, GeoEntity, GetSearchPricesResponse, PriceOffer, Hotel } from '@/type'
import { Button, Input, List, Tour } from '@/components'
import { useAppDispatch, useAppSelector } from '@/store'
import { getHotel, setCountry } from '@/store/slices/tour'

const MAX_PRICES_REQUEST = 3

export default function Home() {
  const [ isSearchLoading, setIsSearchLoading ] = useState(false)
  const [ isSearchList, setIsSearchList ] = useState(false)
  const [ searchValue, setSearchValue ] = useState('')
  const [ searchToken, setSearchToken ] = useState('')
  const [ countries, setCountries ] = useState<Country[]>([])
  const [ searchData, setSearchData ] = useState<(Country | GeoEntity)[]>([])
  const [ searchEntity, setSearchEntity ] = useState<(Country | GeoEntity)>()
  const [ isTourLoading, setIsTourLoading ] = useState(false)
  const [ isSearchDisabled, setIsSearchDisabled ] = useState(false)
  const [ tours, setTours ] = useState<{ country: Country, hotel: Hotel, price: PriceOffer }[]>([])
  const [ toursError, setToursError ] = useState<string>('')
  const [ retryCount, setRetryCount ] = useState(1)
  const searchTimeoutRef = useRef<number | null>(null)
  const activeSearchIdRef = useRef(0)
  const searchTokenRef = useRef('')
  const dispatch = useAppDispatch()
  const { selectedCountry } = useAppSelector(state => state.tour)

  const getCountries = useCallback(async () => {
    try {
      setIsSearchLoading(true)
      const response = Object.values(await API.getCountries())
      setSearchData(response)
      setCountries(response)
    } finally {
      setIsSearchLoading(false)
    }
  }, [])

  const searchGeo = useCallback(async (value: string) => {
    setIsSearchLoading(true)
    const geo = await API.searchGeo(value)
    setSearchData(Object.values(geo))
    setIsSearchLoading(false)
  }, [])

  const clearSearchTimeout = useCallback(() => {
    if (!searchTimeoutRef.current) return
    window.clearTimeout(searchTimeoutRef.current)
    searchTimeoutRef.current = null
  }, [])

  const getErrorMessage = (error: unknown) => {
    const response = error as Partial<ErrorResponse>
    return response?.error ? `${ response.code }: ${ response.message }` : 'Unexpected Error'
  }

  const getPrices = useCallback(async (token: string, searchId: number, country: Country) => {
    let requestCount = 0

    try {
      while (requestCount < MAX_PRICES_REQUEST && searchId === activeSearchIdRef.current) {
        requestCount++
        setRetryCount(requestCount)

        try {
          const { prices } = await API.getSearchPrices(token) as GetSearchPricesResponse

          if (searchId !== activeSearchIdRef.current || searchTokenRef.current !== token) return

          const toursNew = await Promise.all(Object.values(prices).map(async price => {
            const hotel = await dispatch(getHotel({
              hotelId: price.hotelID as string,
              countryId: country.id,
            })).unwrap()

            return {
              country,
              price,
              hotel
            }
          }))

          toursNew.sort((a, b) => a.price.amount - b.price.amount)

          if (searchId !== activeSearchIdRef.current || searchTokenRef.current !== token) return

          setTours(toursNew)
          setToursError('')
          return
        } catch (e: unknown) {
          if (searchId !== activeSearchIdRef.current || searchTokenRef.current !== token) return

          const error = e as ErrorResponse
          if ('error' in error) {
            if (error.code === 425 && requestCount < MAX_PRICES_REQUEST) {
              await new Promise(resolve => setTimeout(resolve, 2000))
              continue
            }

            setRetryCount(1)
            setToursError(`${ error.code }: ${ error.message }`)
            return
          }

          setRetryCount(1)
          setToursError('Unexpected Error')
          return
        }
      }
    } finally {
      if (searchId !== activeSearchIdRef.current || searchTokenRef.current !== token) return

      searchTokenRef.current = ''
      setSearchToken('')
      setIsTourLoading(false)
    }
  }, [ dispatch ])

  const handleSearchTours = useCallback(async () => {
    if (!searchEntity || !selectedCountry.id) return

    const nextSearchId = activeSearchIdRef.current + 1
    const previousToken = searchToken || searchTokenRef.current

    activeSearchIdRef.current = nextSearchId
    clearSearchTimeout()
    setIsSearchDisabled(true)
    setIsTourLoading(true)
    setRetryCount(1)
    setTours([])
    setToursError('')

    try {
      if (previousToken) {
        await API.stopSearchPrices(previousToken)
      }

      if (activeSearchIdRef.current !== nextSearchId) return

      searchTokenRef.current = ''
      setSearchToken('')

      const { token, waitUntil } = await API.startSearchPrices(searchEntity.id as string)

      if (activeSearchIdRef.current !== nextSearchId) {
        await API.stopSearchPrices(token)
        return
      }

      searchTokenRef.current = token
      setSearchToken(token)

      const timeDiff = new Date(waitUntil).getTime() - Date.now()

      if (timeDiff <= 0) {
        void getPrices(token, nextSearchId, selectedCountry)
      } else {
        searchTimeoutRef.current = window.setTimeout(() => {
          searchTimeoutRef.current = null
          void getPrices(token, nextSearchId, selectedCountry)
        }, timeDiff)
      }
    } catch (error: unknown) {
      if (activeSearchIdRef.current !== nextSearchId) return

      searchTokenRef.current = ''
      setSearchToken('')
      setIsTourLoading(false)
      setToursError(getErrorMessage(error))
    } finally {
      if (activeSearchIdRef.current === nextSearchId) {
        setIsSearchDisabled(false)
      }
    }
  }, [ clearSearchTimeout, getPrices, searchEntity, searchToken, selectedCountry ])

  useEffect(() => {
    void getCountries()
  }, [ getCountries ])

  useEffect(() => {
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Enter') void handleSearchTours()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [ handleSearchTours ])

  useEffect(() => {
    return () => {
      activeSearchIdRef.current += 1
      clearSearchTimeout()
    }
  }, [ clearSearchTimeout ])

  const renderSearch = () => {

    const handleInput = async (changedValue: string): Promise<void> => {
      setSearchValue(changedValue)
      return changedValue === '' ? await getCountries() : await searchGeo(changedValue)
    }

    const handleClean = () => {
      setSearchValue('')
      void getCountries()
    }

    return <Input
      value={ searchValue }
      placeholder='Пошук'
      isDisabled={ isSearchLoading }
      onChange={ handleInput }
      onFocus={ () => setIsSearchList(true) }
      onClean={ handleClean }
    />
  }

  const renderList = () => {

    const renderData = () => {

      const handleItem = async (item: Country | GeoEntity) => {
        setIsSearchList(false)
        setSearchValue(item.name)
        setSearchEntity(item)
        if (item.id) {
          dispatch(setCountry(item as Country))
        } else if ('countryId' in item) {
          const country = countries.find(({ id }) => id === item.countryId)
          dispatch(setCountry(country!))
        }
      }

      return <List
        isOpen={ isSearchList }
        data={ searchData }
        onItem={ item => handleItem(item) }
      />
    }

    return isSearchList ? renderData() : <></>
  }

  const renderToursLoading = () => {
    const renderRequestCounter = () => <>Спроба { retryCount }/{ MAX_PRICES_REQUEST }</>
    return <div className='p-t-lg p-b-md text-color-green text-align-center'>
      Loading... { retryCount > 1 ? renderRequestCounter() : <></> }
    </div>
  }

  const renderTours = () => {

    if (toursError) return <div className='p-t-lg p-b-md text-color-red text-align-center'>{ toursError }</div>
    if (tours.length > 0) {
      return <div className='row'>
        { tours.map(({ country, price, hotel }) => {
          return <div
            key={ price.id }
            className='col-6 sm:col-12 m-b-lg'
          >
            <Tour
              isLink
              country={ country }
              price={ price }
              hotel={ hotel }
            />
          </div>
        }) }
      </div>
    } else return <div className='p-b-md text-color-blue text-align-center'>Пошук за заданими критеріями не дав результатів</div>
  }

  return <>
    <section className='bg-white p-lg m-x-lg '>
      <h2 className='text-align-center m-b-lg'>Форма пошуку турів</h2>
      { renderSearch() }
      { isSearchLoading ? 'Loading...' : renderList() }
      <Button
        isDisabled={ isSearchDisabled || searchValue === '' }
        onClick={ handleSearchTours }
      >
        Знайти
      </Button>
    </section>
    <br/>
    <br/>
    <div>
      { isTourLoading ? renderToursLoading() : renderTours() }
    </div>
  </>
}
