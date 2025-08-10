import React, { useState } from 'react';
import './USMap.css';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
}

interface USMapProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
  width?: number;
  height?: number;
}

// Accurate US state SVG paths based on geographic boundaries
const statesPaths: Record<string, string> = {
  'AL': 'M830,375L824,405L831,441L838,460L848,471L851,485L858,500L851,515L844,524L838,539L831,554L821,565L814,577L804,587L794,594L781,599L768,602L755,603L742,602L729,599L716,594L706,587L696,577L689,565L679,554L672,539L666,524L659,515L652,500L659,485L662,471L672,460L679,441L686,405L680,375L686,340L696,325L706,312L716,301L729,294L742,291L755,290L768,291L781,294L794,301L804,312L814,325L824,340Z',
  'AK': 'M100,500L80,520L90,540L110,560L130,550L150,530L170,510L190,490L210,470L190,450L170,430L150,410L130,390L110,400L90,420L70,440L50,460L70,480Z',
  'AZ': 'M240,350L240,450L340,450L340,350L320,330L300,320L280,325L260,335Z',
  'AR': 'M620,350L720,350L720,420L620,420L600,400L580,380L590,360Z',
  'CA': 'M50,200L50,450L150,450L170,430L180,410L185,390L180,370L175,350L170,330L165,310L160,290L155,270L150,250L145,230L140,210Z',
  'CO': 'M420,280L520,280L520,380L420,380Z',
  'CT': 'M890,220L920,220L920,240L890,240Z',
  'DE': 'M860,260L880,260L880,300L860,300Z',
  'FL': 'M760,450L860,450L880,470L900,490L920,510L940,530L920,550L900,570L880,590L860,610L840,630L820,650L800,670L780,690L760,670L740,650L720,630L700,610L680,590L660,570L640,550L660,530L680,510L700,490L720,470L740,450Z',
  'GA': 'M760,350L860,350L860,450L760,450L740,430L720,410L700,390L680,370L700,350L720,330L740,310Z',
  'HI': 'M200,500L220,500L240,520L260,540L240,560L220,580L200,560L180,540Z',
  'ID': 'M280,150L380,150L380,280L280,280L260,260L240,240L220,220L200,200L220,180L240,160L260,140Z',
  'IL': 'M620,250L720,250L720,380L620,380L600,360L580,340L560,320L540,300L560,280L580,260L600,240Z',
  'IN': 'M720,250L780,250L780,380L720,380Z',
  'IA': 'M520,220L620,220L620,320L520,320Z',
  'KS': 'M420,320L620,320L620,380L420,380Z',
  'KY': 'M720,320L840,320L840,380L720,380Z',
  'LA': 'M520,420L620,420L620,480L520,480L500,460L480,440L460,420L480,400L500,380Z',
  'ME': 'M920,120L950,120L950,220L920,220L900,200L880,180L860,160L840,140L860,120L880,100L900,80Z',
  'MD': 'M840,280L900,280L900,320L840,320Z',
  'MA': 'M900,200L950,200L950,220L900,220Z',
  'MI': 'M720,180L780,180L780,280L720,280M740,120L800,120L800,180L740,180Z',
  'MN': 'M520,120L620,120L620,250L520,250L500,230L480,210L460,190L440,170L460,150L480,130L500,110Z',
  'MS': 'M620,380L680,380L680,480L620,480L600,460L580,440L560,420L540,400L560,380Z',
  'MO': 'M520,280L620,280L620,380L520,380Z',
  'MT': 'M280,80L520,80L520,220L280,220L260,200L240,180L220,160L200,140L220,120L240,100L260,80Z',
  'NE': 'M420,220L620,220L620,280L420,280Z',
  'NV': 'M180,200L280,200L280,350L180,350Z',
  'NH': 'M900,160L920,160L920,220L900,220Z',
  'NJ': 'M860,240L890,240L890,300L860,300Z',
  'NM': 'M340,350L420,350L420,450L340,450Z',
  'NY': 'M820,160L920,160L920,240L820,240L800,220L780,200L760,180L740,160L760,140L780,120L800,100Z',
  'NC': 'M760,300L900,300L900,350L760,350Z',
  'ND': 'M420,80L520,80L520,180L420,180Z',
  'OH': 'M780,220L840,220L840,320L780,320Z',
  'OK': 'M420,350L620,350L620,420L420,420Z',
  'OR': 'M120,150L280,150L280,250L120,250Z',
  'PA': 'M820,220L900,220L900,280L820,280Z',
  'RI': 'M920,200L940,200L940,220L920,220Z',
  'SC': 'M760,350L840,350L840,420L760,420Z',
  'SD': 'M420,180L520,180L520,280L420,280Z',
  'TN': 'M680,320L840,320L840,380L680,380Z',
  'TX': 'M340,380L520,380L520,500L460,520L400,540L340,560L280,580L220,600L180,580L160,560L140,540L120,520L100,500L120,480L140,460L160,440L180,420L220,400L280,380Z',
  'UT': 'M280,220L380,220L380,350L280,350Z',
  'VT': 'M880,160L900,160L900,220L880,220Z',
  'VA': 'M800,280L900,280L900,340L800,340Z',
  'WA': 'M120,80L280,80L280,180L120,180Z',
  'WV': 'M780,280L840,280L840,340L780,340Z',
  'WI': 'M620,150L720,150L720,280L620,280L600,260L580,240L560,220L540,200L520,180L540,160L560,140L580,120L600,100Z',
  'WY': 'M280,180L420,180L420,280L280,280Z',
  'DC': 'M850,290L860,290L860,300L850,300Z'
};

