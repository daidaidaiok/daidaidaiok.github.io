import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TextbooksExplorer from './TextbooksExplorer'

const textbookData = {
  schemaVersion: 2,
  generatedAt: '2026-11-02T00:00:00.000Z',
  source: {
    repo: 'TapXWorld/ChinaTextbook',
    htmlUrl: 'https://github.com/TapXWorld/ChinaTextbook',
    defaultBranch: 'main',
    mergeToolUrl: 'https://github.com/TapXWorld/ChinaTextbook',
    rawBase: 'https://raw.githubusercontent.com/TapXWorld/ChinaTextbook/main',
  },
  totalBooks: 1,
  totalFiles: 1,
  totalSizeBytes: 512 * 1024,
  books: [
    {
      id: 'sample-book',
      title: '测试教材',
      stage: '小学',
      subject: '语文',
      files: [{ p: 'sample.pdf', size: 512 * 1024 }],
      totalSize: 512 * 1024,
      split: false,
    },
  ],
}

afterEach(() => vi.unstubAllGlobals())

describe('TextbooksExplorer download modal focus management', () => {
  it('moves focus into the dialog, traps Tab focus from background content, and restores focus on Escape', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => textbookData,
      })
    )

    render(
      <div>
        <a href="https://example.com">背景链接</a>
        <TextbooksExplorer />
      </div>
    )

    const backgroundLink = screen.getByRole('link', { name: '背景链接' })
    const triggerButton = await screen.findByRole('button', { name: '查看《测试教材》下载信息' })
    triggerButton.focus()
    fireEvent.click(triggerButton)

    const dialog = await screen.findByRole('dialog', { name: '《测试教材》下载信息' })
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
    await waitFor(() => expect(triggerButton).toHaveFocus())
  })
})
