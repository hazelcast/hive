import React, { ReactNode } from 'react'
import { ChevronDown, X } from 'react-feather'
import { components as rsComponents } from 'react-select'
import cn from 'classnames'

import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { TruncatedText } from '../TruncatedText'
import { SelectFieldOption } from './helpers'

import styles from './Common.module.css'

const DropdownIndicator: typeof rsComponents.DropdownIndicator = ({ selectProps }) => (
  <Icon
    icon={ChevronDown}
    ariaHidden
    size="small"
    className={cn(styles.chevron, { [styles.open]: selectProps.menuIsOpen, [styles.disabled]: selectProps.isDisabled })}
  />
)

// innerProps set event handling
const ClearIndicator: typeof rsComponents.ClearIndicator = ({ innerProps }) => (
  // Visually impaired people will use the keyboard (backspace) to remove the value. We do not want to confuse them by allowing to focus this button.

  // @ts-ignore
  <IconButton {...innerProps} icon={X} ariaHidden variant="ghost" size="small" className={styles.clear} tabIndex={-1} />
)

const Input: typeof rsComponents.Input = (innerProps) => {
  // autoComplete='off' is hard-coded inside SelectField, but doesn't work in Chrome.
  // Having an invalid value hard-coded disabled it in all browsers.
  const props = {
    ...innerProps,
    autoComplete: 'chrome-off',
  }
  return <rsComponents.Input {...props} />
}

export type RenderMenuFooterFunction = () => ReactNode

const isRenderMenuFooterFunction = (fn: object): fn is RenderMenuFooterFunction => typeof fn === 'function'

const MenuList: typeof rsComponents.MenuList = (props) => {
  // @ts-ignore
  const { renderMenuFooter } = props.selectProps
  return (
    <>
      <rsComponents.MenuList {...props} />
      {}
      {isRenderMenuFooterFunction(renderMenuFooter) && renderMenuFooter()}
    </>
  )
}

const ValueContainer: typeof rsComponents.ValueContainer = (props) => (
  <div className={cn(props.className, styles.valueContainer)}>
    <TruncatedText text={props.children as string} />
    <span className={cn(styles.trailingNote, `${props.selectProps.classNamePrefix || ''}__trailing-note`)}>
      {(props as unknown as { data: SelectFieldOption<string> }).data?.trailingNote}
    </span>
  </div>
)

const Option: typeof rsComponents.Option = (props) => (
  <rsComponents.Option {...props}>
    <ValueContainer {...props} className={`${props.selectProps.classNamePrefix || ''}__value-container`}>
      {props.label}
    </ValueContainer>
  </rsComponents.Option>
)

export const NativeTooltipOption: typeof rsComponents.Option = (props) => (
  <rsComponents.Option {...props} innerProps={{ ...props.innerProps, title: props.label }}>
    <div className={cn(styles.valueContainer, `${props.selectProps.classNamePrefix || ''}__value-container`)}>
      <span className={styles.nativeOptionLabel}>{props.children}</span>
      <span className={cn(styles.trailingNote, `${props.selectProps.classNamePrefix || ''}__trailing-note`)}>
        {(props.data as SelectFieldOption<unknown>).trailingNote}
      </span>
    </div>
  </rsComponents.Option>
)

// @ts-ignore
const IndicatorSeparator: typeof rsComponents.IndicatorSeparator = () => null

const SingleValue: typeof rsComponents.SingleValue = ({ children, ...props }) => (
  <rsComponents.SingleValue {...props}>
    <ValueContainer {...props}>{children}</ValueContainer>
  </rsComponents.SingleValue>
)

const components: Partial<typeof rsComponents> = {
  DropdownIndicator,
  ClearIndicator,
  Input,
  MenuList,
  IndicatorSeparator,
  Option,
  SingleValue,
}

export { components }
