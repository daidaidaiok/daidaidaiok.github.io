import { describe, expect, it, vi } from 'vitest'

vi.mock('css/tailwind.css', () => ({}))
vi.mock('pliny/search/algolia.css', () => ({}))
vi.mock('remark-github-blockquote-alert/alert.css', () => ({}))
vi.mock('next/font/google', () => ({
  Space_Grotesk: () => ({ variable: 'font-space-grotesk' }),
}))
vi.mock('pliny/analytics', () => ({
  Analytics: () => null,
}))
vi.mock('pliny/search', () => ({
  SearchProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
vi.mock('@/components/Header', () => ({ default: () => null }))
vi.mock('@/components/Footer', () => ({ default: () => null }))
vi.mock('@/components/SectionContainer', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
vi.mock('./theme-providers', () => ({
  ThemeProviders: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import RootLayout from './layout'

describe('RootLayout', () => {
  it('enables smooth scrolling only when reduced motion is not preferred', () => {
    const element = RootLayout({ children: <div>content</div> })
    const classes = (element.props.className as string).split(/\s+/)

    expect(classes).toContain('motion-safe:scroll-smooth')
    expect(classes).not.toContain('scroll-smooth')
  })
})
