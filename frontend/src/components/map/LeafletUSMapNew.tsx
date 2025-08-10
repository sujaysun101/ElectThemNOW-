import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// State coordinates for US states (approximate centers)
const stateCoordinates: { [key: string]: [number, number] } = {
  'AL': [32.806671, -86.791130],
  'AK': [61.370716, -152.404419],
  'AZ': [33.729759, -111.431221],
  'AR': [34.969704, -92.373123],
  'CA': [36.116203, -119.681564],
  'CO': [39.059811, -105.311104],
  'CT': [41.597782, -72.755371],
  'DE': [39.318523, -75.507141],
  'FL': [27.766279, -81.686783],
  'GA': [33.040619, -83.643074],
  'HI': [21.094318, -157.498337],
  'ID': [44.240459, -114.478828],
  'IL': [40.349457, -88.986137],
  'IN': [39.849426, -86.258278],
  'IA': [42.011539, -93.210526],
  'KS': [38.526600, -96.726486],
  'KY': [37.668140, -84.670067],
  'LA': [31.169546, -91.867805],
  'ME': [44.323535, -69.765261],
  'MD': [39.063946, -76.802101],
  'MA': [42.230171, -71.530106],
  'MI': [43.326618, -84.536095],
  'MN': [45.694454, -93.900192],
  'MS': [32.741646, -89.678696],
  'MO': [38.572954, -92.189283],
  'MT': [47.052952, -110.454353],
  'NE': [41.12537, -98.268082],
  'NV': [38.313515, -117.055374],
  'NH': [43.452492, -71.563896],
  'NJ': [40.298904, -74.521011],
  'NM': [34.840515, -106.248482],
  'NY': [42.165726, -74.948051],
  'NC': [35.630066, -79.806419],
  'ND': [47.528912, -99.784012],
  'OH': [40.388783, -82.764915],
  'OK': [35.565342, -96.928917],
  'OR': [44.572021, -122.070938],
  'PA': [40.590752, -77.209755],
  'RI': [41.680893, -71.51178],
  'SC': [33.856892, -80.945007],
  'SD': [44.299782, -99.438828],
  'TN': [35.747845, -86.692345],
  'TX': [31.054487, -97.563461],
  'UT': [40.150032, -111.862434],
  'VT': [44.045876, -72.710686],
  'VA': [37.769337, -78.169968],
  'WA': [47.400902, -121.490494],
  'WV': [38.491226, -80.954570],
  'WI': [44.268543, -89.616508],
  'WY': [42.755966, -107.302490],
  'DC': [38.907192, -77.036871]
};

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

// Component to fit bounds to US
const FitBounds: React.FC = () => {
  const map = useMap();
  
  useEffect(() => {
    // Fit bounds to continental US
    map.fitBounds([
      [24.396308, -125.0], // Southwest corner
      [49.384358, -66.93457] // Northeast corner
    ]);
  }, [map]);
  
  return null;
};

const LeafletUSMap: React.FC<LeafletUSMapProps> = ({ 
  data,
  onStateClick, 
  selectedState 
}) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time for map tiles
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const getStateColor = (state: StateData) => {
    if (state.tossup) return '#9333ea'; // Purple for tossup
    if (state.dem > state.rep) return '#3b82f6'; // Blue for Democrat
    return '#ef4444'; // Red for Republican
  };

  const getMarkerSize = (state: StateData) => {
    const baseSize = 8;
    const electoralVotes = state.electoral_votes || 3;
    return Math.max(baseSize, Math.min(25, baseSize + (electoralVotes / 2)));
  };

  if (isLoading) {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading OpenStreetMap...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[39.8283, -98.5795]} // Center of US
        zoom={4}
        scrollWheelZoom={true}
        className="w-full h-full rounded-lg"
        style={{ minHeight: '400px' }}
      >
        <FitBounds />
        
        {/* OpenStreetMap tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        
        {/* State markers */}
        {data.map((state) => {
          const coordinates = stateCoordinates[state.id];
          if (!coordinates) return null;
          
          return (
            <CircleMarker
              key={state.id}
              center={coordinates}
              radius={getMarkerSize(state)}
              pathOptions={{
                fillColor: getStateColor(state),
                color: selectedState === state.id ? '#000' : '#fff',
                weight: selectedState === state.id ? 3 : 2,
                opacity: 1,
                fillOpacity: 0.8
              }}
              eventHandlers={{
                click: () => {
                  if (onStateClick) {
                    onStateClick(state.id);
                  }
                },
              }}
            >
              <Popup>
                <div className="p-2 min-w-48">
                  <h3 className="font-bold text-lg mb-2">{state.name}</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-600">Democrat:</span>
                      <span className="font-semibold">{state.dem}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-600">Republican:</span>
                      <span className="font-semibold">{state.rep}%</span>
                    </div>
                    {state.electoral_votes && (
                      <div className="flex justify-between pt-1 border-t">
                        <span className="text-gray-600">Electoral Votes:</span>
                        <span className="font-semibold">{state.electoral_votes}</span>
                      </div>
                    )}
                    {state.tossup && (
                      <div className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-semibold mt-2">
                        Toss-up State
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white bg-opacity-95 rounded-lg shadow-lg p-3">
        <h4 className="font-semibold text-sm mb-2">Legend</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Democrat Leading</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Republican Leading</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-purple-600"></div>
            <span>Toss-up</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t text-xs text-gray-600">
          Marker size = Electoral votes
        </div>
      </div>
      
      {/* Attribution */}
      <div className="absolute bottom-4 right-4 bg-white bg-opacity-90 px-2 py-1 rounded shadow text-xs">
        <a 
          href="https://www.openstreetmap.org/copyright" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          © OpenStreetMap
        </a>
      </div>
    </div>
  );
};

export default LeafletUSMap;
