"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Cinema = {
  id: string
  name: string
  lat: number
  lon: number
  address?: string
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (x: number) => (x * Math.PI) / 180
  const R = 6371 // km
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)

  const sinDLat = Math.sin(dLat / 2)
  const sinDLng = Math.sin(dLng / 2)
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
  return R * c
}

export default function CinemaList({
  cinemas,
  userLocation,
}: {
  cinemas: Cinema[]
  userLocation?: { lat: number; lng: number }
}) {
  const sorted = [...cinemas].sort((a, b) => {
    if (!userLocation) return 0
    const da = haversineKm(userLocation, { lat: a.lat, lng: a.lon })
    const db = haversineKm(userLocation, { lat: b.lat, lng: b.lon })
    return da - db
  })

  return (
    <div className="grid gap-3">
      {sorted.length === 0 && (
        <p className="text-muted-foreground">No cinemas found for the current location and radius.</p>
      )}
      {sorted.map((c) => {
        const distanceKm = userLocation ? haversineKm(userLocation, { lat: c.lat, lng: c.lon }) : null
        return (
          <Card key={c.id} className="overflow-hidden">
            <CardHeader className="py-3">
              <CardTitle className="text-balance text-base">{c.name || "Cinema"}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-1 pb-4 text-sm">
              {c.address && <div className="text-muted-foreground">{c.address}</div>}
              <div className="text-muted-foreground">
                {distanceKm !== null
                  ? `${distanceKm.toFixed(2)} km away`
                  : `Lat ${c.lat.toFixed(4)}, Lng ${c.lon.toFixed(4)}`}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
