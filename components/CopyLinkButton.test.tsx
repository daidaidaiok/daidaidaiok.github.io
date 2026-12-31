import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CopyLinkButton from './CopyLinkButton'

let clipboardDescriptor: PropertyDescriptor | undefined

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  if (clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', clipboardDescriptor)
  else Reflect.deleteProperty(navigator, 'clipboard')
  clipboardDescriptor = undefined
})

describe('CopyLinkButton', () => {
  it('shows a pointer cursor for its click action', () => {
    render(<CopyLinkButton url="https://example.com" />)

    expect(screen.getByRole('button', { name: '复制链接' })).toHaveClass('cursor-pointer')
  })

  it('uses a decorative SVG for the copied state and keeps its accessible text', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.useFakeTimers()

    render(<CopyLinkButton url="https://example.com" />)
    const button = screen.getByRole('button', { name: '复制链接' })

    await act(async () => {
      fireEvent.click(button)
      await Promise.resolve()
    })

    const copiedButton = screen.getByRole('button', { name: /已复制/ })
    expect(writeText).toHaveBeenCalledWith('https://example.com')
    expect(copiedButton).toHaveTextContent('已复制')
    expect(copiedButton).not.toHaveTextContent('✓')
    expect(copiedButton.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    act(() => vi.runOnlyPendingTimers())
  })

  it('shows an accessible error alert with a manual copy input when clipboard write fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'))
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(<CopyLinkButton url="https://example.com/bookshelf" />)
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('复制失败，请手动复制链接')
    const input = screen.getByLabelText('手动复制链接')
    expect(input).toHaveValue('https://example.com/bookshelf')
    expect(input).toHaveAttribute('readonly')
  })

  it('shows the manual copy fallback when navigator.clipboard is unavailable and clears it on retry success', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })

    render(<CopyLinkButton url="https://example.com/bookshelf" />)
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()

    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }))

    expect(await screen.findByRole('button', { name: /已复制/ })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps copied feedback for 2 seconds from the most recent success on repeated clicks', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.useFakeTimers()

    render(<CopyLinkButton url="https://example.com/bookshelf" />)
    const button = screen.getByRole('button', { name: '复制链接' })

    await act(async () => {
      fireEvent.click(button)
      await Promise.resolve()
    })
    expect(screen.getByRole('button', { name: /已复制/ })).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(1500))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /已复制/ }))
      await Promise.resolve()
    })

    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByRole('button', { name: /已复制/ })).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByRole('button', { name: '复制链接' })).toBeInTheDocument()
  })

  it('clears the pending copied reset timer on unmount', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.useFakeTimers()

    const { unmount } = render(<CopyLinkButton url="https://example.com/bookshelf" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '复制链接' }))
      await Promise.resolve()
    })

    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('ignores a pending clipboard resolution after unmount without creating a timer', async () => {
    let resolveWrite!: () => void
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve
        })
    )
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.useFakeTimers()

    const { unmount } = render(<CopyLinkButton url="https://example.com/bookshelf" />)
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }))
    unmount()

    await act(async () => {
      resolveWrite()
      await Promise.resolve()
    })

    expect(vi.getTimerCount()).toBe(0)
  })

  it('ignores a pending clipboard rejection after unmount', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    let rejectWrite!: (err: Error) => void
    const writeText = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          rejectWrite = reject
        })
    )
    clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.useFakeTimers()

    const { unmount } = render(<CopyLinkButton url="https://example.com/bookshelf" />)
    fireEvent.click(screen.getByRole('button', { name: '复制链接' }))
    unmount()

    await act(async () => {
      rejectWrite(new Error('Permission denied'))
      await Promise.resolve()
    })

    expect(vi.getTimerCount()).toBe(0)
  })
})
