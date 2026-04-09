'use client'
import './tour.scss'
import { Country, GeoEntity, Hotel, PriceOffer } from '@/type'
import Image from 'next/image'
import Link from 'next/link'

interface IProps {
	country: Country | GeoEntity
	price: PriceOffer
	hotel: Hotel
}

export const Tour = ({ country, price, hotel }: IProps) => {

  const dateFormat = (value: string) => {
    const date = new Date(value)
	  const month = date.getMonth() + 1
    return `${ date.getDate() }.${ String(month).length > 1 ? month : '0'+month }.${ date.getFullYear() }`
  }

  return (
    <div className='card'>
	    <div className='card__decoration'></div>
	    <div className='card__content p-md'>
		    <Image
			    className='card__item card__img'
			    src={ hotel.img }
			    alt={ hotel.name }
			    width={ 306 }
			    height={ 229 }
			    loading='eager'
		    />

		    <div className='card__item card__hotel text-weight-bold text-size-xl p-y-md'>
			    { hotel.name }
		    </div>
		    <div className='card__item card__place'>
			    <Image
				    className='m-r-xs'
				    src={ country.flag }
				    alt={ country.name }
				    width={ 24 }
				    height={ 16 }
				    loading='eager'
			    />
			    { country.name }, { hotel.cityName }
		    </div>
		    <div className='card__item card__date text-size-lg m-t-md'>
			    { dateFormat(price.startDate) }
		    </div>
		    <div className='card__item card__currency text-weight-bold text-size-lg p-y-sm'>
			    { price.amount } { price.currency }
		    </div>
		    <Link
			    href='/'
			    className='card__item card__link text-color-blue'
		    >
			    Відкрити ціну
		    </Link>
	    </div>
    </div>
  )
}
