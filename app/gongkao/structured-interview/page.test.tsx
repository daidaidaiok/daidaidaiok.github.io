import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { CoreStructuredInterview } from '@/lib/structuredInterviews'
import StructuredInterviewIndexPage from './page'
import StructuredInterviewList from './StructuredInterviewList'

describe('StructuredInterviewIndexPage', () => {
  it('renders empty state through the page entry when no interviews are generated', () => {
    render(<StructuredInterviewIndexPage />)

    expect(screen.getByRole('heading', { level: 2, name: '暂无练习题' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '浏览文章列表' })).toHaveAttribute('href', '/blog')
  })
})

describe('StructuredInterviewList', () => {
  it('shows empty state guidance and next-step links when no interviews exist', () => {
    render(<StructuredInterviewList interviews={[]} />)

    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('暂无')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: '暂无练习题' })).toBeInTheDocument()
    expect(
      screen.getByText('当前题库尚未同步结构化面试真题。你可以先浏览其他文章，或返回首页继续阅读。')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '浏览文章列表' })).toHaveAttribute('href', '/blog')
    expect(screen.getByRole('link', { name: '返回首页' })).toHaveAttribute('href', '/')
  })

  it('renders interview cards and keeps empty state hidden when interviews exist', () => {
    const interviews = [
      {
        slug: '2026-12-20-demo',
        title: '综合分析示例题',
        date: '2026-12-20',
        questionText: '请谈谈你对基层治理数字化的看法。',
        authenticity: '真题回忆',
        exam_region: '江苏',
        exam_date: '2026-03-01',
        exam_type: '省考',
        tags: ['综合分析'],
      },
    ] as CoreStructuredInterview[]

    render(<StructuredInterviewList interviews={interviews} />)

    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: '暂无练习题' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: '综合分析示例题' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '进入题目' })).toHaveAttribute(
      'href',
      '/gongkao/structured-interview/2026-12-20-demo'
    )
  })
})
