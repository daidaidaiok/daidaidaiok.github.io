import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DesktopNav from './DesktopNav'

let mockPathname: string | null = '/'

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}))

beforeEach(() => {
  mockPathname = '/'
})

describe('DesktopNav', () => {
  it('starts at the md breakpoint so it never overlaps the mobile menu', () => {
    const { container } = render(<DesktopNav />)
    const desktopMenu = container.firstElementChild

    expect(desktopMenu).toHaveClass('md:flex')
    expect(desktopMenu).not.toHaveClass('sm:flex')
  })

  it('sets aria-current="page" on exact path match including trailing slash', () => {
    mockPathname = '/blog/'
    render(<DesktopNav />)

    const blogLink = screen.getByRole('link', { name: '博客' })
    const tagsLink = screen.getByRole('link', { name: '标签' })

    expect(blogLink).toHaveAttribute('aria-current', 'page')
    expect(tagsLink).not.toHaveAttribute('aria-current')
  })

  it('highlights section without aria-current="page" on subpages and ignores partial segment matches', () => {
    mockPathname = '/blog/my-post'
    const { rerender } = render(<DesktopNav />)

    const blogLink = screen.getByRole('link', { name: '博客' })
    expect(blogLink).not.toHaveAttribute('aria-current')
    expect(blogLink).toHaveAttribute('data-active-section', 'true')

    mockPathname = '/blogger'
    rerender(<DesktopNav />)
    expect(screen.getByRole('link', { name: '博客' })).not.toHaveAttribute('data-active-section')
  })

  it('highlights parent section button when a child page is active', () => {
    mockPathname = '/kaoyan/soil-mechanics/chapter-1'
    render(<DesktopNav />)

    const kaoyanButton = screen.getByRole('button', { name: '考研 菜单' })
    const gongkaoButton = screen.getByRole('button', { name: '考公 菜单' })

    expect(kaoyanButton).toHaveAttribute('data-active-section', 'true')
    expect(kaoyanButton).not.toHaveAttribute('aria-current')
    expect(gongkaoButton).not.toHaveAttribute('data-active-section')
  })
})
