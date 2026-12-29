import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MobileNav from './MobileNav'

let mockPathname: string | null = '/'

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}))

beforeEach(() => {
  mockPathname = '/'
})

async function openMobileNav() {
  render(<MobileNav />)

  await act(async () => {
    await Promise.resolve()
  })

  fireEvent.click(screen.getByRole('button', { name: '切换菜单' }))
}

describe('MobileNav keyboard focus styles', () => {
  it('keeps top-level and submenu links free of outline-0 so global focus-visible can show', async () => {
    await openMobileNav()

    fireEvent.click(screen.getByRole('button', { name: /考研/ }))

    const topLevelLink = screen.getByRole('link', { name: '博客' })
    const submenuLink = screen.getByRole('link', { name: /混凝土结构设计原理/ })

    expect(topLevelLink).not.toHaveClass('outline-0')
    expect(submenuLink).not.toHaveClass('outline-0')
  })

  it('marks collapsed submenus inert and invisible so Tab skips hidden links until expanded', async () => {
    await openMobileNav()

    const kaoyanButton = screen.getByRole('button', { name: /考研/ })
    const submenu = document.getElementById('mobile-submenu-考研')

    expect(submenu).not.toBeNull()
    expect(submenu).toHaveAttribute('inert')
    expect(submenu).toHaveClass('invisible')

    fireEvent.click(kaoyanButton)

    expect(submenu).not.toHaveAttribute('inert')
    expect(submenu).toHaveClass('visible')
    expect(screen.getByRole('link', { name: /混凝土结构设计原理/ })).toBeInTheDocument()
  })

  it('disables motion transitions when prefers-reduced-motion is enabled', async () => {
    await openMobileNav()

    const kaoyanButton = screen.getByRole('button', { name: /考研/ })
    const chevron = kaoyanButton.querySelector('svg')
    const submenu = document.getElementById('mobile-submenu-考研')

    expect(chevron).toHaveClass('motion-reduce:transition-none')
    expect(submenu).toHaveClass('motion-reduce:transition-none')
    expect(kaoyanButton.closest('[role="dialog"] > div:last-child')).toBeDefined()
  })

  it('marks exact active links with aria-current="page" and highlights sections on subpages', async () => {
    mockPathname = '/kaoyan/soil-mechanics/'
    await openMobileNav()

    const kaoyanButton = screen.getByRole('button', { name: /考研/ })
    expect(kaoyanButton).toHaveAttribute('data-active-section', 'true')
    expect(kaoyanButton).not.toHaveAttribute('aria-current')

    fireEvent.click(kaoyanButton)

    const soilLink = screen.getByRole('link', { name: /土力学/ })
    const concreteLink = screen.getByRole('link', { name: /混凝土结构设计原理/ })
    expect(soilLink).toHaveAttribute('aria-current', 'page')
    expect(concreteLink).not.toHaveAttribute('aria-current')
  })

  it('highlights top-level link section without aria-current="page" on subpages', async () => {
    mockPathname = '/blog/hello-world'
    await openMobileNav()

    const blogLink = screen.getByRole('link', { name: '博客' })
    expect(blogLink).not.toHaveAttribute('aria-current')
    expect(blogLink).toHaveAttribute('data-active-section', 'true')
  })

  it('exposes an accessible name on the mobile navigation dialog', async () => {
    await openMobileNav()

    expect(screen.getByRole('dialog', { name: '站点导航' })).toBeInTheDocument()
  })
})
