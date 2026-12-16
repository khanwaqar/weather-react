import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { LoaderCircle, LocateFixed, MapPin, Search, Star } from 'lucide-react'
import { useLocationSearch } from '../../hooks/useLocationSearch'
import { useCurrentLocation } from '../../hooks/useCurrentLocation'
import { useLocationStore } from '../../stores/locationStore'
import type { Location } from '../../types/weather'

interface LocationSearchProps {
  currentLocation?: Location | null
  onSelect: (location: Location) => void
  compact?: boolean
  label?: string
}

export default function LocationSearch({ currentLocation, onSelect, compact = false, label = 'Search for a city' }: LocationSearchProps) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const inputId = useId()
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const search = useLocationSearch(debouncedQuery)
  const recent = useLocationStore((state) => state.recentLocations)
  const { locate, isLocating, error: locationError, clearError } = useCurrentLocation()
  const options = search.data || []

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 320)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  const recentLocations = useMemo(() => recent.filter((location) => !location.isCurrent).slice(0, 4), [recent])

  const choose = (location: Location) => {
    onSelect(location)
    setQuery('')
    setDebouncedQuery('')
    setOpen(false)
    setActiveIndex(-1)
  }

  async function chooseCurrentLocation() {
    clearError()
    const location = await locate()
    if (location) choose(location)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && options.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => (index + 1) % options.length)
    } else if (event.key === 'ArrowUp' && options.length) {
      event.preventDefault()
      setActiveIndex((index) => (index <= 0 ? options.length - 1 : index - 1))
    } else if (event.key === 'Enter' && activeIndex >= 0 && options[activeIndex]) {
      event.preventDefault()
      choose(options[activeIndex])
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
    }
  }

  return <div className={`location-search ${compact ? 'location-search-compact' : ''}`} ref={rootRef}>
    <label className="sr-only" htmlFor={inputId}>{label}</label>
    <div className="search-control">
      <Search size={18} aria-hidden="true" />
      <input
        id={inputId}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && options.length > 0}
        aria-controls={listId}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
        placeholder={currentLocation ? `Viewing ${currentLocation.name}` : label}
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); setActiveIndex(-1) }}
        onKeyDown={onKeyDown}
        autoComplete="off"
      />
      {search.isFetching && <LoaderCircle className="spin search-spinner" size={17} aria-label="Searching" />}
      <button type="button" className="locate-button" onClick={chooseCurrentLocation} disabled={isLocating} title="Use my current location" aria-label="Use my current location">
        {isLocating ? <LoaderCircle className="spin" size={18} /> : <LocateFixed size={18} />}
      </button>
      {open && debouncedQuery.length >= 2 && options.length > 0 && <ul id={listId} className="search-results" role="listbox" aria-label="City suggestions">
        {options.map((option, index) => <li key={option.id} id={`${listId}-option-${index}`} role="option" aria-selected={activeIndex === index}>
          <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => choose(option)} className={activeIndex === index ? 'active' : ''}>
            <MapPin size={16} /><span>{option.name}{option.admin1 ? `, ${option.admin1}` : ''}</span><small>{option.country}</small>
          </button>
        </li>)}
      </ul>}
      {open && debouncedQuery.length >= 2 && search.isSuccess && options.length === 0 && <div className="search-results search-empty" role="status">No matching cities. Try a different spelling.</div>}
      {open && debouncedQuery.length >= 2 && search.isError && <div className="search-results search-empty" role="alert">City search is temporarily unavailable.</div>}
      {locationError && <p className="inline-error" role="status">{locationError}</p>}
    </div>
    {!compact && recentLocations.length > 0 && <div className="recent-locations" aria-label="Recent locations">
      <span className="micro-label">RECENT</span>
      {recentLocations.map((location) => <button key={location.id} type="button" onClick={() => choose(location)}><Star size={13} />{location.name}</button>)}
    </div>}
  </div>
}
