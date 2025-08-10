import React from 'react';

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

const LeafletUSMapTemp: React.FC<LeafletUSMapProps> = ({ 
  data,
  onStateClick, 
  selectedState 
}) => {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border-2 border-dashed border-gray-300">
      <div className="text-center p-8 max-w-md">
        <div className="text-8xl mb-6 animate-bounce">🗺️</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-3">
          OpenStreetMap Installing...
        </h3>
        <p className="text-gray-600 mb-6">
          React-Leaflet packages are being installed for interactive mapping with real geographic data.
        </p>
        
        <div className="bg-white rounded-lg p-4 shadow-md mb-4">
          <h4 className="font-semibold text-gray-700 mb-2">🚀 Coming Soon:</h4>
          <ul className="text-sm text-left text-gray-600 space-y-1">
            <li>• 🌍 Interactive OpenStreetMap tiles</li>
            <li>• 🖱️ Pan, zoom, and explore</li>
            <li>• 📍 State markers with polling data</li>
            <li>• 💬 Click for detailed info</li>
            <li>• 🎨 Color-coded electoral data</li>
          </ul>
        </div>
        
        <div className="bg-yellow-100 rounded-full p-2 mb-4">
          <div className="bg-yellow-500 rounded-full h-2 animate-pulse w-3/4"></div>
        </div>
        
        <p className="text-sm text-gray-500 mb-4">
          Installing react-leaflet dependencies...
        </p>
        
        {data.length > 0 && (
          <div className="text-xs text-gray-400">
            Ready to display {data.length} states with polling data
          </div>
        )}
      </div>
      
      <div className="absolute bottom-4 right-4 bg-white bg-opacity-90 px-3 py-2 rounded-lg shadow text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
          <span className="text-gray-700">Installing packages...</span>
        </div>
      </div>
    </div>
  );
};

export default LeafletUSMapTemp;
