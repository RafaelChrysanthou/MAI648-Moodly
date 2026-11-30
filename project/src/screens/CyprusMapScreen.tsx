import React, { useCallback, useEffect, useRef, useState } from "react"
import * as L from "leaflet"
import "leaflet/dist/leaflet.css"
import "leaflet.markercluster"
import "leaflet.markercluster/dist/MarkerCluster.css"
import {
  GlobalDestination,
  GlobalNavigation,
} from "../components/layout/GlobalNavigation"
import {
  formatActivityDuration,
  formatBudget,
} from "../services/recommendationEngine"
import { getGoogleMapsUrl } from "../services/maps"
import { getVenuePhoto, VenuePhoto } from "../services/venuePhotos"
import { MapRecommendation } from "../types/recommendation"

export function CyprusMapScreen({
  recommendations,
  onBack,
  onViewDetails,
  onNavigate,
}: {
  recommendations: MapRecommendation[]
  onBack: () => void
  onViewDetails: (recommendation: MapRecommendation) => void
  onNavigate: (destination: GlobalDestination) => void
}) {
  const [view, setView] = useState<"map" | "list">("map")
  const [selectedId, setSelectedId] = useState(
    recommendations[0]?.activity.id ?? null,
  )
  const [tileError, setTileError] = useState(false)
  const [photos, setPhotos] = useState<Record<string, VenuePhoto | null>>({})
  const handleTileError = useCallback(() => setTileError(true), [])
  const handleTileLoad = useCallback(() => setTileError(false), [])
  const selected =
    recommendations.find((item) => item.activity.id === selectedId) ??
    recommendations[0] ??
    null

  useEffect(() => {
    let active = true
    Promise.all(
      recommendations.map(async ({ activity }) => {
        const photo = await getVenuePhoto(activity.id, activity.title)
        return [activity.id, photo] as const
      }),
    ).then((entries) => {
      if (active) setPhotos(Object.fromEntries(entries))
    })
    return () => {
      active = false
    }
  }, [recommendations])

  return (
    <main className="cyprus-map-screen">
      <div className="cyprus-map-background" aria-hidden="true" />
      <div className="cyprus-map-content">
        <header className="cyprus-map-header">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to recommendation"
          >
            <BackIcon />
          </button>
          <span>
            <MapPinIcon /> Moodly map
          </span>
          <span aria-hidden="true" />
        </header>

        <section className="cyprus-map-intro">
          <span>Explore Cyprus</span>
          <h1>Places that fit your plan</h1>
          <p>
            Ranked from your current choices. Match scores describe preference
            fit, not probability.
          </p>
        </section>

        <div
          className="cyprus-map-segmented"
          aria-label="Choose map or list view"
        >
          <button
            type="button"
            className={view === "map" ? "active" : ""}
            aria-pressed={view === "map"}
            onClick={() => setView("map")}
          >
            Map View
          </button>
          <button
            type="button"
            className={view === "list" ? "active" : ""}
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            List View
          </button>
        </div>

        {recommendations.length === 0 ? (
          <MapEmptyState onBack={onBack} />
        ) : view === "map" ? (
          <section
            className="cyprus-map-panel"
            aria-label="Interactive map of matching places"
          >
            {tileError && (
              <div className="cyprus-map-error" role="alert">
                Map tiles could not be loaded. Your matching places are still
                available in List View.
                <button type="button" onClick={() => setView("list")}>
                  Open List View
                </button>
              </div>
            )}
            <LeafletMap
              recommendations={recommendations}
              selectedId={selected?.activity.id ?? null}
              onSelect={setSelectedId}
              onTileError={handleTileError}
              onTileLoad={handleTileLoad}
            />
            {selected && (
              <VenueCard
                recommendation={selected}
                photo={photos[selected.activity.id]}
                compact
                onViewDetails={() => onViewDetails(selected)}
              />
            )}
          </section>
        ) : (
          <section
            className="cyprus-map-list"
            aria-label="Matching places sorted by match score"
          >
            {recommendations.map((recommendation) => (
              <VenueCard
                key={recommendation.activity.id}
                recommendation={recommendation}
                photo={photos[recommendation.activity.id]}
                onViewDetails={() => onViewDetails(recommendation)}
              />
            ))}
          </section>
        )}
        <div className="cyprus-map-bottom-space" />
      </div>
      <GlobalNavigation onNavigate={onNavigate} />
    </main>
  )
}

