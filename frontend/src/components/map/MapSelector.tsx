import React, { useState } from 'react';
import D3USMap from './D3USMap';
import MapboxUSMap from './MapboxUSMap';
import USMap from './USMap';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
}

interface MapSelectorProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
}

type MapType = 'svg' | 'd3' | 'mapbox';

const MapSelector: React.FC<MapSelectorProps> = ({ 
  data, 
  onStateClick, 
  selectedState 
}) => {
  const [mapType, setMapType] = useState<MapType>('d3');
  
  // You would need to get this from environment variables or config
  const MAPBOX_ACCESS_TOKEN = process.env.REACT_APP_MAPBOX_ACCESS_TOKEN || 'your-mapbox-token-here';

  const renderMap = () => {
    switch (mapType) {
      case 'svg':
        return (
          <USMap
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
          />
        );
      case 'd3':
        return (
          <D3USMap
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
            width={960}
            height={500}
          />
        );
      case 'mapbox':
        return (
          <MapboxUSMap
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
            accessToken={MAPBOX_ACCESS_TOKEN}
          />
        );
      default:
        return (
          <D3USMap
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
            width={960}
            height={500}
          />
        );
    }
  };

  return (
    <div className="w-full h-full">
      {/* Map Type Selector */}
      <div className="mb-4 flex justify-center space-x-2">
        <button
          onClick={() => setMapType('d3')}
          className={`px-4 py-2 rounded-lg font-medium ${
            mapType === 'd3'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          D3.js Map
        </button>
        <button
          onClick={() => setMapType('svg')}
          className={`px-4 py-2 rounded-lg font-medium ${
            mapType === 'svg'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          SVG Map
        </button>
        <button
          onClick={() => setMapType('mapbox')}
          className={`px-4 py-2 rounded-lg font-medium ${
            mapType === 'mapbox'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Mapbox GL
        </button>
      </div>

      {/* Map Container */}
      <div className="w-full h-96 bg-gray-50 rounded-lg overflow-hidden">
        {renderMap()}
      </div>

      {/* Map Info */}
      <div className="mt-2 text-sm text-gray-600 text-center">
        {mapType === 'd3' && 'Interactive D3.js-powered electoral map with geometric state representations'}
        {mapType === 'svg' && 'Lightweight SVG-based map with custom state paths'}
        {mapType === 'mapbox' && 'Professional Mapbox GL map with satellite imagery and real geographic boundaries'}
      </div>
    </div>
  );
};

export default MapSelector;
