import { describe, expect, it } from 'vitest'
import {
  hasActiveChildLink,
  isExactNavMatch,
  isSectionNavActive,
  normalizePathname,
} from './navActive'

describe('navActive', () => {
  it('normalizes trailing slashes while keeping root', () => {
    expect(normalizePathname('/')).toBe('/')
    expect(normalizePathname('/blog/')).toBe('/blog')
    expect(normalizePathname('/blog///')).toBe('/blog')
    expect(normalizePathname('/kaoyan/soil-mechanics/')).toBe('/kaoyan/soil-mechanics')
    expect(normalizePathname('')).toBe('/')
  })

  it('matches exact paths ignoring trailing slashes', () => {
    expect(isExactNavMatch('/blog', '/blog')).toBe(true)
    expect(isExactNavMatch('/blog/', '/blog')).toBe(true)
    expect(isExactNavMatch('/', '/')).toBe(true)
    expect(isExactNavMatch('/blog/post-1', '/blog')).toBe(false)
    expect(isExactNavMatch('/blogger', '/blog')).toBe(false)
  })

  it('matches section paths on segment boundaries only', () => {
    expect(isSectionNavActive('/blog', '/blog')).toBe(true)
    expect(isSectionNavActive('/blog/', '/blog')).toBe(true)
    expect(isSectionNavActive('/blog/post-1', '/blog')).toBe(true)
    expect(isSectionNavActive('/blogger', '/blog')).toBe(false)
    expect(isSectionNavActive('/blog-2', '/blog')).toBe(false)
    expect(isSectionNavActive('/blog', '/')).toBe(false)
    expect(isSectionNavActive('/', '/')).toBe(true)
  })

  it('detects active child links for dropdown sections', () => {
    const items = [{ href: '/kaoyan/concrete-structure' }, { href: '/kaoyan/soil-mechanics' }]
    expect(hasActiveChildLink('/kaoyan/soil-mechanics', items)).toBe(true)
    expect(hasActiveChildLink('/kaoyan/soil-mechanics/ch-1', items)).toBe(true)
    expect(hasActiveChildLink('/kaoyan/soil-mechanics-extra', items)).toBe(false)
    expect(hasActiveChildLink('/blog', items)).toBe(false)
    expect(hasActiveChildLink('/blog', undefined)).toBe(false)
  })
})
