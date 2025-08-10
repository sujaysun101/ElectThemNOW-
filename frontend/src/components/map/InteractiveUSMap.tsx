import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './USMap.css';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
  population?: number;
  polls?: Array<{
    pollster: string;
    date: string;
    dem: number;
    rep: number;
  }>;
}

interface InteractiveUSMapProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
  width?: number;
  height?: number;
  showLabels?: boolean;
  showLegend?: boolean;
  animateOnLoad?: boolean;
}

// More accurate US states SVG paths (simplified but better proportioned)
const statesPaths: Record<string, string> = {
  'CA': 'M158,208L158,338L112,338L112,208Z',
  'TX': 'M270,290L370,290L370,340L320,370L270,340Z',
  'FL': 'M380,320L450,320L470,350L450,370L380,350Z',
  'NY': 'M400,150L450,150L450,200L400,200Z',
  'PA': 'M380,180L430,180L430,220L380,220Z',
  'IL': 'M310,200L340,200L340,250L310,250Z',
  'OH': 'M350,190L390,190L390,230L350,230Z',
  'GA': 'M360,260L400,260L400,310L360,310Z',
  'NC': 'M380,240L450,240L450,270L380,270Z',
  'MI': 'M330,160L370,160L370,200L330,200Z',
  'NJ': 'M420,190L440,190L440,220L420,220Z',
  'VA': 'M390,220L440,220L440,250L390,250Z',
  'WA': 'M120,80L170,80L170,120L120,120Z',
  'AZ': 'M180,280L230,280L230,330L180,330Z',
  'MA': 'M430,170L470,170L470,185L430,185Z',
  'TN': 'M340,240L400,240L400,270L340,270Z',
  'IN': 'M330,200L360,200L360,240L330,240Z',
  'MO': 'M280,220L320,220L320,260L280,260Z',
  'MD': 'M410,200L450,200L450,220L410,220Z',
  'WI': 'M310,150L340,150L340,190L310,190Z',
  'CO': 'M240,220L290,220L290,270L240,270Z',
  'MN': 'M280,130L320,130L320,180L280,180Z',
  'SC': 'M380,270L420,270L420,300L380,300Z',
  'AL': 'M340,270L380,270L380,320L340,320Z',
  'LA': 'M290,310L340,310L340,350L290,350Z',
  'KY': 'M340,220L390,220L390,250L340,250Z',
  'OR': 'M120,120L170,120L170,160L120,160Z',
  'OK': 'M260,260L320,260L320,300L260,300Z',
  'CT': 'M440,175L460,175L460,190L440,190Z',
  'IA': 'M280,180L320,180L320,220L280,220Z',
  'MS': 'M320,280L350,280L350,330L320,330Z',
  'AR': 'M290,260L330,260L330,300L290,300Z',
  'KS': 'M240,240L290,240L290,280L240,280Z',
  'UT': 'M200,220L240,220L240,280L200,280Z',
  'NV': 'M160,200L200,200L200,280L160,280Z',
  'NM': 'M200,280L240,280L240,330L200,330Z',
  'WV': 'M380,200L410,200L410,240L380,240Z',
  'NE': 'M240,180L290,180L290,220L240,220Z',
  'ID': 'M180,120L220,120L220,200L180,200Z',
  'HI': 'M50,350L100,350L100,380L50,380Z',
  'NH': 'M450,150L470,150L470,180L450,180Z',
  'ME': 'M460,120L480,120L480,170L460,170Z',
  'RI': 'M450,180L465,180L465,195L450,195Z',
  'MT': 'M200,100L280,100L280,160L200,160Z',
  'DE': 'M430,200L445,200L445,225L430,225Z',
  'SD': 'M240,140L290,140L290,180L240,180Z',
  'ND': 'M240,100L290,100L290,140L240,140Z',
  'AK': 'M50,300L120,300L120,350L50,350Z',
  'DC': 'M425,210L435,210L435,220L425,220Z',
  'VT': 'M440,140L455,140L455,170L440,170Z',
  'WY': 'M200,160L250,160L250,220L200,220Z'
};

