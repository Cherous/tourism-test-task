import { persistor, store, useAppDispatch, useAppSelector } from '@/store'
import { describe, expect, it } from 'vitest'

describe('store bootstrap', () => {
  it('creates the persisted store and exports typed hooks', () => {
    expect(store.getState()).toHaveProperty('tour')
    expect(typeof store.dispatch).toBe('function')
    expect(typeof persistor.persist).toBe('function')
    expect(typeof useAppDispatch).toBe('function')
    expect(typeof useAppSelector).toBe('function')
  })
})
