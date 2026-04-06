'use client'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ChatMessage, ResponseBlock } from '@/lib/types'
import { PlacesBlock } from '@/components/blocks/PlacesBlock'
import { PlaceCard } from '@/components/cards/PlaceCard'
import { EventsBlock } from '@/components/blocks/EventsBlock'
import { ChartBlock } from '@/components/blocks/ChartBlock'
import { CalendarBlock } from '@/components/blocks/CalendarBlock'
import { CourseBlock } from '@/components/blocks/CourseBlock'
import { AnalysisSourcesBlock } from '@/components/blocks/AnalysisSourcesBlock'


interface Props {
  message: ChatMessage
}

const INTENT_LABEL: Record<string, string> = {
  PLACE_SEARCH: '장소 검색',
  PLACE_RECOMMEND: '장소 추천',
  EVENT_SEARCH: '행사 검색',
  COURSE_PLAN: '코스 계획',
  ANALYSIS: '분석',
  DETAIL_INQUIRY: '상세 정보',
  COST_ESTIMATE: '비용 견적',
  CROWDEDNESS: '혼잡도',
  BOOKING: '일정/예약',
  REVIEW_WRITE: '리뷰 작성',
  FAVORITE: '즐겨찾기',
  GENERAL: '일반 대화',
}

function BlockRenderer({ block }: { block: ResponseBlock }) {
  switch (block.type) {
    case 'intent':
      return (
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[10px] text-gray-400">의도 분류:</span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
            {INTENT_LABEL[block.value] ?? block.value}
          </span>
          <span className="text-[10px] font-mono text-gray-300">{block.value}</span>
        </div>
      )
    case 'text':
      return (
        <div className="prose prose-sm max-w-none text-gray-800">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.content}</ReactMarkdown>
        </div>
      )
    case 'place':
      return <PlaceCard place={block.data} />
    case 'places':
      return <PlacesBlock data={block.data} />
    case 'events':
      return <EventsBlock data={block.data} />
    case 'references':
      return (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {block.items.map((ref, i) => (
            <a
              key={i}
              href={ref.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[11px] text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5 hover:bg-green-100 transition-colors max-w-[200px] truncate"
              title={ref.title}
            >
              <span className="text-green-500">N</span>
              <span className="truncate">{ref.title || `블로그 후기 ${i + 1}`}</span>
            </a>
          ))}
        </div>
      )
    case 'course':
      return <CourseBlock date={block.date} area={block.area} stops={block.stops} />
    case 'map_markers':
    case 'map_route':
      return null
    case 'chart':
      return <ChartBlock chart_type={block.chart_type} title={block.title} data={block.data} keys={block.keys} />
    case 'analysis_sources':
      return <AnalysisSourcesBlock places={block.places} criteria={block.criteria} methodology={block.methodology} />
    case 'calendar':
      return <CalendarBlock data={block.data} />
    default:
      return null
  }
}

export function MessageItem({ message }: Props) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end mb-4">
        <div className="bg-gray-800 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[80%] text-sm">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 mb-4">
      {/* 아바타 */}
      <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center shrink-0 mt-0.5">
        <span className="text-white text-xs font-bold">L</span>
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        {message.blocks?.map((block, i) => (
          <BlockRenderer key={i} block={block} />
        ))}
      </div>
    </div>
  )
}
