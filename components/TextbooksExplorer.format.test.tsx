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
  totalBooks: 2,
  totalFiles: 2,
  totalSizeBytes: 1_536 * 1024 * 1024 * 1024,
  books: [
    {
      id: 'big-book',
      title: '超大教材',
      stage: '小学',
      subject: '语文',
      files: [{ p: 'big.pdf', size: 1_536 * 1024 * 1024 * 1024 }],
      totalSize: 1_536 * 1024 * 1024 * 1024,
      split: true,
    },
    {
      id: 'small-book',
      title: '轻薄教材',
      stage: '小学',
      subject: '数学',
      files: [{ p: 'small.pdf', size: 512 * 1024 }],
      totalSize: 512 * 1024,
      split: false,
    },
  ],
}

afterEach(() => vi.unstubAllGlobals())

describe('TextbooksExplorer localized size formatting', () => {
  it('formats total and per-book sizes with Intl.NumberFormat grouping', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => textbookData,
      })
    )

    render(<TextbooksExplorer />)

    expect(await screen.findByText('1,536.0 GB')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '查看《超大教材》下载信息' }))
    const bigDialog = screen.getByRole('dialog', { name: '《超大教材》下载信息' })
    expect(within(bigDialog).getByText(/1,536\.00 GB · 第 1\/1 个分片/)).toBeInTheDocument()
    fireEvent.click(within(bigDialog).getByRole('button', { name: '关闭' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: '查看《轻薄教材》下载信息' }))
    const smallDialog = await screen.findByRole('dialog', { name: '《轻薄教材》下载信息' })
    expect(within(smallDialog).getByText('512 KB')).toBeInTheDocument()
  })

  it('reuses Intl.NumberFormat instances instead of constructing one per textbook card', async () => {
    const manyBooks = Array.from({ length: 12 }, (_, index) => ({
      id: `book-${index}`,
      title: `测试教材 ${index + 1}`,
      stage: '小学',
      subject: '语文',
      files: [{ p: `book-${index}.pdf`, size: (index + 1) * 2 * 1024 * 1024 }],
      totalSize: (index + 1) * 2 * 1024 * 1024,
      split: false,
    }))

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ...textbookData,
          totalBooks: manyBooks.length,
          totalFiles: manyBooks.length,
          books: manyBooks,
        }),
      })
    )

    const numberFormatSpy = vi.spyOn(Intl, 'NumberFormat')
    try {
      render(<TextbooksExplorer />)
      expect(await screen.findByText('测试教材 12')).toBeInTheDocument()
      expect(numberFormatSpy.mock.calls.length).toBeLessThanOrEqual(3)
    } finally {
      numberFormatSpy.mockRestore()
    }
  })
})
