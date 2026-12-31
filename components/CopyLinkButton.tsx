'use client'

import { useEffect, useRef, useState } from 'react'

interface CopyLinkButtonProps {
  url: string
}

export default function CopyLinkButton({ url }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const isMountedRef = useRef(true)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearResetTimer = () => {
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current)
      resetTimerRef.current = null
    }
  }

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      clearResetTimer()
    }
  }, [])

  const handleCopy = async () => {
    setCopyError(false)

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API is unavailable')
      }
      await navigator.clipboard.writeText(url)
      if (!isMountedRef.current) return
      clearResetTimer()
      setCopied(true)
      resetTimerRef.current = setTimeout(() => {
        resetTimerRef.current = null
        setCopied(false)
      }, 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
      if (!isMountedRef.current) return
      clearResetTimer()
      setCopied(false)
      setCopyError(true)
    }
  }

  return (
    <div className="inline-flex max-w-full flex-col items-start gap-2">
      <button
        onClick={handleCopy}
        className="cursor-pointer text-sm leading-6 font-medium text-gray-500 transition hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        {copied ? (
          <span className="inline-flex items-center gap-1">
            已复制
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          </span>
        ) : (
          '复制链接'
        )}
      </button>
      {copyError ? (
        <div
          role="alert"
          className="flex w-full max-w-full min-w-0 flex-col gap-1 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <span>复制失败，请手动复制链接：</span>
          <input
            type="text"
            readOnly
            aria-label="手动复制链接"
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="w-full min-w-0 rounded border border-amber-300 bg-white px-2 py-1 text-xs text-gray-900 dark:border-amber-800 dark:bg-gray-900 dark:text-gray-100"
          />
        </div>
      ) : null}
    </div>
  )
}
