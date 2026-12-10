import React from 'react'
import { render } from '@testing-library/react'
import ReactModal from 'react-modal'
import { Settings } from 'react-feather'
import { screen, waitFor, within } from '@testing-library/react'
import cn from 'classnames'
import userEvent from '@testing-library/user-event'

import { Overlay } from '../../src'

import styles from '../../src/components/Overlay.module.css'
import iconStyles from '../../src/components/Icon.module.css'

const title = 'Modal Title'
const icon = Settings
const content = <div>Content</div>
const onClose = jest.fn()

describe('Overlay', () => {
  beforeAll(() => {
    ReactModal.setAppElement('body')
  })

  it('Renders all expected components', () => {
    render(
      <Overlay isOpen onClose={onClose} title={title} icon={icon}>
        {content}
      </Overlay>,
    )

    const overlayWrapper = screen.getByTestId('overlay-wrapper')
    const header = within(overlayWrapper).getByTestId('overlay-header')
    const headerIcon = within(header).getByTestId('overlay-header-icon').querySelector('svg') as SVGElement
    const headerTitle = within(header).getByTestId('overlay-header-title')
    const headerCancelButton = within(header).getByTestId('overlay-header-cancel-button')
    const overlayContent = within(overlayWrapper).getByTestId('overlay-content')

    expect(overlayWrapper).toHaveClass(cn(styles.wrapper, styles.normal))
    expect(header).toHaveClass(styles.header)
    expect(headerIcon).toHaveClass(styles.icon)
    expect(headerIcon).toHaveClass(iconStyles.medium)
    expect(headerIcon).toHaveAttribute('aria-hidden', 'true')
    expect(headerTitle).toHaveClass(styles.title)
    expect(headerCancelButton).toHaveClass(styles.close)
    expect(overlayContent).toHaveClass(styles.content)
    expect(overlayContent).toHaveClass(styles.content)
    expect(overlayContent).toHaveTextContent('Content')
  })

  it('Renders fullscreen wrapper', () => {
    render(
      <Overlay isOpen onClose={onClose} title={title} icon={icon} contentWidth="fullscreen">
        {content}
      </Overlay>,
    )

    expect(screen.getByTestId('overlay-wrapper')).toHaveClass(cn(styles.wrapper, styles.fullscreen))
  })

  it('uses the backdrop class and preserves custom overlay and content styles', () => {
    render(
      <Overlay isOpen title={title} overlayClassName="custom-backdrop" style={{ overlay: { opacity: 0.8 }, content: { color: 'red' } }} />,
    )

    const dialog = screen.getByRole('dialog', { name: title })
    expect(dialog.parentElement).toHaveClass(styles.backdrop, 'custom-backdrop')
    expect(dialog.parentElement).toHaveStyle({ opacity: '0.8' })
    expect(dialog).toHaveStyle({ color: 'red' })
  })

  it('preserves custom backdrop transition classes and styles', async () => {
    render(
      <Overlay
        isOpen
        title={title}
        overlayClassName={{ base: 'custom-base', afterOpen: 'custom-open', beforeClose: 'custom-close' }}
        style={{ overlay: { backgroundColor: 'red' } }}
      />,
    )

    const backdrop = screen.getByRole('dialog', { name: title }).parentElement
    expect(backdrop).toHaveClass(styles.backdrop, 'custom-base')
    await waitFor(() => expect(backdrop).toHaveClass('custom-open'))
    expect(backdrop).toHaveStyle({ backgroundColor: 'red' })
  })

  it('Does not render anything when isOpen is false', () => {
    render(
      <Overlay isOpen={false} onClose={onClose} title={title} icon={icon}>
        {content}
      </Overlay>,
    )

    expect(screen.queryByTestId('overlay-wrapper')).not.toBeInTheDocument()
  })

  it('Can be closed via top-right cancel button', async () => {
    render(
      <Overlay isOpen onClose={onClose} title={title} icon={icon}>
        {content}
      </Overlay>,
    )

    const closeButton = screen.getByTestId('overlay-header-cancel-button')

    expect(onClose).toHaveBeenCalledTimes(0)

    await userEvent.click(closeButton)

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
