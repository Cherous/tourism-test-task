'use client'
import { useCallback, useEffect, useState } from 'react'
import { API } from '@/api/apiWrapper'
import { Country, ErrorResponse, GeoEntity, GetSearchPricesResponse, PriceOffer } from '@/type'
import { Button, Input, List } from '@/components'

const MAX_PRICES_REQUEST = 3

export default function Home() {
  const [ isSearchLoading, setIsSearchLoading ] = useState(false)
  const [ isSearchList, setIsSearchList ] = useState(false)
  const [ searchValue, setSearchValue ] = useState('')
  const [ searchData, setSearchData ] = useState<(Country | GeoEntity)[]>([])
  const [ searchEntity, setSearchEntity ] = useState<(Country | GeoEntity)>()
  const [ isPricesLoading, setIsPricesLoading ] = useState(false)
  const [ pricesError, setPricesError ] = useState<string>('')
  const [ pricesData, setPricesData ] = useState<null | PriceOffer[]>(null)
  const [ retryCount, setRetryCount ] = useState(1)

  const getCountries = useCallback(async () => {
    try {
      setIsSearchLoading(true)
      const countries = await API.getCountries()
      setSearchData(Object.values(countries))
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
          setPricesData(Object.values(prices))
          setPricesError('')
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
            setPricesError(msg)
          } else {
            setPricesError('Unexpected Error')
          }
        }
      }
    }

    await fetchPrices()
    setIsPricesLoading(false)
  }, [])

  const handlePrices = useCallback(async () =>  {
    if (!searchEntity) return
    setIsPricesLoading(true)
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

  const renderInput = () => {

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
      }

      return <List
        isOpen={ isSearchList }
        data={ searchData }
        onItem={ item => handleItem(item) }
      />
    }

    return isSearchList ? renderData() : <></>
  }

  const renderPricesLoading = () => {
    const renderRequestCounter = () => <>Спроба { retryCount }/{ MAX_PRICES_REQUEST }</>
    return <div className='p-t-lg p-b-md text-color-green text-align-center'>
      Loading... { retryCount > 1 ? renderRequestCounter() : <></> }
    </div>
  }

  const renderPrices = () => {
    if (pricesError) return <div className='p-t-lg p-b-md text-color-red text-align-center'>{ pricesError }</div>
    if (pricesData) {
      if (pricesData.length > 0) {
        return pricesData.map((price: PriceOffer) => {
          return <div key={ price.id }>
            { price.id }
          </div>
        })
      } else return <div className='p-t-lg p-b-md text-color-blue text-align-center'>Пошук за заданими критеріями не дав результатів</div>
    }
  }

  return <>
    <h2>Форма пошуку турів</h2>
    { renderInput() }
    { isSearchLoading ? 'Loading...' : renderList() }
    <Button
      isDisabled={ isSearchLoading || searchValue === '' }
      onClick={ handlePrices }
    >
       Знайти
    </Button>
    { isPricesLoading ? renderPricesLoading() : renderPrices() }
  </>
}
