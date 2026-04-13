'use client'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { API } from '@/api/apiWrapper'
import { Tour } from '@/components'
import { Hotel, PriceOffer } from '@/type'
import { useAppSelector } from '@/store'

export default function Page() {
  const searchParams = useSearchParams()
  const priceId = searchParams.get('priceId')
  const hotelId = searchParams.get('hotelId')
  const [ isLoading, setIsLoading ] = useState(true)
  const [ price, setPrice ] = useState<PriceOffer>({} as PriceOffer)
  const [ hotel, setHotel ] = useState<Hotel>({} as Hotel)
  const { selectedCountry } = useAppSelector(state => state.tour)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const priceResponse = await API.getPrice(priceId!)
      setPrice(priceResponse)
      const hotelResponse = await API.getHotel(Number(hotelId))
      setHotel(hotelResponse)
    } catch(e) {
      console.log(e)
    } finally {
      setIsLoading(false)
    }
  }, [ hotelId, priceId ])

  useEffect(() => {
    void fetchData()
  }, [ fetchData ])

  return (
    <div>
      { isLoading ? 'Loading...' : <Tour
        country={ selectedCountry }
        price={ price }
        hotel={ hotel }
      /> }
    </div>
  )
}
