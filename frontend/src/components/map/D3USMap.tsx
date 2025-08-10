import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import './D3USMap.css';

interface StateData {
  id: string;
  name: string;
  dem: number;
  rep: number;
  tossup: boolean;
  electoral_votes?: number;
}

interface D3USMapProps {
  data: StateData[];
  onStateClick?: (stateId: string) => void;
  selectedState?: string;
  width?: number;
  height?: number;
}

// US States TopoJSON data (simplified)
const usStatesData = {
  "type": "Topology",
  "objects": {
    "states": {
      "type": "GeometryCollection",
      "geometries": [
        {"type": "Polygon", "id": "01", "properties": {"name": "Alabama"}, "arcs": [[0, 1, 2, 3]]},
        {"type": "Polygon", "id": "02", "properties": {"name": "Alaska"}, "arcs": [[4]]},
        {"type": "Polygon", "id": "04", "properties": {"name": "Arizona"}, "arcs": [[5, 6, 7, 8]]},
        {"type": "Polygon", "id": "05", "properties": {"name": "Arkansas"}, "arcs": [[9, 10, 11, 12]]},
        {"type": "Polygon", "id": "06", "properties": {"name": "California"}, "arcs": [[13, 14, 15]]},
        {"type": "Polygon", "id": "08", "properties": {"name": "Colorado"}, "arcs": [[16, 17, 18, 19]]},
        {"type": "Polygon", "id": "09", "properties": {"name": "Connecticut"}, "arcs": [[20, 21]]},
        {"type": "Polygon", "id": "10", "properties": {"name": "Delaware"}, "arcs": [[22, 23]]},
        {"type": "Polygon", "id": "11", "properties": {"name": "District of Columbia"}, "arcs": [[24]]},
        {"type": "Polygon", "id": "12", "properties": {"name": "Florida"}, "arcs": [[25, 26]]},
        {"type": "Polygon", "id": "13", "properties": {"name": "Georgia"}, "arcs": [[27, 28, 29, 30]]},
        {"type": "Polygon", "id": "15", "properties": {"name": "Hawaii"}, "arcs": [[31]]},
        {"type": "Polygon", "id": "16", "properties": {"name": "Idaho"}, "arcs": [[32, 33, 34, 35]]},
        {"type": "Polygon", "id": "17", "properties": {"name": "Illinois"}, "arcs": [[36, 37, 38, 39]]},
        {"type": "Polygon", "id": "18", "properties": {"name": "Indiana"}, "arcs": [[40, 41, 42, 43]]},
        {"type": "Polygon", "id": "19", "properties": {"name": "Iowa"}, "arcs": [[44, 45, 46, 47]]},
        {"type": "Polygon", "id": "20", "properties": {"name": "Kansas"}, "arcs": [[48, 49, 50, 51]]},
        {"type": "Polygon", "id": "21", "properties": {"name": "Kentucky"}, "arcs": [[52, 53, 54, 55]]},
        {"type": "Polygon", "id": "22", "properties": {"name": "Louisiana"}, "arcs": [[56, 57, 58]]},
        {"type": "Polygon", "id": "23", "properties": {"name": "Maine"}, "arcs": [[59, 60]]},
        {"type": "Polygon", "id": "24", "properties": {"name": "Maryland"}, "arcs": [[61, 62, 63, 64]]},
        {"type": "Polygon", "id": "25", "properties": {"name": "Massachusetts"}, "arcs": [[65, 66, 67]]},
        {"type": "Polygon", "id": "26", "properties": {"name": "Michigan"}, "arcs": [[68, 69, 70]]},
        {"type": "Polygon", "id": "27", "properties": {"name": "Minnesota"}, "arcs": [[71, 72, 73, 74]]},
        {"type": "Polygon", "id": "28", "properties": {"name": "Mississippi"}, "arcs": [[75, 76, 77, 78]]},
        {"type": "Polygon", "id": "29", "properties": {"name": "Missouri"}, "arcs": [[79, 80, 81, 82]]},
        {"type": "Polygon", "id": "30", "properties": {"name": "Montana"}, "arcs": [[83, 84, 85, 86]]},
        {"type": "Polygon", "id": "31", "properties": {"name": "Nebraska"}, "arcs": [[87, 88, 89, 90]]},
        {"type": "Polygon", "id": "32", "properties": {"name": "Nevada"}, "arcs": [[91, 92, 93]]},
        {"type": "Polygon", "id": "33", "properties": {"name": "New Hampshire"}, "arcs": [[94, 95]]},
        {"type": "Polygon", "id": "34", "properties": {"name": "New Jersey"}, "arcs": [[96, 97, 98]]},
        {"type": "Polygon", "id": "35", "properties": {"name": "New Mexico"}, "arcs": [[99, 100, 101, 102]]},
        {"type": "Polygon", "id": "36", "properties": {"name": "New York"}, "arcs": [[103, 104, 105, 106]]},
        {"type": "Polygon", "id": "37", "properties": {"name": "North Carolina"}, "arcs": [[107, 108, 109, 110]]},
        {"type": "Polygon", "id": "38", "properties": {"name": "North Dakota"}, "arcs": [[111, 112, 113]]},
        {"type": "Polygon", "id": "39", "properties": {"name": "Ohio"}, "arcs": [[114, 115, 116, 117]]},
        {"type": "Polygon", "id": "40", "properties": {"name": "Oklahoma"}, "arcs": [[118, 119, 120, 121]]},
        {"type": "Polygon", "id": "41", "properties": {"name": "Oregon"}, "arcs": [[122, 123, 124]]},
        {"type": "Polygon", "id": "42", "properties": {"name": "Pennsylvania"}, "arcs": [[125, 126, 127, 128]]},
        {"type": "Polygon", "id": "44", "properties": {"name": "Rhode Island"}, "arcs": [[129]]},
        {"type": "Polygon", "id": "45", "properties": {"name": "South Carolina"}, "arcs": [[130, 131]]},
        {"type": "Polygon", "id": "46", "properties": {"name": "South Dakota"}, "arcs": [[132, 133, 134, 135]]},
        {"type": "Polygon", "id": "47", "properties": {"name": "Tennessee"}, "arcs": [[136, 137, 138, 139]]},
        {"type": "Polygon", "id": "48", "properties": {"name": "Texas"}, "arcs": [[140, 141, 142, 143]]},
        {"type": "Polygon", "id": "49", "properties": {"name": "Utah"}, "arcs": [[144, 145, 146, 147]]},
        {"type": "Polygon", "id": "50", "properties": {"name": "Vermont"}, "arcs": [[148, 149]]},
        {"type": "Polygon", "id": "51", "properties": {"name": "Virginia"}, "arcs": [[150, 151, 152, 153]]},
        {"type": "Polygon", "id": "53", "properties": {"name": "Washington"}, "arcs": [[154, 155]]},
        {"type": "Polygon", "id": "54", "properties": {"name": "West Virginia"}, "arcs": [[156, 157, 158, 159]]},
        {"type": "Polygon", "id": "55", "properties": {"name": "Wisconsin"}, "arcs": [[160, 161, 162, 163]]},
        {"type": "Polygon", "id": "56", "properties": {"name": "Wyoming"}, "arcs": [[164, 165, 166, 167]]}
      ]
    }
  },
  "arcs": [] // Simplified - in real implementation, this would contain the coordinate arrays
};

