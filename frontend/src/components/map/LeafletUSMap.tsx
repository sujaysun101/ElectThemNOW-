import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LeafletUSMap.css';

// Polyfill for attr() in inline style (since CSS attr() for left/top is not widely supported)
function setTooltipPosition() {
  document.querySelectorAll<HTMLElement>('.leaflet-usmap-tooltip[data-x][data-y]').forEach(el => {
    const x = el.getAttribute('data-x');
    const y = el.getAttribute('data-y');
    if (x && y) {
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }
  });
}

// Ensure tooltip position updates on render will be handled inside the component after tooltip state is defined

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
}

interface LeafletUSMapProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
}

// Helper function to determine state color
function getStateColor(stateData?: StateData) {
  if (!stateData) return '#cccccc'; // default gray if no data
  if (stateData.tossup) return '#8b5cf6'; // purple for tossup
  if (stateData.dem > stateData.rep) return '#3b82f6'; // blue for democrat
  return '#ef4444'; // red for republican
}

const LeafletUSMap: React.FC<LeafletUSMapProps> = ({
  data,
  onStateClick,
  selectedState
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    content: StateData | null;
  }>({ visible: false, x: 0, y: 0, content: null });

  // Ensure tooltip position updates on render
  useEffect(() => {
    setTooltipPosition();
  }, [tooltip]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current, {
      center: [39.8283, -98.5795],
      zoom: 4,
      maxZoom: 10,
      minZoom: 3,
      zoomControl: true,
      scrollWheelZoom: true
    });

    // Add OpenStreetMap tiles (completely free!)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    // Simple state boundary approximations using circles for major population centers
    const stateMarkers = [
      { id: 'CA', name: 'California', lat: 36.7783, lng: -119.4179 },
      { id: 'TX', name: 'Texas', lat: 31.9686, lng: -99.9018 },
      { id: 'FL', name: 'Florida', lat: 27.7663, lng: -82.6404 },
      { id: 'NY', name: 'New York', lat: 40.7128, lng: -74.0060 },
      { id: 'PA', name: 'Pennsylvania', lat: 41.2033, lng: -77.1945 },
      { id: 'IL', name: 'Illinois', lat: 40.3363, lng: -89.0022 },
      { id: 'OH', name: 'Ohio', lat: 40.3888, lng: -82.7649 },
      { id: 'GA', name: 'Georgia', lat: 33.76, lng: -84.39 },
      { id: 'NC', name: 'North Carolina', lat: 35.771, lng: -78.638 },
      { id: 'MI', name: 'Michigan', lat: 43.3266, lng: -84.5361 },
      { id: 'NJ', name: 'New Jersey', lat: 40.314, lng: -74.756 },
      { id: 'VA', name: 'Virginia', lat: 37.768, lng: -78.2057 },
      { id: 'WA', name: 'Washington', lat: 47.042, lng: -120.663 },
      { id: 'AZ', name: 'Arizona', lat: 33.7712, lng: -111.3877 },
      { id: 'MA', name: 'Massachusetts', lat: 42.2352, lng: -71.0275 },
      { id: 'TN', name: 'Tennessee', lat: 35.7449, lng: -86.7489 },
      { id: 'IN', name: 'Indiana', lat: 40.551, lng: -85.602 },
      { id: 'MO', name: 'Missouri', lat: 38.572, lng: -92.603 },
      { id: 'MD', name: 'Maryland', lat: 39.161, lng: -75.526 },
      { id: 'WI', name: 'Wisconsin', lat: 44.269, lng: -89.616 },
      { id: 'CO', name: 'Colorado', lat: 39.059, lng: -105.311 },
      { id: 'MN', name: 'Minnesota', lat: 45.694, lng: -93.900 },
      { id: 'SC', name: 'South Carolina', lat: 33.856, lng: -80.945 },
      { id: 'AL', name: 'Alabama', lat: 32.806, lng: -86.791 },
      { id: 'LA', name: 'Louisiana', lat: 31.169, lng: -91.867 },
      { id: 'KY', name: 'Kentucky', lat: 37.669, lng: -84.670 },
      { id: 'OR', name: 'Oregon', lat: 44.572, lng: -122.070 },
      { id: 'OK', name: 'Oklahoma', lat: 35.565, lng: -96.929 },
      { id: 'CT', name: 'Connecticut', lat: 41.767, lng: -72.677 },
      { id: 'IA', name: 'Iowa', lat: 42.011, lng: -93.210 },
      { id: 'MS', name: 'Mississippi', lat: 32.741, lng: -89.678 },
      { id: 'AR', name: 'Arkansas', lat: 34.969, lng: -92.373 },
      { id: 'KS', name: 'Kansas', lat: 38.526, lng: -96.726 },
      { id: 'UT', name: 'Utah', lat: 40.150, lng: -111.862 },
      { id: 'NV', name: 'Nevada', lat: 38.313, lng: -117.055 },
      { id: 'NM', name: 'New Mexico', lat: 34.840, lng: -106.248 },
      { id: 'WV', name: 'West Virginia', lat: 38.491, lng: -80.954 },
      { id: 'NE', name: 'Nebraska', lat: 41.125, lng: -98.268 },
      { id: 'ID', name: 'Idaho', lat: 44.240, lng: -114.478 },
      { id: 'HI', name: 'Hawaii', lat: 21.094, lng: -157.498 },
      { id: 'NH', name: 'New Hampshire', lat: 43.452, lng: -71.563 },
      { id: 'ME', name: 'Maine', lat: 44.693, lng: -69.381 },
      { id: 'RI', name: 'Rhode Island', lat: 41.680, lng: -71.511 },
      { id: 'MT', name: 'Montana', lat: 46.921, lng: -110.454 },
      { id: 'DE', name: 'Delaware', lat: 39.318, lng: -75.507 },
      { id: 'SD', name: 'South Dakota', lat: 44.299, lng: -99.438 },
      { id: 'ND', name: 'North Dakota', lat: 47.528, lng: -99.784 },
      { id: 'AK', name: 'Alaska', lat: 61.370, lng: -152.404 },
      { id: 'VT', name: 'Vermont', lat: 44.046, lng: -72.710 },
      { id: 'WY', name: 'Wyoming', lat: 42.756, lng: -107.302 },
      { id: 'DC', name: 'Washington D.C.', lat: 38.895, lng: -77.036 }
    ];

    // Add circle markers for each state
    stateMarkers.forEach(state => {
      const stateData = data.find(d => d.id === state.id);
      const color = getStateColor(stateData);
      const radius = stateData?.electoral_votes ? Math.max(8, stateData.electoral_votes * 2) : 15;

      const circle = L.circleMarker([state.lat, state.lng], {
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillColor: color,
        fillOpacity: 0.8,
        radius: radius
      }).addTo(map);

      // Add state label
      L.marker([state.lat, state.lng], {
        icon: L.divIcon({
          html: `<div style="color: white; font-weight: bold; font-size: 12px; text-shadow: 1px 1px 2px rgba(0,0,0,0.7); text-align: center; line-height: ${radius * 2}px;">${state.id}</div>`,
          className: 'state-label',
          iconSize: [radius * 2, radius * 2],
          iconAnchor: [radius, radius]
        })
      }).addTo(map);

      // Add click and hover events
      circle.on('mouseover', (e: L.LeafletMouseEvent) => {
        if (stateData) {
          setTooltip({
            visible: true,
            x: e.originalEvent.pageX,
            y: e.originalEvent.pageY,
            content: stateData
          });
        }
        circle.setStyle({ weight: 4, opacity: 1 });
      });

      circle.on('mouseout', () => {
        setTooltip({ visible: false, x: 0, y: 0, content: null });
        circle.setStyle({ weight: 2, opacity: 1 });
      });

      circle.on('click', () => {
        if (onStateClick) {
          onStateClick(state.id);
        }
      });
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [data, onStateClick]);

  return (
    <div className="leaflet-usmap-container">
      <div
        ref={mapRef}
        className="leaflet-usmap-map"
      />
      {tooltip.visible && tooltip.content && (
        <div
          className="leaflet-usmap-tooltip"
          data-x={tooltip.x + 12}
          data-y={tooltip.y + 12}
        >
          <div className="font-bold text-base mb-1">{tooltip.content.name}</div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-blue-400">Democrat:</span>
              <span className="font-semibold">{tooltip.content.dem}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-400">Republican:</span>
              <span className="font-semibold">{tooltip.content.rep}%</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className={`font-semibold ${
                tooltip.content.tossup 
                  ? 'text-purple-400' 
                  : tooltip.content.dem > tooltip.content.rep 
                    ? 'text-blue-400' 
                    : 'text-red-400'
              }`}>
                {tooltip.content.tossup 
                  ? 'Toss-up' 
                  : tooltip.content.dem > tooltip.content.rep 
                    ? 'Dem Leading' 
                    : 'Rep Leading'
                }
              </span>
            </div>
            {tooltip.content.electoral_votes && (
              <div className="flex justify-between pt-1 border-t border-gray-700">
                <span>Electoral Votes:</span>
                <span className="font-bold text-yellow-400">{tooltip.content.electoral_votes}</span>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="absolute bottom-2 right-2 bg-white bg-opacity-90 px-2 py-1 rounded text-xs">
        🗺️ OpenStreetMap - Free & Open Source
      </div>
    </div>
  );
};

export default LeafletUSMap;
