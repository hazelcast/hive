import React from 'react'

const toCssVarName = (token: string) => `--hive-${token.replace(/([A-Z])/g, '-$1').toLowerCase()}`

const readCssVar = (token: string) => getComputedStyle(document.documentElement).getPropertyValue(toCssVarName(token)).trim()

const legacyTokens = [
  'colorPrimaryLight',
  'colorPrimary',
  'colorPrimaryDark',
  'colorNeutralWhite',
  'colorNeutralGray',
  'colorNeutralGrayDarker',
  'colorNeutral',
  'colorNeutralLight',
  'colorNeutralLighter',
  'colorSuccess',
  'colorSuccessLight',
  'colorSuccessDark',
  'colorSuccessDarkest',
  'colorInfo',
  'colorInfoLight',
  'colorInfoDark',
  'colorInfoDarkest',
  'colorWarning',
  'colorWarningLight',
  'colorWarningDark',
  'colorWarningDarkest',
  'colorError',
  'colorErrorLight',
  'colorErrorDark',
  'colorText',
  'colorTextSecondary',
  'colorTextSubdued',
  'colorOverlayBackground',
  'colorAccessibilityOutline',
  'colorBrand',
  'colorBrandText',
  'colorShadow',
  'colorMenuDark',
  'colorAuthSecondary',
  'colorBrandPrimary',
  'colorBrandSecondary',
  'colorBrandAccent',
  'colorBrandOcean',
  'colorBrandRaspberry',
  'colorBrandCarrot',
  'colorBrandBlueberry',
]

const cellStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderBottom: '1px solid #eee',
  verticalAlign: 'middle',
  width: '50%',
}

const Swatch = ({ name, value }: { name: string; value: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
    <div
      style={{
        width: 36,
        height: 36,
        borderRadius: 4,
        background: value,
        border: '1px solid rgba(0,0,0,0.1)',
        flex: '0 0 auto',
      }}
    />
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: 'monospace', fontSize: 'var(--hive-font-size-body-smaller)' }}>{name}</div>
      <div style={{ fontFamily: 'monospace', fontSize: 'var(--hive-font-size-body-tiny)', color: 'var(--hive-color-text-subdued-v4)' }}>
        {value}
      </div>
    </div>
  </div>
)

export const ColorComparison = () => (
  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
    <thead>
      <tr>
        <th style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid #ddd' }}>Legacy</th>
        <th style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid #ddd' }}>Current (OKLCH)</th>
      </tr>
    </thead>
    <tbody>
      {legacyTokens.map((legacy) => {
        const current = `${legacy}V4`
        const currentValue = readCssVar(current)
        return (
          <tr key={legacy}>
            <td style={cellStyle}>
              <Swatch name={legacy} value={readCssVar(legacy)} />
            </td>
            <td style={cellStyle}>
              {currentValue ? (
                <Swatch name={current} value={currentValue} />
              ) : (
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 'var(--hive-font-size-body-smaller)',
                    color: 'var(--hive-color-text-subdued-v4)',
                  }}
                >
                  No new value
                </span>
              )}
            </td>
          </tr>
        )
      })}
    </tbody>
  </table>
)
