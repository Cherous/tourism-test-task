'use client'
import { useCallback, useEffect, useState } from 'react'
import { API } from '@/api/apiWrapper'
import { type Country, type GeoEntity } from '@/type'
import { Button, Input, List } from '@/components'

export default function Home() {
  const [ isLoading, setIsLoading ] = useState(false)
  const [ isList, setIsList ] = useState(false)
  const [ search, setSearch ] = useState('')
  const [ data, setData ] = useState<(Country | GeoEntity)[]>([])

  const getCountries = useCallback(async () => {
    try {
      setIsLoading(true)
      const countries = await API.getCountries()
      setData(Object.values(countries))
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const searchGeo = useCallback(async (value: string) => {
    try {
      setIsLoading(true)
      const geo = await API.searchGeo(value)
      setData(Object.values(geo))
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleSearch = useCallback(() => console.log('handleSearch'), [])

  useEffect(() => {
    void getCountries()
  }, [ getCountries ])

  useEffect(() => {
    window.addEventListener('keydown', ({ key }) => {
      if (key === 'Enter') handleSearch()
    })

    return () => {
      window.removeEventListener('keydown', handleSearch)
    }
  }, [ handleSearch ])

  const renderInput = () => {

    const handleInput = async (changedValue: string): Promise<void> => {
      setSearch(changedValue)
      return changedValue === '' ? void getCountries() : void searchGeo(changedValue)
    }

    const handleClean = () => {
      setSearch('')
      void getCountries()
    }

    return <Input
      value={ search }
      placeholder='Пошук'
      isDisabled={ isLoading }
      onChange={ handleInput }
      onFocus={ () => setIsList(true) }
      onClean={ handleClean }
    />
  }

  const renderLoading = () => <div>Loading...</div>

  const renderList = () => {

    const renderData = () => {
      const handleItem = (item: Country | GeoEntity) => {
        setIsList(false)
        setSearch(item.name)
      }

      return <List
        isOpen={ isList }
        data={ data }
        onItem={ item => handleItem(item) }
      />
    }

    return isList ? renderData() : <></>
  }

  return <>
    <h2>Форма пошуку турів</h2>
    { renderInput() }
    { isLoading ? renderLoading() : renderList() }
    <Button
      isDisabled={ isLoading }
      onClick={ handleSearch }
    >
       Знайти
    </Button>
  </>
}
