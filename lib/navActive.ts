export function normalizePathname(pathname: string): string {
  if (!pathname) {
    return '/'
  }

  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed || '/'
}

export function isExactNavMatch(pathname: string, href: string): boolean {
  return normalizePathname(pathname) === normalizePathname(href)
}

export function isSectionNavActive(pathname: string, href: string): boolean {
  const normalizedPath = normalizePathname(pathname)
  const normalizedHref = normalizePathname(href)

  if (normalizedHref === '/') {
    return normalizedPath === '/'
  }

  return normalizedPath === normalizedHref || normalizedPath.startsWith(`${normalizedHref}/`)
}

export function hasActiveChildLink(
  pathname: string,
  items?: ReadonlyArray<{ href: string }>
): boolean {
  if (!items?.length) {
    return false
  }

  return items.some((item) => isSectionNavActive(pathname, item.href))
}
