import React, { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Toast, ToastProvider, ToastViewport } from '../../src/components/Toast'

describe('Toast viewport', () => {
  it('preserves the viewport ref and custom class while supporting keyboard navigation', async () => {
    const ref = createRef<HTMLOListElement>()
    render(
      <ToastProvider>
        <Toast content="Saved" duration={Infinity} />
        <ToastViewport ref={ref} className="custom-viewport" />
      </ToastProvider>,
    )

    const viewport = screen.getByRole('list')
    expect(ref.current).toBe(viewport)
    expect(viewport).toHaveClass('custom-viewport')
    fireEvent.keyDown(document, { code: 'F8', key: 'F8' })
    expect(viewport).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('listitem')).toHaveFocus()
  })
})