// State ID mapping
const stateIdMap: Record<string, string> = {
  '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA', '08': 'CO', '09': 'CT', '10': 'DE',
  '11': 'DC', '12': 'FL', '13': 'GA', '15': 'HI', '16': 'ID', '17': 'IL', '18': 'IN', '19': 'IA',
  '20': 'KS', '21': 'KY', '22': 'LA', '23': 'ME', '24': 'MD', '25': 'MA', '26': 'MI', '27': 'MN',
  '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '33': 'NH', '34': 'NJ', '35': 'NM',
  '36': 'NY', '37': 'NC', '38': 'ND', '39': 'OH', '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI',
  '45': 'SC', '46': 'SD', '47': 'TN', '48': 'TX', '49': 'UT', '50': 'VT', '51': 'VA', '53': 'WA',
  '54': 'WV', '55': 'WI', '56': 'WY'
};

const D3USMap: React.FC<D3USMapProps> = ({ 
  data, 
  onStateClick, 
  selectedState, 
  width = 960, 
  height = 500 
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

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    // Create map container
    const g = svg.append("g");

    // Since we don't have real TopoJSON data, let's create a simpler SVG-based approach
    // that will actually render visible states
    
    // Create a simple representation of US states using rectangles positioned geographically
    const stateRects = [
      // Row 1 (Northern states)
      { id: 'WA', x: 50, y: 50, width: 80, height: 60, name: 'Washington' },
      { id: 'OR', x: 50, y: 120, width: 80, height: 50, name: 'Oregon' },
      { id: 'CA', x: 50, y: 180, width: 80, height: 120, name: 'California' },
      { id: 'NV', x: 140, y: 180, width: 60, height: 80, name: 'Nevada' },
      { id: 'ID', x: 140, y: 80, width: 60, height: 90, name: 'Idaho' },
      { id: 'MT', x: 210, y: 50, width: 100, height: 70, name: 'Montana' },
      { id: 'WY', x: 210, y: 130, width: 70, height: 60, name: 'Wyoming' },
      { id: 'UT', x: 210, y: 200, width: 60, height: 70, name: 'Utah' },
      { id: 'CO', x: 290, y: 200, width: 70, height: 70, name: 'Colorado' },
      { id: 'NM', x: 290, y: 280, width: 70, height: 70, name: 'New Mexico' },
      { id: 'AZ', x: 210, y: 280, width: 70, height: 70, name: 'Arizona' },
      { id: 'ND', x: 320, y: 50, width: 70, height: 50, name: 'North Dakota' },
      { id: 'SD', x: 320, y: 110, width: 70, height: 50, name: 'South Dakota' },
      { id: 'NE', x: 320, y: 170, width: 70, height: 50, name: 'Nebraska' },
      { id: 'KS', x: 370, y: 230, width: 70, height: 50, name: 'Kansas' },
      { id: 'OK', x: 370, y: 290, width: 80, height: 50, name: 'Oklahoma' },
      { id: 'TX', x: 370, y: 350, width: 120, height: 100, name: 'Texas' },
      { id: 'MN', x: 400, y: 50, width: 70, height: 80, name: 'Minnesota' },
      { id: 'IA', x: 400, y: 140, width: 70, height: 50, name: 'Iowa' },
      { id: 'MO', x: 400, y: 200, width: 70, height: 60, name: 'Missouri' },
      { id: 'AR', x: 460, y: 270, width: 60, height: 50, name: 'Arkansas' },
      { id: 'LA', x: 460, y: 330, width: 70, height: 60, name: 'Louisiana' },
      { id: 'WI', x: 480, y: 70, width: 50, height: 70, name: 'Wisconsin' },
      { id: 'IL', x: 480, y: 150, width: 50, height: 80, name: 'Illinois' },
      { id: 'MS', x: 530, y: 300, width: 50, height: 70, name: 'Mississippi' },
      { id: 'AL', x: 590, y: 300, width: 50, height: 70, name: 'Alabama' },
      { id: 'TN', x: 530, y: 250, width: 80, height: 40, name: 'Tennessee' },
      { id: 'KY', x: 540, y: 200, width: 80, height: 40, name: 'Kentucky' },
      { id: 'IN', x: 540, y: 150, width: 50, height: 60, name: 'Indiana' },
      { id: 'MI', x: 540, y: 80, width: 60, height: 60, name: 'Michigan' },
      { id: 'OH', x: 600, y: 140, width: 60, height: 60, name: 'Ohio' },
      { id: 'WV', x: 650, y: 180, width: 50, height: 50, name: 'West Virginia' },
      { id: 'VA', x: 710, y: 180, width: 70, height: 50, name: 'Virginia' },
      { id: 'NC', x: 710, y: 240, width: 80, height: 40, name: 'North Carolina' },
      { id: 'SC', x: 710, y: 290, width: 50, height: 50, name: 'South Carolina' },
      { id: 'GA', x: 650, y: 290, width: 50, height: 70, name: 'Georgia' },
      { id: 'FL', x: 710, y: 350, width: 80, height: 70, name: 'Florida' },
      { id: 'PA', x: 710, y: 120, width: 70, height: 50, name: 'Pennsylvania' },
      { id: 'NY', x: 780, y: 80, width: 70, height: 70, name: 'New York' },
      { id: 'VT', x: 860, y: 80, width: 30, height: 40, name: 'Vermont' },
      { id: 'NH', x: 860, y: 130, width: 30, height: 40, name: 'New Hampshire' },
      { id: 'ME', x: 900, y: 50, width: 40, height: 80, name: 'Maine' },
      { id: 'MA', x: 860, y: 180, width: 50, height: 30, name: 'Massachusetts' },
      { id: 'RI', x: 920, y: 180, width: 20, height: 20, name: 'Rhode Island' },
      { id: 'CT', x: 860, y: 220, width: 40, height: 30, name: 'Connecticut' },
      { id: 'NJ', x: 790, y: 160, width: 30, height: 50, name: 'New Jersey' },
      { id: 'DE', x: 790, y: 220, width: 20, height: 30, name: 'Delaware' },
      { id: 'MD', x: 750, y: 200, width: 50, height: 30, name: 'Maryland' },
      { id: 'DC', x: 780, y: 210, width: 10, height: 10, name: 'Washington D.C.' },
      // Alaska and Hawaii (separate)
      { id: 'AK', x: 100, y: 380, width: 80, height: 60, name: 'Alaska' },
      { id: 'HI', x: 200, y: 400, width: 60, height: 40, name: 'Hawaii' }
    ];

    // Create state rectangles
    const states = g.selectAll(".state")
      .data(stateRects)
      .enter()
      .append("rect")
      .attr("class", "state")
      .attr("x", d => d.x)
      .attr("y", d => d.y)
      .attr("width", d => d.width)
      .attr("height", d => d.height)
      .attr("fill", d => {
        const stateData = data.find(s => s.id === d.id);
        return getStateColor(stateData);
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        const stateData = data.find(s => s.id === d.id);
        if (stateData) {
          setTooltip({
            visible: true,
            x: event.pageX,
            y: event.pageY,
            content: stateData
          });
        }
        d3.select(this).attr("stroke-width", 2);
      })
      .on("mousemove", function(event) {
        setTooltip(prev => ({
          ...prev,
          x: event.pageX,
          y: event.pageY
        }));
      })
      .on("mouseout", function() {
        setTooltip({ visible: false, x: 0, y: 0, content: null });
        d3.select(this).attr("stroke-width", 1);
      })
      .on("click", function(event, d) {
        if (onStateClick) {
          onStateClick(d.id);
        }
      });

    // Add state labels
    g.selectAll(".state-label")
      .data(stateRects.filter(d => d.width > 40)) // Only show labels for larger states
      .enter()
      .append("text")
      .attr("class", "state-label")
      .attr("x", d => d.x + d.width / 2)
      .attr("y", d => d.y + d.height / 2)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .style("fill", "white")
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .style("pointer-events", "none")
      .text(d => d.id);

  }, [data, selectedState, onStateClick]);

  // Dynamically set tooltip position using effect
  useEffect(() => {
    const tooltipEl = document.querySelector('.d3usmap-tooltip') as HTMLElement | null;
    if (tooltipEl && tooltip.visible) {
      const x = tooltip.x + 12;
      const y = tooltip.y + 12;
      tooltipEl.style.left = `${x}px`;
      tooltipEl.style.top = `${y}px`;
    }
  }, [tooltip]);

  return (
    <div className="relative w-full h-full">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox="0 0 960 500"
        className="w-full h-full"
      />
      
      {/* Tooltip */}
      {tooltip.visible && tooltip.content && (
        <div
          className={`fixed bg-gray-900 text-white p-3 rounded-lg shadow-xl text-sm max-w-xs pointer-events-none z-50 d3usmap-tooltip`}
          data-x={tooltip.x + 12}
          data-y={tooltip.y + 12}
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
    </div>
  );
}

export default D3USMap;
