import { Place } from '@/lib/types'
import { PlaceCard } from '@/components/cards/PlaceCard'

interface Props {
  data: Place[]
}

export function PlacesBlock({ data }: Props) {
  if (!data.length) return null

  return (
    <div className="flex flex-col gap-3 my-2">
      {data.map((place) => (
        <PlaceCard key={place.place_id} place={place} />
      ))}
    </div>
  )
}