function LeafletMap({
  recommendations,
  selectedId,
  onSelect,
  onTileError,
  onTileLoad,
}: {
  recommendations: MapRecommendation[]
  selectedId: string | null
  onSelect: (id: string) => void
  onTileError: () => void
  onTileLoad: () => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef(new Map<string, L.Marker>())
  const selectedRef = useRef(selectedId)

  selectedRef.current = selectedId

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [35.05, 33.22],
      zoom: 8,
      minZoom: 7,
      maxZoom: 18,
      zoomControl: true,
      keyboard: true,
    })
    mapRef.current = map

    const tiles = L.tileLayer(
      "https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=eGVWzoWIFZDztycn4sLp",
      {
        attribution:
          '&copy; <a href="https://www.maptiler.com/copyright/" target="_blank">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>',
        maxZoom: 19,
      },
    )
    tiles.on("tileerror", onTileError)
    tiles.on("tileload", onTileLoad)
    tiles.addTo(map)

    const bounds: L.LatLngExpression[] = []
    const clusters = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 42,
      disableClusteringAtZoom: 15,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          className: "moodly-cluster-shell",
          html: `<span class="moodly-map-cluster">${cluster.getChildCount()}</span>`,
          iconSize: [42, 42],
        }),
    })
    markersRef.current.clear()
    recommendations.forEach((recommendation) => {
      const { activity, matchPercentage } = recommendation
      const position: L.LatLngExpression = [
        activity.latitude!,
        activity.longitude!,
      ]
      bounds.push(position)
      const marker = L.marker(position, {
        keyboard: true,
        title: `${activity.title}, ${matchPercentage}% match`,
        alt: `${activity.title}, ${matchPercentage}% match`,
        icon: scoreIcon(matchPercentage, activity.id === selectedRef.current),
      })
      marker.on("click", () => onSelect(activity.id))
      marker.on("keypress", (event) => {
        const keyboardEvent = event.originalEvent as KeyboardEvent
        if (keyboardEvent.key === "Enter" || keyboardEvent.key === " ") {
          onSelect(activity.id)
        }
      })
      markersRef.current.set(activity.id, marker)
      clusters.addLayer(marker)
    })
    clusters.addTo(map)

    if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds), {
        padding: [32, 32],
        maxZoom: 10,
      })
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 11)
    }

    window.setTimeout(() => map.invalidateSize(), 0)

    return () => {
      tiles.off()
      map.remove()
      mapRef.current = null
      markersRef.current.clear()
    }
  }, [recommendations, onSelect, onTileError, onTileLoad])

  useEffect(() => {
    if (!mapRef.current || !selectedId) return
    recommendations.forEach((match) => {
      markersRef.current
        .get(match.activity.id)
        ?.setIcon(
          scoreIcon(match.matchPercentage, match.activity.id === selectedId),
        )
    })
  }, [recommendations, selectedId])

  return (
    <div
      ref={containerRef}
      className="cyprus-leaflet-map"
      aria-label="Interactive map. Use arrow keys to pan and plus or minus to zoom."
    />
  )
}

function scoreIcon(score: number, selected: boolean): L.DivIcon {
  return L.divIcon({
    className: "moodly-map-marker-shell",
    html: `<span class="moodly-map-marker${
      selected ? " selected" : ""
    }">${score}%</span>`,
    iconSize: [48, 34],
    iconAnchor: [24, 34],
  })
}

function VenueCard({
  recommendation,
  photo,
  compact = false,
  onViewDetails,
}: {
  recommendation: MapRecommendation
  photo?: VenuePhoto | null
  compact?: boolean
  onViewDetails: () => void
}) {
  const { activity, matchPercentage, matchReasons, personalizationReasons } =
    recommendation
  const mapsUrl = getGoogleMapsUrl(activity)
  const image = photo?.url || activity.image || activity.fallbackImage
  const explanation =
    [...matchReasons, ...personalizationReasons][0] ??
    "Ranks well for the preferences in your current plan."

  return (
    <article className={`cyprus-venue-card ${compact ? "compact" : ""}`}>
      <div className="cyprus-venue-photo">
        {image ? (
          <>
            <img
              src={image}
              alt={photo ? `Photo of ${activity.title}` : activity.imageAlt}
            />
            {photo?.descriptionUrl && (
              <a
                className="cyprus-venue-photo-credit"
                href={photo.descriptionUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {photo.attribution} · Commons
              </a>
            )}
          </>
        ) : (
          <span>Photo unavailable</span>
        )}
      </div>
      <div className="cyprus-venue-copy">
        <div className="cyprus-venue-title">
          <div>
            <span>{activity.venueArea || activity.venueCity}</span>
            <h2>{activity.title}</h2>
          </div>
          <strong>{matchPercentage}% match</strong>
        </div>
        <div className="cyprus-venue-meta">
          <span>
            {formatBudget(
              activity.estimatedCost.min,
              activity.estimatedCost.max,
            )}
          </span>
          <span>{formatActivityDuration(activity)}</span>
        </div>
        <p>{explanation}</p>
        <div className="cyprus-venue-actions">
          <button type="button" onClick={onViewDetails}>
            View Details
          </button>
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${activity.title} in Google Maps (opens in a new tab)`}
            >
              Open in Google Maps
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

function MapEmptyState({ onBack }: { onBack: () => void }) {
  return (
    <section className="cyprus-map-empty">
      <span>
        <MapPinIcon />
      </span>
      <h2>No matching places available on the map yet.</h2>
      <p>
        Moodly only maps venues that meet every required constraint and have
        verified coordinates.
      </p>
      <button type="button" onClick={onBack}>
        Return to recommendation
      </button>
    </section>
  )
}

function BackIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m12.5 4.5-5.5 5 5.5 5" />
    </svg>
  )
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}
