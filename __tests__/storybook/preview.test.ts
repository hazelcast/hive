import '../../.storybook/preview'

describe('Storybook preview color scheme', () => {
  let frame: HTMLIFrameElement
  const postMessage = jest.fn()

  beforeEach(() => {
    frame = document.createElement('iframe')
    document.body.append(frame)
    if (!frame.contentWindow) throw new Error('Expected a preview iframe window')
    jest.spyOn(frame.contentWindow, 'postMessage').mockImplementation(postMessage)
    document.documentElement.style.colorScheme = 'light'
  })

  afterEach(() => {
    frame.remove()
  })

  it.each(['dark', 'light'])('applies and forwards %s mode to embedded previews', (scheme) => {
    window.dispatchEvent(
      new MessageEvent('message', {
        source: window.parent,
        origin: window.location.origin,
        data: { type: 'hive/color-scheme', scheme },
      }),
    )

    expect(document.documentElement.style.colorScheme).toBe(scheme)
    expect(postMessage).toHaveBeenCalledWith({ type: 'hive/color-scheme', scheme }, window.location.origin)
  })

  it('does not forward untrusted or invalid theme messages', () => {
    for (const event of [
      { source: null, origin: window.location.origin, scheme: 'dark' },
      { source: window.parent, origin: 'https://example.invalid', scheme: 'dark' },
      { source: window.parent, origin: window.location.origin, scheme: 'invalid' },
    ]) {
      window.dispatchEvent(
        new MessageEvent('message', {
          source: event.source,
          origin: event.origin,
          data: { type: 'hive/color-scheme', scheme: event.scheme },
        }),
      )
    }

    expect(postMessage).not.toHaveBeenCalled()
    expect(document.documentElement.style.colorScheme).toBe('light')
  })
})
