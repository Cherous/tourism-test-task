'use client'
import { ReactNode, MouseEvent } from 'react'
import './button.scss'

interface IProps {
	children: ReactNode;
	isBlock?: boolean;
	isDisabled?: boolean;
	onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export const Button = ({ children, onClick, isBlock = true, isDisabled = false }: IProps) => {
  const classNames = `button ${ isBlock ? 'button--block' : '' } ${ isDisabled ? 'button--disabled' : '' }`

  return (
    <button
      disabled={ isDisabled }
      className={ classNames }
      onClick={ onClick }
    >
      { children }
    </button>
  )
}
