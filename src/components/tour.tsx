'use client'
import './tour.scss'
import { Country, Hotel, PriceOffer } from '@/type'
import Image from 'next/image'
import Link from 'next/link'
import { MdOutlineWifi, MdSportsTennis, MdLocalParking, MdLocalLaundryService, MdWater } from 'react-icons/md'

interface IProps {
	country: Country
	price: PriceOffer
	hotel: Hotel & { description?: string, services?: { [key: string]: 'none' | 'yes' } }
	isLink?: boolean
}

export const Tour = ({ country, price, hotel, isLink = false }: IProps) => {

  const dateFormat = (value: string) => {
    const date = new Date(value)
	  const month = date.getMonth() + 1
    return `${ date.getDate() }.${ String(month).length > 1 ? month : '0'+month }.${ date.getFullYear() }`
  }

  const renderServices = (services: { [key: string]: 'none' | 'yes' }) => {

	  const renderService = (service: string) => {
      if (services[service] === 'yes') {
        if (service === 'aquapark') {
          return <><MdWater/>Аквапарк</>
        } else if (service === 'laundry') {
	        return <><MdLocalLaundryService/>Прання</>
        } else if (service === 'parking') {
		      return <><MdLocalParking/>Парковка</>
	      } else if (service === 'tennis_court') {
		      return <><MdSportsTennis/>Теніс</>
	      } else if (service === 'wifi') {
		      return <><MdOutlineWifi/>WI-FI</>
	      }
      }
	  }

    return <div className='card__services m-b-md'>
      { Object.keys(services).map(service => {
	      return <div
		      key={ service }
		      className='card__services-item p-r-md'
	      >
		      { renderService(service) }
        </div>
      }) }
    </div>
  }

  return (
    <div className='card'>
	    <div className='card__decoration'></div>
	    <div className='card__content p-md text-color-black'>
		    <Image
			    className='card__item card__img'
			    src={ hotel.img }
			    alt={ hotel.name }
			    width={ 400 }
			    height={ 300 }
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
		    { hotel.description ? <div className='card__description text-size-md p-y-md m-y-sm'>
			    { hotel.description }
        </div>:  <></> }

		    { hotel.services ? renderServices(hotel.services) : <></> }

		    <div className='card__item card__date text-size-lg m-t-md'>
			    { dateFormat(price.startDate) }
		    </div>

		    <div className='card__item card__currency text-weight-bold text-size-lg p-t-sm'>
			    { price.amount } { price.currency }
		    </div>
		    { isLink ? <Link
			    className='card__item card__link text-color-blue m-t-md'
			    href={ `/tour?priceId=${ price.id }&hotelId=${ hotel.id }` }
		    >
			    Відкрити ціну
		    </Link> : <></> }
	    </div>
    </div>
  )
}
