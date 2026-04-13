'use client'
import { useCallback, useEffect, useState } from 'react'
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
  const [ countries, setCountries ] = useState<Country[]>([])
  const [ searchData, setSearchData ] = useState<(Country | GeoEntity)[]>([])
  const [ searchEntity, setSearchEntity ] = useState<(Country | GeoEntity)>()
  const [ isTourLoading, setIsTourLoading ] = useState(false)
  const [ tours, setTours ] = useState<{ country: Country, hotel: Hotel, price: PriceOffer }[]>([])
  const [ toursError, setToursError ] = useState<string>('')
  const [ retryCount, setRetryCount ] = useState(1)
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

  const getPrices = useCallback(async (token: string) => {

    const fetchPrices = async () => {
      let request_count = 0
      while (request_count < MAX_PRICES_REQUEST) {
        request_count++
        setRetryCount(request_count)
        try {
          const { prices } = await API.getSearchPrices(token) as GetSearchPricesResponse

          const tours_new = await Promise.all(Object.values(prices).map(async price => {
            const hotel = await dispatch(getHotel({
              hotelId: price.hotelID as string,
              countryId: selectedCountry.id,
            })).unwrap()

            return {
              country: selectedCountry,
              price,
              hotel
            }
          }))

          setTours(tours_new)
          setToursError('')
          return
        } catch (e: unknown) {
          const error = e as ErrorResponse
          if ('error' in error) {
            const msg = `${ error.code }: ${ error.message }`
            if (request_count < MAX_PRICES_REQUEST) {
              await new Promise(resolve => setTimeout(resolve, 2000))
              continue
            }
            setRetryCount(1)
            setToursError(msg)
          } else {
            setToursError('Unexpected Error')
          }
        }
      }
    }

    await fetchPrices()
    setIsTourLoading(false)
  }, [ dispatch, selectedCountry ])

  const handlePrices = useCallback(async () =>  {
    if (!searchEntity) return
    setIsTourLoading(true)
    const { token, waitUntil } = await API.startSearchPrices(searchEntity!.id as string)
    const currentDte = new Date().getTime()
    const timeDiff = new Date(waitUntil).getTime() - currentDte

    if (timeDiff <= 0) {
      await getPrices(token)
    } else {
      setTimeout(() => getPrices(token), timeDiff)
    }
  }, [ searchEntity, getPrices ])

  useEffect(() => {
    void getCountries()
  }, [ getCountries ])

  useEffect(() => {
    window.addEventListener('keydown', ({ key }) => {
      if (key === 'Enter') void handlePrices()
    })

    return () => {
      window.removeEventListener('keydown', handlePrices)
    }
  }, [ handlePrices ])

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
          const country = countries.find(({ id }) => id === item.countryId) as Country
          dispatch(setCountry(country))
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
        isDisabled={ isSearchLoading || searchValue === '' }
        onClick={ handlePrices }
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
