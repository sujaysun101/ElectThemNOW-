import React, { useRef, useEffect, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './MapboxElectoralMap.css';

// Set Mapbox access token
mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || '';

interface MapboxElectoralMapProps {
  selectedLayer: string;
  onStateClick?: (stateCode: string, stateName: string) => void;
  onDistrictClick?: (district: string) => void;
  pollingData?: Record<string, any>;
}

const MapboxElectoralMap: React.FC<MapboxElectoralMapProps> = ({
  selectedLayer,
  onStateClick,
  onDistrictClick,
  pollingData = {}
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [-98.5, 39.8], // Center of US
      zoom: 4,
      minZoom: 3,
      maxZoom: 10
    });

    map.current.on('load', () => {
      setMapLoaded(true);
      loadElectoralData();
    });

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  // Load electoral boundary data
  const loadElectoralData = useCallback(async () => {
    if (!map.current) return;

    try {
      // Add states layer
      const statesResponse = await fetch('/data/us-states.geojson');
      const statesData = await statesResponse.json();
      
      map.current.addSource('states', {
        type: 'geojson',
        data: statesData
      });

      // Add congressional districts layer
      const districtsResponse = await fetch('/data/us-congress-districts.geojson');
      const districtsData = await districtsResponse.json();
      
      map.current.addSource('districts', {
        type: 'geojson',
        data: districtsData
      });

      // Add initial layers
      addStateLayers();
      addDistrictLayers();
      
      // Add click handlers
      addClickHandlers();

    } catch (error) {
      console.error('Error loading map data:', error);
      // Fallback to mock data for demo
      addMockLayers();
    }
  }, []);

  const addStateLayers = () => {
    if (!map.current) return;

    // State fill layer
    map.current.addLayer({
      id: 'states-fill',
      type: 'fill',
      source: 'states',
      paint: {
        'fill-color': [
          'case',
          ['==', ['get', 'lean'], 'democrat'],
          '#3b82f6', // Blue
          ['==', ['get', 'lean'], 'republican'],
          '#ef4444', // Red
          ['==', ['get', 'lean'], 'tossup'],
          '#a855f7', // Purple
          '#e5e7eb' // Gray default
        ],
        'fill-opacity': [
          'case',
          ['==', ['get', 'confidence'], 'high'], 0.8,
          ['==', ['get', 'confidence'], 'medium'], 0.6,
          0.4
        ]
      }
    });

    // State border layer
    map.current.addLayer({
      id: 'states-border',
      type: 'line',
      source: 'states',
      paint: {
        'line-color': '#374151',
        'line-width': 1
      }
    });

    // State labels layer
    map.current.addLayer({
      id: 'states-labels',
      type: 'symbol',
      source: 'states',
      layout: {
        'text-field': ['get', 'STUSPS'], // State abbreviation
        'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        'text-size': 14,
        'text-transform': 'uppercase'
      },
      paint: {
        'text-color': '#1f2937',
        'text-halo-color': '#ffffff',
        'text-halo-width': 1
      }
    });
  };

  const addDistrictLayers = () => {
    if (!map.current) return;

    // Congressional districts fill
    map.current.addLayer({
      id: 'districts-fill',
      type: 'fill',
      source: 'districts',
      paint: {
        'fill-color': [
          'case',
          ['==', ['get', 'lean'], 'democrat'],
          '#3b82f6',
          ['==', ['get', 'lean'], 'republican'],
          '#ef4444',
          ['==', ['get', 'lean'], 'tossup'],
          '#a855f7',
          '#f3f4f6'
        ],
        'fill-opacity': 0.7
      },
      layout: {
        'visibility': 'none' // Hidden by default
      }
    });

    // District borders
    map.current.addLayer({
      id: 'districts-border',
      type: 'line',
      source: 'districts',
      paint: {
        'line-color': '#6b7280',
        'line-width': 0.5
      },
      layout: {
        'visibility': 'none'
      }
    });
  };

  const addMockLayers = () => {
    if (!map.current) return;

    // Add mock state data for demo
    const mockStatesData: GeoJSON.FeatureCollection<GeoJSON.Geometry, GeoJSON.GeoJsonProperties> = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            NAME: 'California',
            STUSPS: 'CA',
            lean: 'democrat',
            confidence: 'high',
            dem_percent: 65,
            rep_percent: 35
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-124.4096, 42.0095],
              [-114.1308, 42.0095],
              [-114.1308, 32.5343],
              [-124.4096, 32.5343],
              [-124.4096, 42.0095]
            ]]
          }
        }
        // Add more mock states as needed
      ]
    };

    map.current.addSource('mock-states', {
      type: 'geojson',
      data: mockStatesData
    });

    map.current.addLayer({
      id: 'mock-states-fill',
      type: 'fill',
      source: 'mock-states',
      paint: {
        'fill-color': '#3b82f6',
        'fill-opacity': 0.6
      }
    });
  };

  const addClickHandlers = () => {
    if (!map.current) return;

    // State click handler
    map.current.on('click', 'states-fill', (e) => {
      if (e.features && e.features[0]) {
        const feature = e.features[0];
        const stateCode = feature.properties?.STUSPS;
        const stateName = feature.properties?.NAME;
        
        if (onStateClick && stateCode && stateName) {
          onStateClick(stateCode, stateName);
        }

        // Show popup with polling data
        showStatePopup(e, feature);
      }
    });

    // District click handler
    map.current.on('click', 'districts-fill', (e) => {
      if (e.features && e.features[0]) {
        const feature = e.features[0];
        const district = feature.properties?.DISTRICT;
        
        if (onDistrictClick && district) {
          onDistrictClick(district);
        }

        showDistrictPopup(e, feature);
      }
    });

    // Change cursor on hover
    map.current.on('mouseenter', 'states-fill', () => {
      if (map.current) {
        map.current.getCanvas().style.cursor = 'pointer';
      }
    });

    map.current.on('mouseleave', 'states-fill', () => {
      if (map.current) {
        map.current.getCanvas().style.cursor = '';
      }
    });
  };

  const showStatePopup = (e: mapboxgl.MapMouseEvent, feature: any) => {
    if (!map.current) return;

    const coordinates = e.lngLat;
    const properties = feature.properties;
    
    const popupContent = `
      <div class="p-3 min-w-48">
        <h3 class="font-bold text-lg mb-2">${properties.NAME}</h3>
        <div class="space-y-1 text-sm">
          <div class="flex justify-between">
            <span class="text-blue-600">Democrat:</span>
            <span class="font-medium">${properties.dem_percent || 'N/A'}%</span>
          </div>
          <div class="flex justify-between">
            <span class="text-red-600">Republican:</span>
            <span class="font-medium">${properties.rep_percent || 'N/A'}%</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Lean:</span>
            <span class="font-medium capitalize">${properties.lean || 'Unknown'}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Confidence:</span>
            <span class="font-medium capitalize">${properties.confidence || 'Unknown'}</span>
          </div>
        </div>
      </div>
    `;

    new mapboxgl.Popup()
      .setLngLat(coordinates)
      .setHTML(popupContent)
      .addTo(map.current);
  };

  const showDistrictPopup = (e: mapboxgl.MapMouseEvent, feature: any) => {
    if (!map.current) return;

    const coordinates = e.lngLat;
    const properties = feature.properties;
    
    const popupContent = `
      <div class="p-3 min-w-48">
        <h3 class="font-bold text-lg mb-2">${properties.STATE} - District ${properties.DISTRICT}</h3>
        <div class="space-y-1 text-sm">
          <div class="flex justify-between">
            <span class="text-blue-600">Democrat:</span>
            <span class="font-medium">${properties.dem_percent || 'N/A'}%</span>
          </div>
          <div class="flex justify-between">
            <span class="text-red-600">Republican:</span>
            <span class="font-medium">${properties.rep_percent || 'N/A'}%</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Lean:</span>
            <span class="font-medium capitalize">${properties.lean || 'Toss-up'}</span>
          </div>
        </div>
      </div>
    `;

    new mapboxgl.Popup()
      .setLngLat(coordinates)
      .setHTML(popupContent)
      .addTo(map.current);
  };

  // Update map based on selected layer
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    switch (selectedLayer) {
      case 'presidential':
      case 'senate':
        // Show state-level data
        map.current.setLayoutProperty('states-fill', 'visibility', 'visible');
        map.current.setLayoutProperty('states-border', 'visibility', 'visible');
        map.current.setLayoutProperty('states-labels', 'visibility', 'visible');
        map.current.setLayoutProperty('districts-fill', 'visibility', 'none');
        map.current.setLayoutProperty('districts-border', 'visibility', 'none');
        break;
      
      case 'house':
        // Show district-level data
        map.current.setLayoutProperty('states-fill', 'visibility', 'none');
        map.current.setLayoutProperty('states-labels', 'visibility', 'none');
        map.current.setLayoutProperty('districts-fill', 'visibility', 'visible');
        map.current.setLayoutProperty('districts-border', 'visibility', 'visible');
        map.current.setLayoutProperty('states-border', 'visibility', 'visible');
        break;
      
      case 'local':
        // Show both for local context
        map.current.setLayoutProperty('states-fill', 'visibility', 'visible');
        map.current.setLayoutProperty('states-border', 'visibility', 'visible');
        map.current.setLayoutProperty('districts-fill', 'visibility', 'visible');
        map.current.setLayoutProperty('districts-border', 'visibility', 'visible');
        break;
      
      default:
        break;
    }
  }, [selectedLayer, mapLoaded]);

  // Update map data when polling data changes
  useEffect(() => {
    if (!map.current || !mapLoaded || !pollingData) return;

    // Update state colors based on new polling data
    Object.entries(pollingData).forEach(([stateCode, data]: [string, any]) => {
      if (map.current?.getSource('states')) {
        // Update feature properties
        // This would typically be done by updating the data source
        console.log(`Updating ${stateCode} with data:`, data);
      }
    });
  }, [pollingData, mapLoaded]);

  return (
      <div 
        ref={mapContainer} 
        className="w-full h-full rounded-lg overflow-hidden min-h-400"
      >
      
      {/* Map Controls */}
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-2 space-y-2">
        <button
          onClick={() => map.current?.flyTo({ center: [-98.5, 39.8], zoom: 4 })}
          className="block w-full px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded transition-colors"
        >
          Reset View
        </button>
        
        <div className="text-xs text-gray-500 pt-2 border-t">
          {selectedLayer === 'presidential' && 'Presidential Election'}
          {selectedLayer === 'senate' && 'Senate Races'}
          {selectedLayer === 'house' && 'House Districts'}
          {selectedLayer === 'local' && 'Local Elections'}
        </div>
      </div>

      {/* Loading indicator */}
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
          <div className="text-center">
            <div className="spinner w-8 h-8 border-4 border-blue-democrat-200 border-t-blue-democrat-600 rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}

      {/* Attribution */}
      <div className="absolute bottom-2 right-2 text-xs text-gray-500 bg-white bg-opacity-75 px-2 py-1 rounded">
        © Mapbox © OpenStreetMap
      </div>
    </div>
  );
};

export default MapboxElectoralMap;
