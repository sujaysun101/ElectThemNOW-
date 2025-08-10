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

const LeafletUSMap: React.FC<LeafletUSMapProps> = ({ 
  data,
  onStateClick, 
  selectedState 
}) => {
  // Temporary fallback while Leaflet packages are installing
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border-2 border-dashed border-gray-300">
      <div className="text-center p-8 max-w-md">
        <div className="text-8xl mb-6 animate-bounce">🗺️</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-3">
          OpenStreetMap Coming Soon!
        </h3>
        <p className="text-gray-600 mb-6">
          Interactive mapping with real geographic data from OpenStreetMap contributors worldwide.
        </p>
        
        {/* Feature preview */}
        <div className="bg-white rounded-lg p-4 shadow-md mb-4">
          <h4 className="font-semibold text-gray-700 mb-2">🚀 Features Include:</h4>
          <ul className="text-sm text-left text-gray-600 space-y-1">
            <li>• 🌍 Real satellite imagery</li>
            <li>• 🖱️ Interactive pan & zoom</li>
            <li>• 📍 State markers with polling data</li>
            <li>• 💬 Hover tooltips</li>
            <li>• 🎨 Color-coded by political leaning</li>
          </ul>
        </div>
        
        {/* Installation progress indicator */}
        <div className="bg-blue-100 rounded-full p-2 mb-4">
          <div className="bg-blue-500 rounded-full h-2 animate-pulse"></div>
        </div>
        
        <p className="text-sm text-gray-500 mb-4">
          Installing Leaflet packages...
        </p>
        
        {/* Sample data preview */}
        {data.length > 0 && (
          <div className="text-xs text-gray-400">
            Ready to display {data.length} states with polling data
          </div>
        )}
      </div>
      
      <div className="absolute bottom-4 right-4 bg-white bg-opacity-90 px-3 py-2 rounded-lg shadow text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-gray-700">Installing Leaflet...</span>
        </div>
      </div>
    </div>
  );
};

export default LeafletUSMap;
