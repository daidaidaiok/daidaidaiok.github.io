import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ListLayoutWithTags from './ListLayoutWithTags'

const mockUsePathname = vi.hoisted(() => vi.fn(() => '/blog/'))

vi.mock('next/navigation', () => ({ usePathname: mockUsePathname }))
vi.mock('app/tag-data.json', () => ({
  default: {
    react: 3,
    nextjs: 1,
  },
}))

const posts = [
  {
    id: 'post-1',
    path: 'blog/post-1.mdx',
    slug: 'post-1',
    date: '2026-03-21',
    title: 'Example post',
    summary: 'A test summary.',
    tags: [],
  },
] as never[]

describe('ListLayoutWithTags', () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue('/blog/')
  })

  it('uses accessible colors for the section label and post date', () => {
    render(<ListLayoutWithTags posts={posts} title="博客" />)

    expect(screen.getByRole('heading', { name: '全部文章' })).toHaveClass(
      'text-primary-700',
      'dark:text-primary-400'
    )
    expect(screen.getByText('March 21, 2026').closest('dd')).toHaveClass('text-gray-600')
  })

  it('keeps an accessible h1 and avoids h1 to h3 skips on blog pages', () => {
    render(<ListLayoutWithTags posts={posts} title="全部文章" />)

    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent('全部文章')
    expect(h1s[0]).toHaveClass('sm:sr-only')
    expect(h1s[0]).not.toHaveClass('sm:hidden')

    expect(screen.getByRole('heading', { level: 2, name: '全部文章' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Example post' })).toBeInTheDocument()
    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0)
  })

  it('renders the active tag with aria-current instead of a heading on tag pages', () => {
    mockUsePathname.mockReturnValue('/tags/react')
    render(<ListLayoutWithTags posts={posts} title="React" />)

    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent('React')
    expect(h1s[0]).toHaveClass('sm:sr-only')
    expect(h1s[0]).not.toHaveClass('sm:hidden')

    const activeTag = screen.getByText('react (3)')
    expect(activeTag).toHaveAttribute('aria-current', 'page')
    expect(activeTag.tagName).not.toMatch(/^H[1-6]$/)
    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0)
  })

  it('keeps the active tag highlighted with aria-current on paginated tag pages', () => {
    mockUsePathname.mockReturnValue('/tags/react/page/2')
    render(<ListLayoutWithTags posts={posts} title="React" />)

    const activeTag = screen.getByText('react (3)')
    expect(activeTag).toHaveAttribute('aria-current', 'page')
    expect(activeTag).toHaveClass('text-primary-700', 'dark:text-primary-400')
    expect(activeTag.tagName).toBe('SPAN')

    const inactiveTag = screen.getByRole('link', { name: '查看标记为 nextjs 的文章' })
    expect(inactiveTag).not.toHaveAttribute('aria-current')
  })
})
