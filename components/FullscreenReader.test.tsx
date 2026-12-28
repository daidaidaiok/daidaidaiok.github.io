import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FullscreenReader from './FullscreenReader'

const originalRequestFullscreen = HTMLElement.prototype.requestFullscreen
const originalExitFullscreen = Document.prototype.exitFullscreen
const originalFullscreenElement = Object.getOwnPropertyDescriptor(document, 'fullscreenElement')

afterEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
    configurable: true,
    writable: true,
    value: originalRequestFullscreen,
  })
  Object.defineProperty(Document.prototype, 'exitFullscreen', {
    configurable: true,
    writable: true,
    value: originalExitFullscreen,
  })
  if (originalFullscreenElement) {
    Object.defineProperty(document, 'fullscreenElement', originalFullscreenElement)
  } else {
    Reflect.deleteProperty(document, 'fullscreenElement')
  }
  vi.restoreAllMocks()
})

describe('FullscreenReader', () => {
  it('shows a pointer cursor on the fullscreen toggle', () => {
    render(<FullscreenReader>阅读内容</FullscreenReader>)

    expect(screen.getByRole('button', { name: '全屏阅读' })).toHaveClass('cursor-pointer')
  })

  it('shows an inline alert when requestFullscreen is rejected while keeping content readable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      configurable: true,
      writable: true,
      value: vi.fn().mockRejectedValue(new Error('denied')),
    })

    render(<FullscreenReader>阅读内容</FullscreenReader>)
    fireEvent.click(screen.getByRole('button', { name: '全屏阅读' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('无法进入全屏模式')
    expect(screen.getByText('阅读内容')).toBeInTheDocument()
  })

  it('shows an inline alert when the fullscreen API is unavailable', async () => {
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      configurable: true,
      writable: true,
      value: undefined,
    })

    render(<FullscreenReader>阅读内容</FullscreenReader>)
    fireEvent.click(screen.getByRole('button', { name: '全屏阅读' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('当前浏览器不支持全屏阅读')
    expect(screen.getByText('阅读内容')).toBeInTheDocument()
  })

  it('clears the error when a subsequent fullscreen toggle succeeds', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const requestFullscreen = vi
      .fn()
      .mockRejectedValueOnce(new Error('denied'))
      .mockResolvedValueOnce(undefined)
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      configurable: true,
      writable: true,
      value: requestFullscreen,
    })

    render(<FullscreenReader>阅读内容</FullscreenReader>)
    const button = screen.getByRole('button', { name: '全屏阅读' })

    fireEvent.click(button)
    expect(await screen.findByRole('alert')).toBeInTheDocument()

    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  it('shows an inline alert when exitFullscreen is unavailable or fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<FullscreenReader>阅读内容</FullscreenReader>)
    const readerEl = container.firstElementChild

    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => readerEl,
    })
    Object.defineProperty(Document.prototype, 'exitFullscreen', {
      configurable: true,
      writable: true,
      value: undefined,
    })

    const button = screen.getByRole('button', { name: '全屏阅读' })
    fireEvent.click(button)
    expect(await screen.findByRole('alert')).toHaveTextContent('当前浏览器不支持退出全屏')

    Object.defineProperty(Document.prototype, 'exitFullscreen', {
      configurable: true,
      writable: true,
      value: vi.fn().mockRejectedValue(new Error('exit failed')),
    })
    fireEvent.click(button)
    expect(await screen.findByRole('alert')).toHaveTextContent('退出全屏失败')
  })
})
