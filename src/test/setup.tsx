import React, { type ReactNode } from 'react'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
})

vi.mock('next/image', () => ({
  default: ({ src = '', alt = '', ...props }: { src?: string | { src?: string }, alt?: string } & Record<string, unknown>) => {
    const resolvedSrc = typeof src === 'string' ? src : (src?.src ?? '')
    return React.createElement('img', { src: resolvedSrc, alt, ...props })
  }
}))

vi.mock('next/link', () => ({
  default: ({ href = '', children, ...props }: { href?: string, children?: ReactNode } & Record<string, unknown>) => {
    return React.createElement('a', { href, ...props }, children)
  }
}))

vi.mock('next/font/google', () => ({
  Roboto: () => ({
    className: 'mock-roboto'
  })
}))
