"use client"

import { useEffect, useMemo, useState } from "react"
import useSWR from "swr"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import CinemaMap from "./cinema-map"
import CinemaList from "./cinema-list"

type Cinema = {
  id: string
  name: string
  lat: number
  lon: number
  address?: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function useGeolocation() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported in this browser.")
      return
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setError(err.message),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 },
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  return { coords, error }
}

export default function CinemaFinder() {
  const { coords, error: geoError } = useGeolocation()
  const [radius, setRadius] = useState<number>(2000) // meters

  const apiUrl = useMemo(() => {
    if (!coords) return null
    const u = new URL("/api/cinemas", window.location.origin)
    u.searchParams.set("lat", String(coords.lat))
    u.searchParams.set("lng", String(coords.lng))
    u.searchParams.set("radius", String(radius))
    return u.toString()
  }, [coords, radius])

  const { data, error, isLoading, mutate } = useSWR<{ cinemas: Cinema[] }>(apiUrl, fetcher, {
    revalidateOnFocus: false,
  })

  const cinemas = data?.cinemas ?? []

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="radius" className="sr-only">
            Search radius in meters
          </label>
          <Input
            id="radius"
            type="number"
            min={200}
            max={10000}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            placeholder="Radius (m)"
            className="max-w-[200px]"
          />
          <Button onClick={() => mutate()} disabled={!apiUrl || isLoading}>
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>

        {/* Status & errors */}
        {geoError && (
          <p role="alert" className="text-destructive">
            Geolocation error: {geoError}
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            Failed to load cinemas. Please try again.
          </p>
        )}
        {!coords && <p className="text-muted-foreground">Allow location access to find nearby cinemas.</p>}

        <CinemaList cinemas={cinemas} userLocation={coords ?? undefined} />
      </div>

      <div className="min-h-[420px] rounded-lg border">
        <CinemaMap cinemas={cinemas} userLocation={coords ?? undefined} />
      </div>
    </div>
  )
}
