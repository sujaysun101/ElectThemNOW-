import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import USMap from '../components/map/USMap';

const MapPage = () => {
  const [selectedLayer, setSelectedLayer] = useState<string>('presidential');
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);

  const layers = [
    { id: 'presidential', name: 'Presidential', icon: '🏛️' },
    { id: 'senate', name: 'Senate', icon: '🏫' },
    { id: 'house', name: 'House', icon: '🏘️' },
    { id: 'local', name: 'Local', icon: '🏢' }
  ];

  // Mock data loading
  useEffect(() => {
    const loadMapData = async () => {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMapData({
        lastUpdated: new Date().toISOString(),
        races: {}
      } as any);
      setLoading(false);
    };
    loadMapData();
  }, [selectedLayer]);

  const mockStates = [
    { id: 'CA', name: 'California', dem: 65, rep: 35, tossup: false },
    { id: 'TX', name: 'Texas', dem: 42, rep: 58, tossup: false },
    { id: 'FL', name: 'Florida', dem: 48, rep: 52, tossup: true },
    { id: 'NY', name: 'New York', dem: 70, rep: 30, tossup: false },
    { id: 'PA', name: 'Pennsylvania', dem: 49, rep: 51, tossup: true },
    { id: 'OH', name: 'Ohio', dem: 46, rep: 54, tossup: true },
  ];

  const getStateColor = (state: any) => {
    if (state.tossup) return 'bg-purple-tossup-200 border-purple-tossup-400';
    if (state.dem > state.rep) return 'bg-blue-democrat-200 border-blue-democrat-400';
    return 'bg-red-republican-200 border-red-republican-400';
  };

  const getLeadingParty = (state: any) => {
    if (state.tossup) return 'Toss-up';
    return state.dem > state.rep ? 'Democrat' : 'Republican';
  };

  const getMargin = (state: any) => {
    return Math.abs(state.dem - state.rep);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '2rem' }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Interactive Election Map
          </h1>
          <p className="text-gray-600">
            Explore real-time polling data across all electoral geographies
          </p>
          {!loading && (
            <div className="mt-2 text-sm text-gray-500">
              Last updated: {new Date().toLocaleString()}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              {layers.map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => setSelectedLayer(layer.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    selectedLayer === layer.id
                      ? 'bg-blue-democrat-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="mr-2">{layer.icon}</span>
                  {layer.name}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Map Container */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="card-header">
                <h2 className="text-xl font-semibold text-gray-900">
                  {layers.find(l => l.id === selectedLayer)?.name} Elections
                </h2>
              </div>
              
              {loading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <div className="spinner w-8 h-8 border-4 border-blue-democrat-200 border-t-blue-democrat-600 rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading map data...</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Interactive Electoral Map */}
                  <div className="bg-white rounded-lg shadow-lg p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">
                        Electoral Map - {layers.find(l => l.id === selectedLayer)?.name}
                      </h3>
                      <div className="text-sm text-gray-600">
                        Click states for detailed info
                      </div>
                    </div>
                    <div className="h-96">
                      <USMap 
                        data={[
                          // Sample data - replace with actual polling data
                          { id: 'CA', name: 'California', dem: 55, rep: 45, tossup: false, electoral_votes: 54 },
                          { id: 'TX', name: 'Texas', dem: 45, rep: 55, tossup: false, electoral_votes: 40 },
                          { id: 'FL', name: 'Florida', dem: 48, rep: 49, tossup: true, electoral_votes: 30 },
                          { id: 'NY', name: 'New York', dem: 60, rep: 40, tossup: false, electoral_votes: 28 },
                          { id: 'PA', name: 'Pennsylvania', dem: 49, rep: 48, tossup: true, electoral_votes: 19 }
                          // Add more states as needed
                        ]}
                        onStateClick={(stateId) => setSelectedState(stateId)}
                        selectedState={selectedState || undefined}
                      />
                    </div>
                    <div className="mt-4 text-center">
                      <div className="text-sm text-blue-600 hover:text-blue-800">
                        <a href="/map-new" className="underline">
                          🚀 Try our new free mapping solutions with 3 different map types!
                        </a>
                      </div>
                    </div>
                  </div>
                  
                  {/* State List (temporary) */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {mockStates.map((state) => (
                      <button
                        key={state.id}
                        onClick={() => setSelectedState(state.id)}
                        className={`p-3 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${getStateColor(state)} ${
                          selectedState === state.id ? 'ring-2 ring-blue-democrat-500' : ''
                        }`}
                      >
                        <div className="font-semibold text-sm">{state.name}</div>
                        <div className="text-xs text-gray-600">
                          {getLeadingParty(state)} +{getMargin(state)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="space-y-6">
            
            {/* Legend */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900">Legend</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-democrat-400 rounded"></div>
                  <span className="text-sm">Democratic Leading</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-republican-400 rounded"></div>
                  <span className="text-sm">Republican Leading</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-purple-tossup-400 rounded"></div>
                  <span className="text-sm">Toss-up (±3%)</span>
                </div>
              </div>
            </div>

            {/* Selected State Details */}
            {selectedState && (
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {mockStates.find(s => s.id === selectedState)?.name}
                  </h3>
                </div>
                <div className="space-y-4">
                  {(() => {
                    const state = mockStates.find(s => s.id === selectedState);
                    if (!state) return null;
                    
                    return (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-democrat font-medium">Democrat</span>
                          <span className="font-bold">{state.dem}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-republican font-medium">Republican</span>
                          <span className="font-bold">{state.rep}%</span>
                        </div>
                        <div className="pt-3 border-t border-gray-200">
                          <div className="text-sm text-gray-600">
                            Status: <span className="font-medium">{getLeadingParty(state)}</span>
                          </div>
                          <div className="text-sm text-gray-600">
                            Margin: <span className="font-medium">±{getMargin(state)}%</span>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold text-gray-900">Quick Stats</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Races</span>
                  <span className="font-medium">435</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Toss-ups</span>
                  <span className="font-medium text-purple-tossup-600">23</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Last Update</span>
                  <span className="font-medium">9:00 AM EST</span>
                </div>
              </div>
            </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