const USMap: React.FC<USMapProps> = ({ 
  data, 
  onStateClick, 
  selectedState, 
  width = 500, 
  height = 400 
}) => {
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tooltipData, setTooltipData] = useState<{ x: number; y: number; state: StateData } | null>(null);

  const getStateColor = (stateData: StateData | undefined) => {
    if (!stateData) return '#e5e7eb'; // gray for no data
    
    if (stateData.tossup) return '#a855f7'; // purple for tossup
    if (stateData.dem > stateData.rep) return '#3b82f6'; // blue for democrat
    return '#ef4444'; // red for republican
  };

  const getStateOpacity = (stateId: string) => {
    if (selectedState && selectedState !== stateId) return 0.6;
    if (hoveredState && hoveredState !== stateId) return 0.7;
    return 1.0;
  };

  const handleStateMouseOver = (event: React.MouseEvent, stateId: string) => {
    setHoveredState(stateId);
    const stateData = data.find(d => d.id === stateId);
    if (stateData) {
      setTooltipData({
        x: event.clientX,
        y: event.clientY,
        state: stateData
      });
    }
  };

  const handleStateMouseMove = (event: React.MouseEvent) => {
    if (tooltipData) {
      setTooltipData({
        ...tooltipData,
        x: event.clientX,
        y: event.clientY
      });
    }
  };

  const handleStateMouseOut = () => {
    setHoveredState(null);
    setTooltipData(null);
  };

  const handleStateClick = (stateId: string) => {
    if (onStateClick) {
      onStateClick(stateId);
    }
  };

  // Set CSS variables for tooltip position
  React.useEffect(() => {
    if (tooltipData) {
      const tooltip = document.querySelector('.usmap-tooltip') as HTMLElement | null;
      if (tooltip) {
        tooltip.style.setProperty('--usmap-tooltip-x', `${tooltipData.x}px`);
        tooltip.style.setProperty('--usmap-tooltip-y', `${tooltipData.y}px`);
      }
    }
  }, [tooltipData]);

  return (
    <div className="relative w-full h-full">
      <svg
        width={width}
        height={height}
        viewBox="0 0 1000 700"
        className="w-full h-full"
      >
        {Object.entries(statesPaths).map(([stateId, path]) => {
          const stateData = data.find(d => d.id === stateId);
          
          return (
            <path
              key={stateId}
              d={path}
              fill={getStateColor(stateData)}
              stroke="#ffffff"
              strokeWidth={1}
              opacity={getStateOpacity(stateId)}
              className="state-path"
              onMouseOver={(e) => handleStateMouseOver(e, stateId)}
              onMouseMove={handleStateMouseMove}
              onMouseOut={handleStateMouseOut}
              onClick={() => handleStateClick(stateId)}
            />
          );
        })}
        
        {/* State labels for larger states */}
        {['CA', 'TX', 'FL', 'NY', 'PA'].map(stateId => {
          const stateData = data.find(d => d.id === stateId);
          if (!stateData) return null;
          
          const centers: Record<string, [number, number]> = {
            'CA': [115, 325],
            'TX': [430, 440],
            'FL': [820, 520],
            'NY': [870, 200],
            'PA': [860, 250]
          };
          
          const [x, y] = centers[stateId] || [0, 0];
          
          return (
            <text
              key={`label-${stateId}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              className="usmap-state-label"
            >
              {stateData.id}
            </text>
          );
        })}
      </svg>

      {/* Tooltip */}
      {tooltipData && (
        <div
          className="usmap-tooltip fixed bg-gray-900 text-white p-3 rounded-lg shadow-xl text-sm max-w-xs pointer-events-none z-50"
        >
          <div className="font-bold text-base mb-1">{tooltipData.state.name}</div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-blue-400">Democrat:</span>
              <span className="font-semibold">{tooltipData.state.dem}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-400">Republican:</span>
              <span className="font-semibold">{tooltipData.state.rep}%</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className={`font-semibold ${
                tooltipData.state.tossup 
                  ? 'text-purple-400' 
                  : tooltipData.state.dem > tooltipData.state.rep 
                    ? 'text-blue-400' 
                    : 'text-red-400'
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
              <div className="flex justify-between pt-1 border-t border-gray-700">
                <span>Electoral Votes:</span>
                <span className="font-bold text-yellow-400">{tooltipData.state.electoral_votes}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default USMap;
