import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import FreeMapSelector from '../components/map/FreeMapSelector';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes: number;
}

interface RaceData {
  type: 'presidential' | 'senate' | 'house' | 'governor';
  state: string;
  candidates: Array<{
    name: string;
    party: string;
    polling_average: number;
  }>;
  last_updated: string;
}

const MapPage: React.FC = () => {
  const [selectedRace, setSelectedRace] = useState<'presidential' | 'senate' | 'house' | 'governor'>('presidential');
  const [selectedState, setSelectedState] = useState<string>('');
  const [mapData, setMapData] = useState<StateData[]>([]);
  const [raceData, setRaceData] = useState<RaceData[]>([]);
  const [loading, setLoading] = useState(true);

  // Sample polling data - replace with actual API calls
  const sampleData: StateData[] = [
    { id: 'CA', name: 'California', dem: 62, rep: 34, tossup: false, electoral_votes: 54 },
    { id: 'TX', name: 'Texas', dem: 44, rep: 52, tossup: false, electoral_votes: 40 },
    { id: 'FL', name: 'Florida', dem: 48, rep: 49, tossup: true, electoral_votes: 30 },
    { id: 'NY', name: 'New York', dem: 58, rep: 38, tossup: false, electoral_votes: 28 },
    { id: 'PA', name: 'Pennsylvania', dem: 49, rep: 47, tossup: true, electoral_votes: 19 },
    { id: 'IL', name: 'Illinois', dem: 56, rep: 40, tossup: false, electoral_votes: 19 },
    { id: 'OH', name: 'Ohio', dem: 45, rep: 51, tossup: false, electoral_votes: 17 },
    { id: 'GA', name: 'Georgia', dem: 48, rep: 48, tossup: true, electoral_votes: 16 },
    { id: 'NC', name: 'North Carolina', dem: 47, rep: 49, tossup: true, electoral_votes: 16 },
    { id: 'MI', name: 'Michigan', dem: 50, rep: 46, tossup: true, electoral_votes: 15 },
    { id: 'NJ', name: 'New Jersey', dem: 57, rep: 40, tossup: false, electoral_votes: 14 },
    { id: 'VA', name: 'Virginia', dem: 52, rep: 44, tossup: false, electoral_votes: 13 },
    { id: 'WA', name: 'Washington', dem: 58, rep: 38, tossup: false, electoral_votes: 12 },
    { id: 'AZ', name: 'Arizona', dem: 48, rep: 49, tossup: true, electoral_votes: 11 },
    { id: 'MA', name: 'Massachusetts', dem: 63, rep: 33, tossup: false, electoral_votes: 11 },
    { id: 'TN', name: 'Tennessee', dem: 40, rep: 56, tossup: false, electoral_votes: 11 },
    { id: 'IN', name: 'Indiana', dem: 42, rep: 54, tossup: false, electoral_votes: 11 },
    { id: 'MO', name: 'Missouri', dem: 43, rep: 53, tossup: false, electoral_votes: 10 },
    { id: 'MD', name: 'Maryland', dem: 62, rep: 34, tossup: false, electoral_votes: 10 },
    { id: 'WI', name: 'Wisconsin', dem: 49, rep: 47, tossup: true, electoral_votes: 10 },
    { id: 'CO', name: 'Colorado', dem: 53, rep: 43, tossup: false, electoral_votes: 10 },
    { id: 'MN', name: 'Minnesota', dem: 52, rep: 44, tossup: false, electoral_votes: 10 },
    { id: 'SC', name: 'South Carolina', dem: 43, rep: 53, tossup: false, electoral_votes: 9 },
    { id: 'AL', name: 'Alabama', dem: 37, rep: 59, tossup: false, electoral_votes: 9 },
    { id: 'LA', name: 'Louisiana', dem: 40, rep: 56, tossup: false, electoral_votes: 8 },
    { id: 'KY', name: 'Kentucky', dem: 39, rep: 57, tossup: false, electoral_votes: 8 },
    { id: 'OR', name: 'Oregon', dem: 55, rep: 41, tossup: false, electoral_votes: 8 },
    { id: 'OK', name: 'Oklahoma', dem: 33, rep: 63, tossup: false, electoral_votes: 7 },
    { id: 'CT', name: 'Connecticut', dem: 57, rep: 40, tossup: false, electoral_votes: 7 },
    { id: 'IA', name: 'Iowa', dem: 45, rep: 51, tossup: false, electoral_votes: 6 },
    { id: 'MS', name: 'Mississippi', dem: 41, rep: 55, tossup: false, electoral_votes: 6 },
    { id: 'AR', name: 'Arkansas', dem: 37, rep: 59, tossup: false, electoral_votes: 6 },
    { id: 'KS', name: 'Kansas', dem: 41, rep: 55, tossup: false, electoral_votes: 6 },
    { id: 'UT', name: 'Utah', dem: 35, rep: 61, tossup: false, electoral_votes: 6 },
    { id: 'NV', name: 'Nevada', dem: 49, rep: 47, tossup: true, electoral_votes: 6 },
    { id: 'NM', name: 'New Mexico', dem: 52, rep: 44, tossup: false, electoral_votes: 5 },
    { id: 'WV', name: 'West Virginia', dem: 32, rep: 64, tossup: false, electoral_votes: 4 },
    { id: 'NE', name: 'Nebraska', dem: 39, rep: 57, tossup: false, electoral_votes: 5 },
    { id: 'ID', name: 'Idaho', dem: 33, rep: 63, tossup: false, electoral_votes: 4 },
    { id: 'HI', name: 'Hawaii', dem: 62, rep: 34, tossup: false, electoral_votes: 4 },
    { id: 'NH', name: 'New Hampshire', dem: 50, rep: 46, tossup: true, electoral_votes: 4 },
    { id: 'ME', name: 'Maine', dem: 53, rep: 43, tossup: false, electoral_votes: 4 },
    { id: 'RI', name: 'Rhode Island', dem: 58, rep: 38, tossup: false, electoral_votes: 4 },
    { id: 'MT', name: 'Montana', dem: 42, rep: 54, tossup: false, electoral_votes: 4 },
    { id: 'DE', name: 'Delaware', dem: 57, rep: 40, tossup: false, electoral_votes: 3 },
    { id: 'SD', name: 'South Dakota', dem: 38, rep: 58, tossup: false, electoral_votes: 3 },
    { id: 'ND', name: 'North Dakota', dem: 35, rep: 61, tossup: false, electoral_votes: 3 },
    { id: 'AK', name: 'Alaska', dem: 40, rep: 56, tossup: false, electoral_votes: 3 },
    { id: 'DC', name: 'Washington D.C.', dem: 92, rep: 5, tossup: false, electoral_votes: 3 },
    { id: 'VT', name: 'Vermont', dem: 64, rep: 32, tossup: false, electoral_votes: 3 },
    { id: 'WY', name: 'Wyoming', dem: 28, rep: 68, tossup: false, electoral_votes: 3 }
  ];

  useEffect(() => {
    // Simulate API loading
    setLoading(true);
    setTimeout(() => {
      setMapData(sampleData);
      setLoading(false);
    }, 1000);
  }, [selectedRace]);

  const handleStateClick = (stateId: string) => {
    setSelectedState(stateId === selectedState ? '' : stateId);
  };

  const getElectoralTotals = () => {
    const dem = mapData.filter(state => !state.tossup && state.dem > state.rep)
                     .reduce((sum, state) => sum + state.electoral_votes, 0);
    const rep = mapData.filter(state => !state.tossup && state.rep > state.dem)
                     .reduce((sum, state) => sum + state.electoral_votes, 0);
    const tossup = mapData.filter(state => state.tossup)
                         .reduce((sum, state) => sum + state.electoral_votes, 0);
    
    return { dem, rep, tossup };
  };

  const selectedStateData = mapData.find(state => state.id === selectedState);
  const electoralTotals = getElectoralTotals();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-red-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Interactive Election Map
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Explore real-time polling data across all 50 states and Washington D.C. 
            Click on any state to see detailed polling information.
          </p>
        </div>

        {/* Race Type Selector */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg shadow-md p-2 flex space-x-2">
            {[
              { key: 'presidential', label: 'Presidential' },
              { key: 'senate', label: 'Senate' },
              { key: 'house', label: 'House' },
              { key: 'governor', label: 'Governor' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSelectedRace(key as any)}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  selectedRace === key
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Electoral College Summary */}
        {selectedRace === 'presidential' && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-center mb-4">Electoral College</h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-blue-100 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">{electoralTotals.dem}</div>
                <div className="text-sm text-blue-600">Democrat</div>
              </div>
              <div className="bg-purple-100 rounded-lg p-4">
                <div className="text-2xl font-bold text-purple-600">{electoralTotals.tossup}</div>
                <div className="text-sm text-purple-600">Toss-up</div>
              </div>
              <div className="bg-red-100 rounded-lg p-4">
                <div className="text-2xl font-bold text-red-600">{electoralTotals.rep}</div>
                <div className="text-sm text-red-600">Republican</div>
              </div>
            </div>
            <div className="text-center mt-4 text-sm text-gray-600">
              270 electoral votes needed to win
            </div>
          </div>
        )}

        {/* Map and Details Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">United States Electoral Map</h2>
              {loading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <div className="h-auto">
                  <FreeMapSelector
                    data={mapData}
                    onStateClick={handleStateClick}
                    selectedState={selectedState}
                  />
                </div>
              )}
              
              {/* Legend */}
              <div className="mt-4 flex justify-center space-x-6 text-sm">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
                  <span>Democrat Leading</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-purple-500 rounded mr-2"></div>
                  <span>Toss-up</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                  <span>Republican Leading</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
                  <span>No Data</span>
                </div>
              </div>
            </div>
          </div>

          {/* State Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">
                {selectedStateData ? selectedStateData.name : 'Select a State'}
              </h2>
              
              {selectedStateData ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-100 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-blue-600">
                        {selectedStateData.dem}%
                      </div>
                      <div className="text-sm text-blue-600">Democrat</div>
                    </div>
                    <div className="bg-red-100 rounded-lg p-3 text-center">
                      <div className="text-lg font-bold text-red-600">
                        {selectedStateData.rep}%
                      </div>
                      <div className="text-sm text-red-600">Republican</div>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600 mb-2">Status</div>
                    <div className={`font-medium ${
                      selectedStateData.tossup 
                        ? 'text-purple-600' 
                        : selectedStateData.dem > selectedStateData.rep 
                        ? 'text-blue-600' 
                        : 'text-red-600'
                    }`}>
                      {selectedStateData.tossup 
                        ? 'Toss-up State' 
                        : selectedStateData.dem > selectedStateData.rep 
                        ? 'Democrat Leading' 
                        : 'Republican Leading'
                      }
                    </div>
                  </div>
                  
                  {selectedRace === 'presidential' && (
                    <div className="border-t pt-4">
                      <div className="text-sm text-gray-600 mb-2">Electoral Votes</div>
                      <div className="text-2xl font-bold">
                        {selectedStateData.electoral_votes}
                      </div>
                    </div>
                  )}
                  
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600 mb-2">Margin</div>
                    <div className="text-lg font-medium">
                      {Math.abs(selectedStateData.dem - selectedStateData.rep)}% 
                      {selectedStateData.dem > selectedStateData.rep ? ' D' : ' R'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 text-center py-8">
                  Click on a state in the map to view detailed polling information.
                </div>
              )}
            </div>
            
            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h3 className="text-lg font-bold mb-4">Quick Stats</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Competitive States:</span>
                  <span className="font-medium">{mapData.filter(s => s.tossup).length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Safe Democrat:</span>
                  <span className="font-medium">{mapData.filter(s => !s.tossup && s.dem > s.rep).length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Safe Republican:</span>
                  <span className="font-medium">{mapData.filter(s => !s.tossup && s.rep > s.dem).length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Updated:</span>
                  <span className="font-medium">9:00 AM EST</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
