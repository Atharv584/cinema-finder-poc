import CinemaFinder from "@/components/cinema-finder"

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <section className="mb-6">
        <h1 className="text-pretty text-3xl font-semibold">Cinema Finder</h1>
        <p className="text-muted-foreground">Find cinemas near your current location and explore them on the map.</p>
      </section>
      <CinemaFinder />
    </main>
  )
}
