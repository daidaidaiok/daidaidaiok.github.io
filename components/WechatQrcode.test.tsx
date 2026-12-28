import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import WechatQrcode from './WechatQrcode'

describe('WechatQrcode controls', () => {
  it('shows a pointer cursor on the open button', () => {
    render(<WechatQrcode />)

    expect(screen.getByRole('button', { name: '微信公众号二维码' })).toHaveClass('cursor-pointer')
  })

  it('shows a pointer cursor on close and dismisses the dialog', async () => {
    render(<WechatQrcode />)
    const openButton = screen.getByRole('button', { name: '微信公众号二维码' })
    fireEvent.click(openButton)

    const dialog = await screen.findByRole('dialog', { name: '人工石教育 微信公众号二维码' })
    const closeButton = within(dialog).getByRole('button', { name: '关闭' })

    expect(closeButton).toHaveClass('cursor-pointer')
    fireEvent.click(closeButton)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('moves focus into the dialog, traps Tab focus from background links, and restores focus on Escape', async () => {
    render(
      <div>
        <a href="https://example.com">背景链接</a>
        <WechatQrcode />
      </div>
    )

    const backgroundLink = screen.getByRole('link', { name: '背景链接' })
    const openButton = screen.getByRole('button', { name: '微信公众号二维码' })
    openButton.focus()
    fireEvent.click(openButton)

    const dialog = await screen.findByRole('dialog', { name: '人工石教育 微信公众号二维码' })
    const closeButton = within(dialog).getByRole('button', { name: '关闭' })

    await waitFor(() => expect(closeButton).toHaveFocus())
    expect(backgroundLink.closest('[inert], [aria-hidden="true"]')).not.toBeNull()

    fireEvent.keyDown(closeButton, { key: 'Tab' })
    expect(backgroundLink).not.toHaveFocus()
    expect(dialog.contains(document.activeElement)).toBe(true)

    fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true })
    expect(backgroundLink).not.toHaveFocus()
    expect(dialog.contains(document.activeElement)).toBe(true)

    fireEvent.keyDown(closeButton, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(openButton).toHaveFocus())
  })
})
