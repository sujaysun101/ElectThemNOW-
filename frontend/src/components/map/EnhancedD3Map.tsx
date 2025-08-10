import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import './EnhancedD3Map.css';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
}

interface EnhancedD3MapProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
}

const EnhancedD3Map: React.FC<EnhancedD3MapProps> = ({ 
  data,
  onStateClick, 
  selectedState 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<{ 
    visible: boolean; 
    x: number; 
    y: number; 
    content: StateData | null 
  }>({ visible: false, x: 0, y: 0, content: null });

  const getStateColor = (stateData: StateData | undefined) => {
    if (!stateData) return '#e5e7eb'; // gray for no data
    
    if (stateData.tossup) return '#8b5cf6'; // purple for tossup
    if (stateData.dem > stateData.rep) return '#3b82f6'; // blue for democrat
    return '#ef4444'; // red for republican
  };

  // State ID to abbreviation mapping
  const stateIdMap: Record<string, string> = {
    '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA', '08': 'CO', '09': 'CT', '10': 'DE',
    '11': 'DC', '12': 'FL', '13': 'GA', '15': 'HI', '16': 'ID', '17': 'IL', '18': 'IN', '19': 'IA',
    '20': 'KS', '21': 'KY', '22': 'LA', '23': 'ME', '24': 'MD', '25': 'MA', '26': 'MI', '27': 'MN',
    '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '33': 'NH', '34': 'NJ', '35': 'NM',
    '36': 'NY', '37': 'NC', '38': 'ND', '39': 'OH', '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI',
    '45': 'SC', '46': 'SD', '47': 'TN', '48': 'TX', '49': 'UT', '50': 'VT', '51': 'VA', '53': 'WA',
    '54': 'WV', '55': 'WI', '56': 'WY'
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 960;
    const height = 500;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    svg.attr("width", width).attr("height", height);

    // Create container group
    const g = svg.append("g");

    // US Albers projection (free, no API needed)
    const projection = d3.geoAlbersUsa()
      .scale(1000)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // Try to load US states data from free CDN source
    d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-110m.json")
      .then((us: any) => {
        // Convert TopoJSON to GeoJSON
        const states = feature(us, us.objects.states) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, GeoJSON.GeoJsonProperties>;
        
        // Create states
        g.selectAll(".state")
          .data(states.features)
          .enter()
          .append("path")
          .attr("class", "state")
          .attr("d", path)
          .attr("fill", (d: any) => {
            const stateId = stateIdMap[d.id] || d.properties?.name;
            const stateData = data.find(s => s.id === stateId || s.name === d.properties?.name);
            return getStateColor(stateData);
          })
          .attr("stroke", "#fff")
          .attr("stroke-width", 1)
          .style("cursor", "pointer")
          .on("mouseover", function(event, d: any) {
            const stateId = stateIdMap[d.id] || d.properties?.name;
            const stateData = data.find(s => s.id === stateId || s.name === d.properties?.name);
            
            d3.select(this).attr("stroke-width", 2).attr("opacity", 0.8);
            
            if (stateData) {
              setTooltip({
                visible: true,
                x: event.pageX,
                y: event.pageY,
                content: stateData
              });
            }
          })
          .on("mousemove", function(event) {
            setTooltip(prev => ({
              ...prev,
              x: event.pageX,
              y: event.pageY
            }));
          })
          .on("mouseout", function() {
            d3.select(this).attr("stroke-width", 1).attr("opacity", 1);
            setTooltip({ visible: false, x: 0, y: 0, content: null });
          })
          .on("click", function(event, d: any) {
            const stateId = stateIdMap[d.id] || d.properties?.name;
            const stateData = data.find(s => s.id === stateId || s.name === d.properties?.name);
            if (onStateClick && stateData) {
              onStateClick(stateData.id);
            }
          });

        // Add state labels for larger states
        const majorStates = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL', 'OH', 'GA', 'NC', 'MI'];
        
        g.selectAll(".state-label")
          .data(states.features.filter((d: any) => {
            const stateId = stateIdMap[d.id];
            return majorStates.includes(stateId);
          }))
          .enter()
          .append("text")
          .attr("class", "state-label")
          .attr("transform", (d: any) => `translate(${path.centroid(d)})`)
          .attr("text-anchor", "middle")
          .attr("dominant-baseline", "middle")
          .style("fill", "white")
          .style("font-size", "12px")
          .style("font-weight", "bold")
          .style("pointer-events", "none")
          .style("text-shadow", "1px 1px 1px rgba(0,0,0,0.5)")
          .text((d: any) => stateIdMap[d.id] || '');

      })
      .catch(error => {
        console.error("Error loading US map data:", error);
        
        // Fallback: Create a simple grid layout with state data
        const cols = 10;
        const rows = 5;
        const cellWidth = (width - margin.left - margin.right) / cols;
        const cellHeight = (height - margin.top - margin.bottom) / rows;
        
        const stateGrid = [
          // Row 1
          ['WA', 'OR', 'ID', 'MT', 'ND', 'MN', 'WI', 'MI', 'NY', 'VT'],
          // Row 2  
          ['CA', 'NV', 'UT', 'WY', 'SD', 'IA', 'IL', 'IN', 'OH', 'PA'],
          // Row 3
          ['AZ', 'CO', 'NE', 'KS', 'MO', 'AR', 'TN', 'KY', 'WV', 'VA'],
          // Row 4
          ['NM', 'TX', 'OK', 'LA', 'MS', 'AL', 'GA', 'SC', 'NC', 'MD'],
          // Row 5
          ['AK', 'HI', '', 'FL', '', '', '', '', 'DC', 'DE']
        ];

        stateGrid.forEach((row, rowIndex) => {
          row.forEach((stateId, colIndex) => {
            if (stateId) {
              const stateData = data.find(s => s.id === stateId);
              const x = margin.left + colIndex * cellWidth;
              const y = margin.top + rowIndex * cellHeight;
              
              // Create state rectangle
              g.append("rect")
                .attr("x", x)
                .attr("y", y)
                .attr("width", cellWidth - 2)
                .attr("height", cellHeight - 2)
                .attr("fill", getStateColor(stateData))
                .attr("stroke", "#fff")
                .attr("stroke-width", 1)
                .style("cursor", "pointer")
                .on("mouseover", function(event) {
                  d3.select(this).attr("opacity", 0.8);
                  if (stateData) {
                    setTooltip({
                      visible: true,
                      x: event.pageX,
                      y: event.pageY,
                      content: stateData
                    });
                  }
                })
                .on("mouseout", function() {
                  d3.select(this).attr("opacity", 1);
                  setTooltip({ visible: false, x: 0, y: 0, content: null });
                })
                .on("click", function() {
                  if (onStateClick && stateData) {
                    onStateClick(stateData.id);
                  }
                });

              // Add state label
              g.append("text")
                .attr("x", x + cellWidth / 2)
                .attr("y", y + cellHeight / 2)
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .style("fill", "white")
                .style("font-size", "11px")
                .style("font-weight", "bold")
                .style("pointer-events", "none")
                .text(stateId);
            }
          });
        });

        // Add fallback message
        g.append("text")
          .attr("x", width / 2)
          .attr("y", height - 10)
          .attr("text-anchor", "middle")
          .style("fill", "#666")
          .style("font-size", "12px")
          .text("📊 D3.js Map (Fallback Grid Layout)");
      });

  }, [data, onStateClick, selectedState]);

  return (
    <div className="relative w-full h-full">
      <svg ref={svgRef} className="w-full h-full"></svg>
      
      {/* Tooltip */}
      {tooltip.visible && tooltip.content && (
        <div
          className="enhanced-d3map-tooltip fixed bg-gray-900 text-white p-3 rounded-lg shadow-xl text-sm max-w-xs pointer-events-none z-50"
          data-left={tooltip.x + 12}
          data-top={tooltip.y + 12}
        >
          <div className="font-bold text-base mb-1">{tooltip.content.name}</div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-blue-400">Democrat:</span>
              <span className="font-semibold">{tooltip.content.dem}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-400">Republican:</span>
              <span className="font-semibold">{tooltip.content.rep}%</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className={`font-semibold ${
                tooltip.content.tossup 
                  ? 'text-purple-400' 
                  : tooltip.content.dem > tooltip.content.rep 
                    ? 'text-blue-400' 
                    : 'text-red-400'
              }`}>
                {tooltip.content.tossup 
                  ? 'Toss-up' 
                  : tooltip.content.dem > tooltip.content.rep 
                    ? 'Dem Leading' 
                    : 'Rep Leading'
                }
              </span>
            </div>
            {tooltip.content.electoral_votes && (
              <div className="flex justify-between pt-1 border-t border-gray-700">
                <span>Electoral Votes:</span>
                <span className="font-bold text-yellow-400">{tooltip.content.electoral_votes}</span>
              </div>
            )}
          </div>
        </div>
      )}
      
      <div className="absolute bottom-2 right-2 bg-white bg-opacity-90 px-2 py-1 rounded text-xs">
        📊 D3.js + Natural Earth Data
      </div>
    </div>
  );
};

export default EnhancedD3Map;
