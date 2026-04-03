'use client'
import Image from 'next/image'
import { type Country, type GeoEntity } from '@/type'
import { MdHotel, MdLocationCity } from 'react-icons/md'
import './list.scss'

interface IProps {
	isOpen: boolean
	data: (Country | GeoEntity)[]
	onItem: (item: Country | GeoEntity) => void
}

export const List = ({ isOpen, data = [], onItem }: IProps) => {

  const renderItem = (item: Country | GeoEntity) => {

    const renderImage = () => {
      if ('flag' in item) {
        return <Image
          src={ item.flag }
          alt={ item.name }
          width={ 20 }
          height={ 13 }
        />
      } else if ('type' in item) {
        if (item.type === 'hotel') return <MdHotel />
        else if (item.type === 'city') return <MdLocationCity />
        else return <></>
      }
    }

    return <div
      key={ item.id }
      className='list__item'
      onClick={ () => onItem(item) }
    >
	    { renderImage() } <span>{ item.name }</span>
    </div>
  }

  const renderEmptyState = () => <div className='list__empty'>Результати пошуку порожні</div>

  return <div className={ `list ${ isOpen ? 'is-open': '' }` }>
	  { data.length > 0 ?  data.map(item => renderItem(item)) : renderEmptyState() }
  </div>
}
