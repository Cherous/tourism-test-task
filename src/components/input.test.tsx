import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '@/components/input'
import { describe, expect, it, vi } from 'vitest'

describe('Input', () => {
  it('emits changes, focuses, and clears the value', async () => {
    const onChange = vi.fn()
    const onFocus = vi.fn()
    const onClean = vi.fn()
    const user = userEvent.setup()

    render(
      <Input
        value='Єгипет'
        placeholder='Пошук'
        onChange={ onChange }
        onFocus={ onFocus }
        onClean={ onClean }
      />
    )

    const input = screen.getByPlaceholderText('Пошук')

    await user.click(input)
    fireEvent.change(input, { target: { value: 'Туреччина' } })
    await user.click(screen.getByText('×'))

    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('Туреччина')
    expect(onClean).toHaveBeenCalledTimes(1)
  })

  it('ignores change events while disabled', () => {
    const onChange = vi.fn()

    render(
      <Input
        value='locked'
        placeholder='Пошук'
        isDisabled
        onChange={ onChange }
      />
    )

    fireEvent.change(screen.getByPlaceholderText('Пошук'), { target: { value: 'new value' } })

    expect(onChange).not.toHaveBeenCalled()
  })
})
