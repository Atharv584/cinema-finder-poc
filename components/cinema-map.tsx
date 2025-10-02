"use client"

import { useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import type { LatLngExpression } from "leaflet"

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false })
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), { ssr: false })
const useMap = dynamic(() => import("react-leaflet").then((m) => m.useMap), { ssr: false })

import "leaflet/dist/leaflet.css"

type Cinema = {
  id: string
  name: string
  lat: number
  lon: number
  address?: string
}

function useMarkerIcon() {
  const [LIcon, setLIcon] = useState<any>(null)
  useEffect(() => {
    import("leaflet").then((L) => {
      const icon = L.icon({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      })
      setLIcon(icon)
    })
  }, [])
  return LIcon
}

function ChangeView({ center }: { center: LatLngExpression }) {
  const map = (useMap as unknown as () => any)()
  useEffect(() => {
    if (map) {
      map.setView(center)
    }
  }, [map, center])
  return null
}

export default function CinemaMap({
  cinemas,
  userLocation,
}: {
  cinemas: Cinema[]
  userLocation?: { lat: number; lng: number }
}) {
  const userCenter: LatLngExpression = useMemo(
    () => [userLocation?.lat ?? 51.505, userLocation?.lng ?? -0.09],
    [userLocation],
  )
  const markerIcon = useMarkerIcon()

  return (
    <MapContainer
      center={userCenter}
      zoom={13}
      scrollWheelZoom={true}
      style={{ height: "100%", minHeight: 420, width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ChangeView center={userCenter} />

      {userLocation && markerIcon && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={markerIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {markerIcon &&
        cinemas.map((c) => (
          <Marker key={c.id} position={[c.lat, c.lon]} icon={markerIcon}>
            <Popup>
              <div className="text-sm">
                <div className="font-medium">{c.name || "Cinema"}</div>
                {c.address && <div className="text-muted-foreground">{c.address}</div>}
                <div className="text-muted-foreground">
                  Lat: {c.lat.toFixed(4)}, Lng: {c.lon.toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  )
}
