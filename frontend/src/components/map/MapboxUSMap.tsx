import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './MapboxUSMap.css';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
}

interface MapboxUSMapProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
  accessToken: string;
}

const MapboxUSMap: React.FC<MapboxUSMapProps> = ({ 
  data, 
  onStateClick, 
  selectedState, 
  accessToken 
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [tooltip, setTooltip] = useState<{ 
    visible: boolean; 
    x: number; 
    y: number; 
    content: StateData | null 
  }>({ visible: false, x: 0, y: 0, content: null });

  const getStateColor = (stateData: StateData | undefined) => {
    if (!stateData) return '#e5e7eb'; // gray for no data
    
    if (stateData.tossup) return '#8b5cf6'; // purple for tossup
    if (stateData.dem > stateData.rep) return '#3b82f6'; // blue for democrat
    return '#ef4444'; // red for republican
  };

  useEffect(() => {
    if (map.current) return; // Initialize map only once
    if (!mapContainer.current) return;

    // Set Mapbox access token
    mapboxgl.accessToken = accessToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [-98.5795, 39.8283], // Center of US
      zoom: 3.5,
      maxZoom: 8,
      minZoom: 2
    });

    map.current.on('load', () => {
      if (!map.current) return;

      // Add US states data source
      map.current.addSource('states', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            // Simplified GeoJSON features for US states
            // California
            {
              type: 'Feature',
              properties: { STATE: 'CA', NAME: 'California' },
              geometry: {
                type: 'Polygon',
                coordinates: [[
                  [-124.39, 42.00], [-124.39, 32.53], [-114.13, 32.53], 
                  [-114.13, 35.00], [-120.00, 36.00], [-124.39, 42.00]
                ]]
              }
            },
            // Texas
            {
              type: 'Feature',
              properties: { STATE: 'TX', NAME: 'Texas' },
              geometry: {
                type: 'Polygon',
                coordinates: [[
                  [-106.65, 31.78], [-93.51, 29.77], [-93.51, 33.02], 
                  [-103.04, 36.50], [-106.65, 31.78]
                ]]
              }
            },
            // Florida  
            {
              type: 'Feature',
              properties: { STATE: 'FL', NAME: 'Florida' },
              geometry: {
                type: 'Polygon',
                coordinates: [[
                  [-87.63, 30.86], [-80.03, 25.84], [-80.03, 31.00], 
                  [-87.63, 30.86]
                ]]
              }
            },
            // New York
            {
              type: 'Feature',
              properties: { STATE: 'NY', NAME: 'New York' },
              geometry: {
                type: 'Polygon',
                coordinates: [[
                  [-79.76, 42.27], [-71.86, 40.91], [-73.34, 45.01], 
                  [-79.76, 45.01], [-79.76, 42.27]
                ]]
              }
            },
            // Pennsylvania
            {
              type: 'Feature',
              properties: { STATE: 'PA', NAME: 'Pennsylvania' },
              geometry: {
                type: 'Polygon',
                coordinates: [[
                  [-80.52, 39.72], [-74.69, 39.72], [-74.69, 42.27], 
                  [-80.52, 42.27], [-80.52, 39.72]
                ]]
              }
            }
            // Add more states as needed...
          ]
        }
      });

      // Add fill layer for states
      map.current.addLayer({
        id: 'states-fill',
        type: 'fill',
        source: 'states',
        paint: {
          'fill-color': [
            'case',
            ['==', ['get', 'STATE'], 'CA'], getStateColor(data.find(d => d.id === 'CA')),
            ['==', ['get', 'STATE'], 'TX'], getStateColor(data.find(d => d.id === 'TX')),
            ['==', ['get', 'STATE'], 'FL'], getStateColor(data.find(d => d.id === 'FL')),
            ['==', ['get', 'STATE'], 'NY'], getStateColor(data.find(d => d.id === 'NY')),
            ['==', ['get', 'STATE'], 'PA'], getStateColor(data.find(d => d.id === 'PA')),
            '#e5e7eb'
          ],
          'fill-opacity': 0.8
        }
      });

      // Add border layer for states
      map.current.addLayer({
        id: 'states-border',
        type: 'line',
        source: 'states',
        paint: {
          'line-color': '#ffffff',
          'line-width': 2
        }
      });

      // Add click event
      map.current.on('click', 'states-fill', (e) => {
        if (e.features && e.features[0] && onStateClick) {
          const stateId = e.features[0].properties?.STATE;
          if (stateId) {
            onStateClick(stateId);
          }
        }
      });

      // Add hover events
      map.current.on('mouseenter', 'states-fill', (e) => {
        if (map.current) {
          map.current.getCanvas().style.cursor = 'pointer';
        }
        
        if (e.features && e.features[0]) {
          const stateId = e.features[0].properties?.STATE;
          const stateData = data.find(d => d.id === stateId);
          
          if (stateData) {
            setTooltip({
              visible: true,
              x: e.originalEvent.pageX,
              y: e.originalEvent.pageY,
              content: stateData
            });
          }
        }
      });

      map.current.on('mouseleave', 'states-fill', () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = '';
        }
        setTooltip({ visible: false, x: 0, y: 0, content: null });
      });

      map.current.on('mousemove', 'states-fill', (e) => {
        setTooltip(prev => ({
          ...prev,
          x: e.originalEvent.pageX,
          y: e.originalEvent.pageY
        }));
      });
    });

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, [data, onStateClick, accessToken]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Tooltip */}
        <div
          className={`fixed bg-gray-900 text-white p-3 rounded-lg shadow-xl text-sm max-w-xs pointer-events-none z-50 mapbox-tooltip`}
          data-x={tooltip.x + 12}
          data-y={tooltip.y + 12}
        >
          {tooltip.content && (
            <>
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
            </>
          )}
        </div>
    </div>
  );
};

export default MapboxUSMap;
