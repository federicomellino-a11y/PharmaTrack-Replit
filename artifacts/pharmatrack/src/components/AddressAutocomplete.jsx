import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ensureArray } from '@/lib/collections';

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY || '';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

let googleLoaded = false;
let googleLoadPromise = null;

function loadGoogleMaps() {
  if (googleLoaded) return Promise.resolve();
  if (googleLoadPromise) return googleLoadPromise;
  googleLoadPromise = new Promise((resolve, reject) => {
    if (window.google?.maps?.places) { googleLoaded = true; resolve(); return; }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&libraries=places&language=it`;
    script.async = true;
    script.defer = true;
    script.onload = () => { googleLoaded = true; resolve(); };
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return googleLoadPromise;
}

export default function AddressAutocomplete({
  value, onChange, onAddressSelect,
  label = 'Indirizzo',
  placeholder = 'Via Rossi 119, Volla (NA)',
  required = false, className = '', id = 'address'
}) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const autocompleteService = useRef(null);
  const placesService = useRef(null);
  const debounceRef = useRef(null);
  const nominatimTimerRef = useRef(null);

  useEffect(() => { setQuery(value || ''); }, [value]);

  const safeSuggestions = ensureArray(suggestions);

  useEffect(() => {
    if (!GOOGLE_KEY) return;
    loadGoogleMaps().then(() => {
      autocompleteService.current = new window.google.maps.places.AutocompleteService();
      const div = document.createElement('div');
      placesService.current = new window.google.maps.places.PlacesService(div);
      setGoogleReady(true);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const searchGoogle = useCallback((val) => {
    if (!autocompleteService.current || val.length < 3) {
      setSuggestions([]); setOpen(false); return;
    }
    setLoading(true);
    autocompleteService.current.getPlacePredictions(
      { input: val, componentRestrictions: { country: 'it' }, types: ['address'], language: 'it' },
      (predictions, status) => {
        setLoading(false);
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          setSuggestions(predictions);
          setOpen(true);
        } else {
          setSuggestions([]);
          setOpen(false);
        }
      }
    );
  }, []);

  const searchNominatim = useCallback(async (val) => {
    if (val.length < 3) { setSuggestions([]); setOpen(false); return; }
    setLoading(true);
    try {
      const params = new URLSearchParams({
        format: 'json', limit: '6', addressdetails: '1', countrycodes: 'it', q: val,
      });
      const res = await fetch(`${NOMINATIM_URL}?${params}`, {
        headers: { 'Accept-Language': 'it', Accept: 'application/json' },
      });
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const preds = data.map((item) => {
          const road = item.address?.road || '';
          const num = item.address?.house_number || '';
          const city = item.address?.city || item.address?.town || item.address?.village || item.address?.municipality || '';
          const postcode = item.address?.postcode || '';
          const mainText = road ? `${road}${num ? ' ' + num : ''}` : item.display_name.split(',')[0];
          const secondaryText = [city, postcode].filter(Boolean).join(', ');
          return {
            place_id: String(item.place_id),
            description: item.display_name,
            structured_formatting: { main_text: mainText, secondary_text: secondaryText },
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            isNominatim: true,
          };
        });
        setSuggestions(preds);
        setOpen(true);
      } else {
        setSuggestions([]); setOpen(false);
      }
    } catch {
      setSuggestions([]); setOpen(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    clearTimeout(debounceRef.current);
    clearTimeout(nominatimTimerRef.current);
    debounceRef.current = setTimeout(() => {
      if (GOOGLE_KEY && googleReady) {
        searchGoogle(val);
      } else {
        nominatimTimerRef.current = setTimeout(() => searchNominatim(val), 300);
      }
    }, GOOGLE_KEY ? 0 : 100);
  };

  const handleSelectNominatim = (prediction) => {
    const addr = [
      prediction.structured_formatting.main_text,
      prediction.structured_formatting.secondary_text,
    ].filter(Boolean).join(', ');
    setQuery(addr);
    onChange(addr);
    onAddressSelect?.({
      address: addr,
      lat: prediction.lat,
      lng: prediction.lng,
      placeId: null,
      raw: prediction,
    });
    setSuggestions([]);
    setOpen(false);
  };

  const handleSelectGoogle = (prediction) => {
    placesService.current.getDetails(
      { placeId: prediction.place_id, fields: ['formatted_address', 'address_components', 'geometry'] },
      (place, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
          const components = place.address_components || [];
          const get = (type) => components.find(c => c.types.includes(type))?.long_name || '';
          const street = get('route');
          const num = get('street_number');
          const cap = get('postal_code');
          const city = get('locality') || get('administrative_area_level_3');
          const formatted = [
            street && num ? `${street} ${num}` : street,
            cap,
            city,
          ].filter(Boolean).join(', ');
          const nextAddress = formatted || place.formatted_address;
          const geometry = place.geometry?.location;
          const selection = {
            address: nextAddress,
            lat: geometry ? geometry.lat() : null,
            lng: geometry ? geometry.lng() : null,
            placeId: prediction.place_id,
            raw: place,
          };
          setQuery(nextAddress);
          onChange(nextAddress);
          onAddressSelect?.(selection);
        } else {
          const desc = prediction.description;
          setQuery(desc);
          onChange(desc);
          onAddressSelect?.({ address: desc, lat: null, lng: null, placeId: prediction.place_id, raw: prediction });
        }
        setSuggestions([]);
        setOpen(false);
      }
    );
  };

  const handleSelect = (prediction) => {
    if (prediction.isNominatim) {
      handleSelectNominatim(prediction);
    } else {
      handleSelectGoogle(prediction);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <Label htmlFor={id} className="mb-1 block text-sm font-medium">
          {label}{required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          id={id}
          value={query}
          onChange={handleChange}
          onFocus={() => safeSuggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          required={required}
          className="pl-9 pr-9"
          autoComplete="off"
          autoCorrect="off"
          data-testid="address-input"
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
        )}
      </div>

      {open && safeSuggestions.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-xl shadow-xl overflow-hidden">
          {safeSuggestions.map((pred) => {
            const main = pred.structured_formatting?.main_text || pred.description.split(',')[0];
            const sub = pred.structured_formatting?.secondary_text || '';
            return (
              <li
                key={pred.place_id}
                onMouseDown={() => handleSelect(pred)}
                className="flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-accent transition-colors border-b border-border/50 last:border-0"
              >
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">{main}</p>
                  {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
                </div>
              </li>
            );
          })}
          <li className="px-3 py-1.5 flex items-center justify-end gap-1">
            {GOOGLE_KEY && googleReady ? (
              <img src="https://maps.gstatic.com/mapfiles/api-3/images/powered-by-google-on-white3_hdpi.png" alt="Google" className="h-3 opacity-40" />
            ) : (
              <span className="text-[10px] text-muted-foreground/50">© OpenStreetMap</span>
            )}
          </li>
        </ul>
      )}
    </div>
  );
}
