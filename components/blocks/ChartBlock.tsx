'use client'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, ResponsiveContainer
} from 'recharts'

interface Props {
  chart_type: string
  title?: string
  data: Record<string, unknown>[]
  keys: string[]
}

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f97316', '#8b5cf6']

export function ChartBlock({ chart_type, title, data, keys }: Props) {
  // 레이더차트 angleAxis dataKey 자동 감지 (subject 또는 dimension)
  const radarAngleKey = data?.[0] && 'dimension' in data[0] ? 'dimension' : 'subject'

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 my-2">
      {title && <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>}

      <ResponsiveContainer width="100%" height={chart_type === 'radar' ? 300 : 240}>
        {chart_type === 'radar' ? (
          <RadarChart data={data}>
            <PolarGrid gridType="polygon" />
            <PolarAngleAxis dataKey={radarAngleKey} tick={{ fontSize: 12 }} />
            <PolarRadiusAxis angle={90} domain={[0, 5]} tickCount={6} tick={{ fontSize: 10 }} />
            {keys.map((key, i) => (
              <Radar key={key} name={key} dataKey={key} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.2} strokeWidth={2} />
            ))}
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          </RadarChart>
        ) : chart_type === 'line' ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            {keys.map((key, i) => (
              <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i]} />
            ))}
          </LineChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            {keys.map((key, i) => (
              <Bar key={key} dataKey={key} fill={COLORS[i]} />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
