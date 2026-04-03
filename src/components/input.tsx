'use client'
import { ChangeEvent } from 'react'
import './input.scss'

interface IProps {
	value: string;
	placeholder: string;
	isDisabled?: boolean;
	onChange: (value: string) => void;
	onFocus?: () => void;
	onClean?: () => void;
}

export const Input = ({ value, placeholder, isDisabled, onChange, onFocus, onClean }: IProps) => {

  const renderClean = () => {
	  return <div
		  className='input__clean'
		  onClick={ onClean }
	  >
		  &times;
	  </div>
  }

  const handleChange = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => {
    if (isDisabled) return
    onChange(value)
  }

  return (
    <div className='input'>
      <input
        value={ value }
        placeholder={ placeholder }
        className='input__control'
        onChange={ handleChange }
        onFocus={ onFocus }
      />
      { value ? renderClean() : <></> }
    </div>
  )
}
