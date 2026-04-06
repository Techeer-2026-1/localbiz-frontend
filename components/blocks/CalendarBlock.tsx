import { CalendarResult } from '@/lib/types'
import { Calendar, CheckCircle, XCircle } from 'lucide-react'

interface Props {
  data: CalendarResult
}

export function CalendarBlock({ data }: Props) {
  const isSuccess = data.status === 'created'

  return (
    <div className={`rounded-xl border p-4 my-2 flex items-start gap-3 ${
      isSuccess ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
    }`}>
      {isSuccess
        ? <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
        : <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
      }
      <div>
        <p className={`text-sm font-semibold ${isSuccess ? 'text-green-800' : 'text-red-800'}`}>
          {isSuccess ? '일정이 추가되었습니다' : '일정 추가에 실패했습니다'}
        </p>
        <p className="text-xs text-gray-600 mt-1 font-medium">{data.title}</p>
        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
          <Calendar className="w-3 h-3" />
          <span>{data.datetime}</span>
          {data.location && <span>· {data.location}</span>}
        </div>
      </div>
    </div>
  )
}
