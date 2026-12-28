'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'

interface FullscreenReaderProps {
  children: ReactNode
  mode?: 'prose' | 'embed'
  title?: string
  description?: string
  externalUrl?: string
}

export default function FullscreenReader({
  children,
  mode = 'prose',
  title = '阅读模式',
  description = '进入全屏后可以专注浏览题目和参考作答',
  externalUrl,
}: FullscreenReaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current)
      setError(null)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = async () => {
    if (!containerRef.current) {
      return
    }

    setError(null)
    const isExiting = document.fullscreenElement === containerRef.current

    if (isExiting && typeof document.exitFullscreen !== 'function') {
      setError('当前浏览器不支持退出全屏，请按 Esc 键或继续在页面内浏览。')
      return
    }

    if (!isExiting && typeof containerRef.current.requestFullscreen !== 'function') {
      setError('当前浏览器不支持全屏阅读，请继续在页面内浏览。')
      return
    }

    try {
      if (isExiting) {
        await document.exitFullscreen()
      } else {
        await containerRef.current.requestFullscreen()
      }
    } catch (err) {
      console.error('Failed to toggle fullscreen reader:', err)
      setError(
        isExiting
          ? '退出全屏失败，请按 Esc 键或重试。'
          : '无法进入全屏模式，请稍后重试或继续在页面内浏览。'
      )
    }
  }

  return (
    <div ref={containerRef} className="fullscreen-reader neo-surface overflow-hidden">
      <div className="fullscreen-toolbar flex items-center justify-between gap-3 border-b border-black/5 px-5 py-4 dark:border-white/8">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] text-gray-500 uppercase dark:text-gray-400">
            {title}
          </div>
          <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">{description}</div>
        </div>
        <div className="flex items-center gap-2">
          {externalUrl ? (
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={externalUrl}
              className="neo-inset px-4 py-2 text-sm font-semibold text-gray-700 transition hover:text-gray-950 dark:text-gray-200 dark:hover:text-white"
            >
              新窗口打开
            </a>
          ) : null}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            className="neo-inset min-w-28 cursor-pointer px-4 py-2 text-sm font-semibold text-gray-700 transition hover:text-gray-950 dark:text-gray-200 dark:hover:text-white"
          >
            {isFullscreen ? '退出全屏' : '全屏阅读'}
          </button>
        </div>
      </div>
      {error ? (
        <div
          role="alert"
          className="border-b border-amber-200 bg-amber-50 px-5 py-2.5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
        >
          {error}
        </div>
      ) : null}
      <div
        className={
          mode === 'embed'
            ? 'fullscreen-embed bg-black/2 p-0 dark:bg-white/[0.03]'
            : 'fullscreen-prose px-6 py-8 sm:px-8 sm:py-10'
        }
      >
        <div
          className={
            mode === 'embed'
              ? isFullscreen
                ? 'h-[calc(100vh-88px)]'
                : 'h-[78vh] min-h-[720px]'
              : 'prose dark:prose-invert max-w-none'
          }
        >
          {children}
        </div>
      </div>
    </div>
  )
}
