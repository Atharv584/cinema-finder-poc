import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const lat = Number.parseFloat(url.searchParams.get("lat") || "")
  const lng = Number.parseFloat(url.searchParams.get("lng") || "")
  const radius = Number.parseInt(url.searchParams.get("radius") || "2000", 10)

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "Invalid lat/lng" }, { status: 400 })
  }

  const q = `[out:json][timeout:25];
    (
      node(around:${radius},${lat},${lng})["amenity"="cinema"];
      way(around:${radius},${lat},${lng})["amenity"="cinema"];
      relation(around:${radius},${lat},${lng})["amenity"="cinema"];
    );
    out center tags;`

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
      body: new URLSearchParams({ data: q }).toString(),
      // Overpass sometimes blocks keep-alive; default is fine in Next Lite
    })

    if (!res.ok) {
      return NextResponse.json({ error: "Overpass request failed" }, { status: 502 })
    }

    const data = await res.json()
    const elements = Array.isArray(data?.elements) ? data.elements : []

    const cinemas = elements
      .map((el: any) => {
        // node has lat/lon; way/relation returns center
        const latVal = el.lat ?? el.center?.lat
        const lonVal = el.lon ?? el.center?.lon
        if (!Number.isFinite(latVal) || !Number.isFinite(lonVal)) return null
        const name = el.tags?.name || ""
        const address = [
          el.tags?.["addr:housenumber"],
          el.tags?.["addr:street"],
          el.tags?.["addr:city"],
          el.tags?.["addr:postcode"],
        ]
          .filter(Boolean)
          .join(", ")
        return {
          id: String(el.id),
          name,
          lat: latVal,
          lon: lonVal,
          address: address || undefined,
        }
      })
      .filter(Boolean)

    return NextResponse.json({ cinemas })
  } catch (e) {
    return NextResponse.json({ error: "Failed to load cinemas" }, { status: 500 })
  }
}
