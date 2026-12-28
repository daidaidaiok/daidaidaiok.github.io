import { genPageMetadata } from '@/app/seo'
import { allStructuredInterviews } from 'contentlayer/generated'
import { getCoreStructuredInterviews } from '@/lib/structuredInterviews'
import StructuredInterviewList from './StructuredInterviewList'

export const metadata = genPageMetadata({
  title: '每日结构化面试',
  description: '按天整理的结构化面试真题列表，包含题源、考试信息与参考作答。',
})

export default function StructuredInterviewIndexPage() {
  const interviews = getCoreStructuredInterviews(allStructuredInterviews)

  return <StructuredInterviewList interviews={interviews} />
}
