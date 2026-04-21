import { Button, Input, List, Tour } from '@/components'
import { describe, expect, it } from 'vitest'

describe('components barrel', () => {
  it('re-exports the shared UI components', () => {
    expect(Button).toBeDefined()
    expect(Input).toBeDefined()
    expect(List).toBeDefined()
    expect(Tour).toBeDefined()
  })
})
