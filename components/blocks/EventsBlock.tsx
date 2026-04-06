import { Event } from '@/lib/types'
import { EventCard } from '@/components/cards/EventCard'

interface Props {
  data: Event[]
}

export function EventsBlock({ data }: Props) {
  if (!data.length) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-2">
      {data.map((event) => (
        <EventCard key={event.event_id} event={event} />
      ))}
    </div>
  )
}
