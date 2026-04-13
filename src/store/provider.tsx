'use client'
import { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { store, persistor } from '@/store'

interface IProps {
	children: ReactNode;
}

export default function StoreProvider({ children }: IProps) {
  return (
    <Provider store={ store }>
	    <PersistGate
		    loading={ null }
		    persistor={ persistor }
	    >
        { children }
	    </PersistGate>
    </Provider>
  )
}
