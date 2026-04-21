import type { Country, Hotel, PriceOffer } from '@/type'

export const country: Country = {
  id: '43',
  name: 'Єгипет',
  flag: 'https://flagcdn.com/w40/eg.png'
}

export const hotel: Hotel = {
  id: 1,
  name: 'Budget Hotel',
  img: 'https://example.com/budget.webp',
  cityId: 10,
  cityName: 'Хургада',
  countryId: '43',
  countryName: 'Єгипет'
}

export const secondHotel: Hotel = {
  id: 2,
  name: 'Luxury Hotel',
  img: 'https://example.com/luxury.webp',
  cityId: 11,
  cityName: 'Макаді Бей',
  countryId: '43',
  countryName: 'Єгипет'
}

export const hotelWithDetails: Hotel & {
  description: string
  services: { [key: string]: 'none' | 'yes' }
} = {
  ...hotel,
  description: 'Готель на березі моря',
  services: {
    wifi: 'yes',
    aquapark: 'none',
    tennis_court: 'yes',
    laundry: 'yes',
    parking: 'yes'
  }
}

export const price: PriceOffer = {
  id: 'price-1',
  amount: 1800,
  currency: 'usd',
  startDate: '2026-04-30',
  endDate: '2026-05-06',
  hotelID: '1'
}

export const secondPrice: PriceOffer = {
  id: 'price-2',
  amount: 2600,
  currency: 'usd',
  startDate: '2026-05-03',
  endDate: '2026-05-10',
  hotelID: '2'
}
