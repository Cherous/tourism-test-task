import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/button'
import { describe, expect, it, vi } from 'vitest'

describe('Button', () => {
  it('renders its content and handles clicks', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()

    render(<Button onClick={ onClick }>Знайти</Button>)

    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Знайти' })).toHaveClass('button--block')
  })

  it('applies disabled and non-block styles', () => {
    render(
      <Button
        isBlock={ false }
        isDisabled
      >
        Disabled
      </Button>
    )

    const button = screen.getByRole('button', { name: 'Disabled' })

    expect(button).toBeDisabled()
    expect(button).not.toHaveClass('button--block')
    expect(button).toHaveClass('button--disabled')
  })
})
