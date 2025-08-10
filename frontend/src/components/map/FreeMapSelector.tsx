import React, { useState } from 'react';
import { motion } from 'framer-motion';
import USMap from './USMap';
import LeafletUSMapNew from './LeafletUSMapNew';
import EnhancedD3Map from './EnhancedD3Map';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes: number;
}

interface FreeMapSelectorProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
}

type MapType = 'svg' | 'leaflet' | 'd3';

const FreeMapSelector: React.FC<FreeMapSelectorProps> = ({ 
  data,
  onStateClick, 
  selectedState 
}) => {
  const [activeMap, setActiveMap] = useState<MapType>('svg');

  const mapOptions = [
    { 
      id: 'svg' as const, 
      name: 'SVG Map', 
      description: 'Fast & Lightweight',
      icon: '📐',
      available: true
    },
    { 
      id: 'leaflet' as const, 
      name: 'OpenStreetMap', 
      description: 'Real Geography',
      icon: '🗺️',
      available: true
    },
    { 
      id: 'd3' as const, 
      name: 'D3.js Map', 
      description: 'Interactive & Detailed',
      icon: '📊',
      available: true
    }
  ];

  const renderMap = () => {
    switch (activeMap) {
      case 'leaflet':
        return (
          <LeafletUSMapNew 
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
          />
        );
      case 'd3':
        return (
          <EnhancedD3Map 
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
          />
        );
      default:
        return (
          <USMap 
            data={data}
            onStateClick={onStateClick}
            selectedState={selectedState}
          />
        );
    }
  };

  return (
    <div className="free-map-selector w-full">
      {/* Map Type Selector */}
      <div className="flex justify-center mb-6 space-x-4">
        {mapOptions.map((option) => (
          <motion.button
            key={option.id}
            onClick={() => option.available && setActiveMap(option.id)}
            disabled={!option.available}
            className={`px-6 py-3 rounded-lg font-medium transition-all text-center ${
              activeMap === option.id
                ? 'bg-blue-600 text-white shadow-lg'
                : option.available 
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  : 'bg-gray-50 text-gray-400 cursor-not-allowed opacity-60'
            }`}
            whileHover={option.available ? { scale: 1.05 } : {}}
            whileTap={option.available ? { scale: 0.95 } : {}}
          >
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">{option.icon}</span>
              <div className="font-semibold">{option.name}</div>
              <div className="text-xs opacity-75">{option.description}</div>
              {!option.available && (
                <div className="text-xs text-yellow-600 mt-1">🔄 Installing...</div>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Map Display */}
      <motion.div
        key={activeMap}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-lg shadow-lg p-4 mb-4"
      >
        <div className="h-96 w-full">
          {renderMap()}
        </div>
      </motion.div>

      {/* Electoral Summary */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <h3 className="text-lg font-semibold mb-3 text-center">Electoral College Summary</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-blue-500 text-white rounded-lg p-3">
            <div className="text-2xl font-bold">
              {data
                .filter(state => !state.tossup && state.dem > state.rep)
                .reduce((sum, state) => sum + state.electoral_votes, 0)}
            </div>
            <div className="text-sm">Democrat</div>
          </div>
          <div className="bg-purple-500 text-white rounded-lg p-3">
            <div className="text-2xl font-bold">
              {data
                .filter(state => state.tossup)
                .reduce((sum, state) => sum + state.electoral_votes, 0)}
            </div>
            <div className="text-sm">Toss-up</div>
          </div>
          <div className="bg-red-500 text-white rounded-lg p-3">
            <div className="text-2xl font-bold">
              {data
                .filter(state => !state.tossup && state.rep > state.dem)
                .reduce((sum, state) => sum + state.electoral_votes, 0)}
            </div>
            <div className="text-sm">Republican</div>
          </div>
        </div>
        <div className="text-center mt-2 text-sm text-gray-600">
          270 electoral votes needed to win
        </div>
      </div>

      {/* Map Info */}
      <div className="text-center text-sm text-gray-600 bg-green-50 border border-green-200 rounded-lg p-3">
        <p className="font-semibold text-green-800 mb-1">
          ✅ 100% Free & Open Source
        </p>
        <p>
          {activeMap === 'leaflet' && '🗺️ Powered by OpenStreetMap contributors worldwide'}
          {activeMap === 'd3' && '📊 Powered by D3.js & Natural Earth geodata'}
          {activeMap === 'svg' && '📐 Custom SVG implementation - ultra-lightweight'}
        </p>
        <p className="mt-1 text-xs">
          No API keys required • No usage limits • No tracking
        </p>
      </div>

      {/* Instructions */}
      {selectedState && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3"
        >
          <div className="text-blue-800 font-semibold">
            Selected: {data.find(d => d.id === selectedState)?.name}
          </div>
          <div className="text-blue-600 text-sm mt-1">
            Click another state to compare, or click the same state to deselect
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default FreeMapSelector;
