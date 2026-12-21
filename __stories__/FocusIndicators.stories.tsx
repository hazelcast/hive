import React from 'react'
import { Meta, StoryObj } from '@storybook/react-webpack5'
import { expect, userEvent, within } from 'storybook/test'

import { Button, Checkbox, SelectField, TextArea, TextField } from '../src'
import { AutocompleteField } from '../src/components/AutocompleteField'
import textFieldStyles from '../src/components/TextField.module.css'

const options = [{ label: 'One', value: 'one' }]

const FocusExamples = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
    {(['light', 'dark'] as const).map((scheme) => (
      <section
        key={scheme}
        aria-label={`${scheme} theme`}
        style={{
          colorScheme: scheme,
          background: 'var(--hive-color-neutral-white-v4)',
          color: 'var(--hive-color-text-v4)',
          padding: 24,
          width: 300,
          display: 'grid',
          gap: 20,
        }}
      >
        <strong>{scheme === 'light' ? 'Light' : 'Dark'} theme</strong>
        <span data-test="focus-color" style={{ color: 'var(--hive-color-accessibility-outline)' }} />
        <span data-test="error-color" style={{ color: 'var(--hive-color-error-v4)' }} />
        <Button>Action</Button>
        <Checkbox name={`${scheme}-checkbox`} label="Checked checkbox" checked error="Required" onChange={() => undefined} />
        <TextField
          name={`${scheme}-text`}
          label="Text field"
          error="Required"
          inputClassName={textFieldStyles.focus}
          onChange={() => undefined}
        />
        <SelectField
          name={`${scheme}-select`}
          label="Select field"
          error="Required"
          options={options}
          value={null}
          onChange={() => undefined}
          menuPortalTarget="self"
        />
        <AutocompleteField
          name={`${scheme}-autocomplete`}
          label="Autocomplete"
          error="Required"
          options={options}
          onChange={() => undefined}
          menuPortalTarget="self"
        />
      </section>
    ))}
  </div>
)

const meta: Meta = {
  title: 'Visual Style/Focus indicators',
  component: FocusExamples,
  parameters: {
    docs: {
      description: {
        component:
          'Keyboard focus uses the theme-aware purple accessibility outline token. Invalid controls keep their error border while focused.',
      },
    },
  },
}

export default meta

export const KeyboardFocus: StoryObj = {
  play: async ({ canvasElement }) => {
    const document = canvasElement.ownerDocument
    const view = document.defaultView
    if (!view) throw new Error('Focus examples require a browser window')
    const forcedColors = view.matchMedia('(forced-colors: active)').matches

    for (const scheme of ['light', 'dark']) {
      const section = within(canvasElement).getByRole('region', { name: `${scheme} theme` })
      const elements = within(section)
      const focusProbe = section.querySelector('[data-test="focus-color"]')
      const errorProbe = section.querySelector('[data-test="error-color"]')
      if (!focusProbe || !errorProbe) throw new Error('Missing focus color probes')
      const focusColor = view.getComputedStyle(focusProbe).color
      const errorColor = view.getComputedStyle(errorProbe).color

      const input = elements.getByRole('textbox', { name: 'Text field' })
      input.focus()
      expect(input).toHaveFocus()
      const border = input.nextElementSibling
      if (!border) throw new Error('Missing text-field border')
      if (forcedColors) {
        expect(view.getComputedStyle(input).outlineStyle).toBe('solid')
      } else {
        expect(view.getComputedStyle(border).boxShadow).toContain(focusColor)
        expect(view.getComputedStyle(border).borderColor).toBe(errorColor)
      }

      for (const [label, className] of [
        ['select', 'hz-select-field__control'],
        ['Autocomplete', 'hz-autocomplete-field__control'],
      ]) {
        await userEvent.tab()
        const field = elements.getByRole('combobox', { name: label })
        expect(field).toHaveFocus()
        const control = field.closest(`.${className}`)
        if (!control) throw new Error(`Missing ${label} control`)
        if (forcedColors) {
          expect(view.getComputedStyle(control).outlineStyle).toBe('solid')
        } else {
          expect(view.getComputedStyle(control).boxShadow).toContain(focusColor)
          expect(view.getComputedStyle(control).borderColor).toBe(errorColor)
        }
        await userEvent.keyboard('{ArrowDown}')
        expect(field).toHaveAttribute('aria-expanded', 'true')
        if (forcedColors) {
          expect(view.getComputedStyle(control).outlineStyle).toBe('solid')
        } else {
          expect(view.getComputedStyle(control).boxShadow).toContain(focusColor)
          expect(view.getComputedStyle(control).borderColor).toBe(errorColor)
        }
        await userEvent.keyboard('{Escape}')
      }
    }
  },
}

export const ValidFields: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <section
          key={scheme}
          aria-label={`${scheme} theme`}
          style={{ colorScheme: scheme, background: 'var(--hive-color-neutral-white-v4)', padding: 24, width: 300 }}
        >
          <span data-test="focus-color" style={{ color: 'var(--hive-color-accessibility-outline)' }} />
          <span data-test="border-color" style={{ color: 'var(--hive-color-border-v4)' }} />
          <TextField name={`${scheme}-text`} label="Text field" onChange={() => undefined} />
          <TextArea name={`${scheme}-textarea`} label="Text area" onChange={() => undefined} />
          <SelectField
            name={`${scheme}-select`}
            label="Select field"
            options={options}
            value={null}
            onChange={() => undefined}
            menuPortalTarget="self"
          />
          <AutocompleteField
            name={`${scheme}-autocomplete`}
            label="Autocomplete"
            options={options}
            onChange={() => undefined}
            menuPortalTarget="self"
          />
        </section>
      ))}
    </div>
  ),
}