const InteractiveUSMap: React.FC<InteractiveUSMapProps> = ({ 
  data, 
  onStateClick, 
  selectedState, 
  width = 600, 
  height = 400,
  showLabels = true,
  showLegend = true,
  animateOnLoad = true
}) => {
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tooltipData, setTooltipData] = useState<{ x: number; y: number; state: StateData } | null>(null);

  const getStateColor = useCallback((stateData: StateData | undefined) => {
    if (!stateData) return '#e5e7eb'; // gray for no data
    
    if (stateData.tossup) return '#a855f7'; // purple for tossup
    if (stateData.dem > stateData.rep) {
      const intensity = Math.min((stateData.dem - 50) / 25, 1); // Scale intensity
      return `hsl(220, 85%, ${75 - intensity * 25}%)`; // Varying shades of blue
    }
    const intensity = Math.min((stateData.rep - 50) / 25, 1); // Scale intensity
    return `hsl(0, 85%, ${75 - intensity * 25}%)`; // Varying shades of red
  }, []);

  const getStateOpacity = useCallback((stateId: string) => {
    if (selectedState && selectedState !== stateId) return 0.4;
    if (hoveredState && hoveredState !== stateId) return 0.6;
    return 1.0;
  }, [selectedState, hoveredState]);

  const handleStateMouseOver = useCallback((event: React.MouseEvent, stateId: string) => {
    setHoveredState(stateId);
    const stateData = data.find(d => d.id === stateId);
    if (stateData) {
      const rect = (event.currentTarget as SVGElement).getBoundingClientRect();
      setTooltipData({
        x: event.clientX,
        y: event.clientY,
        state: stateData
      });
    }
  }, [data]);

  const handleStateMouseMove = useCallback((event: React.MouseEvent) => {
    if (tooltipData) {
      setTooltipData({
        ...tooltipData,
        x: event.clientX,
        y: event.clientY
      });
    }
  }, [tooltipData]);

  const handleStateMouseOut = useCallback(() => {
    setHoveredState(null);
    setTooltipData(null);
  }, []);

  const handleStateClick = useCallback((stateId: string) => {
    if (onStateClick) {
      onStateClick(stateId);
    }
  }, [onStateClick]);

  // Calculate electoral vote totals
  const electoralTotals = useMemo(() => {
    let demTotal = 0;
    let repTotal = 0;
    let tossupTotal = 0;

    data.forEach(state => {
      const votes = state.electoral_votes || 0;
      if (state.tossup) {
        tossupTotal += votes;
      } else if (state.dem > state.rep) {
        demTotal += votes;
      } else {
        repTotal += votes;
      }
    });

    return { demTotal, repTotal, tossupTotal };
  }, [data]);

  const statecenters: Record<string, [number, number]> = {
    'CA': [135, 273], 'TX': [320, 315], 'FL': [415, 335], 'NY': [425, 175],
    'PA': [405, 200], 'IL': [325, 225], 'OH': [370, 210], 'GA': [380, 285],
    'NC': [415, 255], 'MI': [350, 180], 'NJ': [430, 205], 'VA': [415, 235],
    'WA': [145, 100], 'AZ': [205, 305], 'MA': [450, 177], 'TN': [370, 255],
    'IN': [345, 220], 'MO': [300, 240], 'MD': [430, 210], 'WI': [325, 170],
    'CO': [265, 245], 'MN': [300, 155], 'SC': [400, 285], 'AL': [360, 295],
    'LA': [315, 330], 'KY': [365, 235], 'OR': [145, 140], 'OK': [290, 280],
    'CT': [450, 182], 'IA': [300, 200], 'MS': [335, 305], 'AR': [310, 280],
    'KS': [265, 260], 'UT': [220, 250], 'NV': [180, 240], 'NM': [220, 305],
    'WV': [395, 220], 'NE': [265, 200], 'ID': [200, 160], 'HI': [75, 365],
    'NH': [460, 165], 'ME': [470, 145], 'RI': [458, 188], 'MT': [240, 130],
    'DE': [438, 213], 'SD': [265, 160], 'ND': [265, 120], 'AK': [85, 325],
    'DC': [430, 215], 'VT': [448, 155], 'WY': [225, 190]
  };

  return (
    <div className="relative w-full h-full bg-gray-50 rounded-lg overflow-hidden">
      {/* Electoral Vote Summary */}
      {showLegend && (
        <motion.div 
          className="absolute top-4 left-4 bg-white p-4 rounded-lg shadow-lg z-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="font-bold text-lg mb-2">Electoral Votes</h3>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-600 rounded"></div>
              <span>Democrat: {electoralTotals.demTotal}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-600 rounded"></div>
              <span>Republican: {electoralTotals.repTotal}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-600 rounded"></div>
              <span>Toss-up: {electoralTotals.tossupTotal}</span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t text-xs text-gray-600">
            270 needed to win
          </div>
        </motion.div>
      )}

      <svg
        width={width}
        height={height}
        viewBox="0 0 500 400"
        className="w-full h-full"
      >
        {Object.entries(statesPaths).map(([stateId, path], index) => {
          const stateData = data.find(d => d.id === stateId);
          
          return (
            <motion.path
              key={stateId}
              d={path}
              fill={getStateColor(stateData)}
              stroke="#ffffff"
              strokeWidth={selectedState === stateId ? 3 : 1}
              opacity={getStateOpacity(stateId)}
              className="state-path"
              onMouseOver={(e) => handleStateMouseOver(e, stateId)}
              onMouseMove={handleStateMouseMove}
              onMouseOut={handleStateMouseOut}
              onClick={() => handleStateClick(stateId)}
              initial={animateOnLoad ? { opacity: 0, scale: 0.8 } : false}
              animate={{ opacity: getStateOpacity(stateId), scale: 1 }}
              transition={{ delay: animateOnLoad ? index * 0.02 : 0, duration: 0.3 }}
              whileHover={{ scale: 1.05, strokeWidth: 2 }}
            />
          );
        })}
        
        {/* State labels */}
        {showLabels && Object.keys(statesPaths).map(stateId => {
          const stateData = data.find(d => d.id === stateId);
          if (!stateData || !statecenters[stateId]) return null;
          
          const [x, y] = statecenters[stateId];
          
          return (
            <motion.text
              key={`label-${stateId}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              fontSize="10"
              fontWeight="bold"
              className="state-label"
              initial={animateOnLoad ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ delay: animateOnLoad ? 1 : 0 }}
            >
              {stateId}
            </motion.text>
          );
        })}
      </svg>
      
      {/* Enhanced Tooltip */}
      <AnimatePresence>
        {tooltipData && (
          <motion.div
            className="map-tooltip-dynamic bg-gray-900 text-white p-4 rounded-lg shadow-xl text-sm max-w-sm"
            style={{
              left: tooltipData.x + 10,
              top: tooltipData.y - 10,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="font-bold text-lg mb-2">{tooltipData.state.name}</div>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-blue-400 font-semibold">Democrat</div>
                  <div className="text-xl font-bold">{tooltipData.state.dem}%</div>
                </div>
                <div className="text-center">
                  <div className="text-red-400 font-semibold">Republican</div>
                  <div className="text-xl font-bold">{tooltipData.state.rep}%</div>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                <span>Status:</span>
                <span className={`font-semibold px-2 py-1 rounded text-xs ${
                  tooltipData.state.tossup 
                    ? 'bg-purple-600 text-white' 
                    : tooltipData.state.dem > tooltipData.state.rep 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-red-600 text-white'
                }`}>
                  {tooltipData.state.tossup 
                    ? 'Toss-up' 
                    : tooltipData.state.dem > tooltipData.state.rep 
                      ? 'Dem Leading' 
                      : 'Rep Leading'
                  }
                </span>
              </div>
              
              {tooltipData.state.electoral_votes && (
                <div className="flex justify-between items-center">
                  <span>Electoral Votes:</span>
                  <span className="font-bold text-yellow-400 text-lg">
                    {tooltipData.state.electoral_votes}
                  </span>
                </div>
              )}
              
              {tooltipData.state.population && (
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>Population:</span>
                  <span>{(tooltipData.state.population / 1000000).toFixed(1)}M</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InteractiveUSMap;
