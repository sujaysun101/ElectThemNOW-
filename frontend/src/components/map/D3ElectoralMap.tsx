import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';

interface D3ElectoralMapProps {
  selectedLayer: string;
  onStateClick?: (stateCode: string, stateName: string) => void;
  pollingData?: Record<string, any>;
}

const D3ElectoralMap: React.FC<D3ElectoralMapProps> = ({
  selectedLayer,
  onStateClick,
  pollingData = {}
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [mapData, setMapData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Mock US states data with coordinates (simplified)
  const mockUSStates = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { 
          name: "California", 
          code: "CA", 
          lean: "democrat",
          confidence: "high",
          dem_percent: 65,
          rep_percent: 35
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-119.0, 39.0], [-114.0, 39.0], [-114.0, 33.0], 
            [-124.0, 33.0], [-124.0, 42.0], [-119.0, 42.0], [-119.0, 39.0]
          ]]
        }
      },
      {
        type: "Feature", 
        properties: { 
          name: "Texas", 
          code: "TX", 
          lean: "republican",
          confidence: "medium",
          dem_percent: 42,
          rep_percent: 58
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-94.0, 33.5], [-94.0, 25.8], [-104.0, 25.8], 
            [-106.5, 31.8], [-104.0, 36.5], [-94.0, 33.5]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Florida", 
          code: "FL", 
          lean: "tossup",
          confidence: "low",
          dem_percent: 48,
          rep_percent: 52
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-87.6, 30.4], [-80.0, 30.4], [-80.0, 24.5], 
            [-82.0, 24.5], [-87.6, 24.5], [-87.6, 30.4]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "New York", 
          code: "NY", 
          lean: "democrat",
          confidence: "high",
          dem_percent: 70,
          rep_percent: 30
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-79.8, 45.0], [-71.8, 45.0], [-71.8, 40.5], 
            [-74.0, 40.5], [-79.8, 42.0], [-79.8, 45.0]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Pennsylvania", 
          code: "PA", 
          lean: "tossup",
          confidence: "low",
          dem_percent: 49,
          rep_percent: 51
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-80.5, 42.0], [-74.7, 42.0], [-74.7, 39.7], 
            [-80.5, 39.7], [-80.5, 42.0]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Ohio", 
          code: "OH", 
          lean: "republican",
          confidence: "medium",
          dem_percent: 46,
          rep_percent: 54
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [-84.8, 41.9], [-80.5, 41.9], [-80.5, 38.4], 
            [-84.8, 38.4], [-84.8, 41.9]
          ]]
        }
      }
    ]
  };

  useEffect(() => {
    // Simulate loading real geographic data
    const loadMapData = async () => {
      setLoading(true);
      // In production, this would fetch real US states GeoJSON
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMapData(mockUSStates);
      setLoading(false);
    };

    loadMapData();
  }, []);

  useEffect(() => {
    if (!mapData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    const width = 800;
    const height = 500;
    
    svg.attr("width", width).attr("height", height);

    // Create projection for US map
    const projection = d3.geoAlbersUsa()
      .scale(1000)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // Create tooltip
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background", "rgba(0, 0, 0, 0.8)")
      .style("color", "white")
      .style("padding", "8px")
      .style("border-radius", "4px")
      .style("font-size", "12px")
      .style("pointer-events", "none")
      .style("z-index", "1000");

    // Color scale based on political lean
    const getStateColor = (d: any) => {
      const lean = d.properties.lean;
      const confidence = d.properties.confidence;
      
      let baseColor;
      if (lean === 'democrat') baseColor = '#3b82f6';
      else if (lean === 'republican') baseColor = '#ef4444';
      else baseColor = '#a855f7'; // tossup
      
      // Adjust opacity based on confidence
      const opacity = confidence === 'high' ? 0.8 : confidence === 'medium' ? 0.6 : 0.4;
      const color = d3.color(baseColor);
      if (color) {
        color.opacity = opacity;
        return color.toString();
      }
      return baseColor;
    };

    // Draw states
    svg.selectAll("path")
      .data(mapData.features)
      .enter()
      .append("path")
      .attr("d", (d: any) => path(d) as string)
      .attr("fill", getStateColor)
      .attr("stroke", "#374151")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("mouseover", function(event: any, d: any) {
        d3.select(this).attr("stroke-width", 2);
        
        tooltip
          .style("visibility", "visible")
          .html(`
            <div>
              <strong>${d.properties.name}</strong><br/>
              Democrat: ${d.properties.dem_percent}%<br/>
              Republican: ${d.properties.rep_percent}%<br/>
              Lean: ${d.properties.lean}<br/>
              Confidence: ${d.properties.confidence}
            </div>
          `)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mousemove", function(event) {
        tooltip
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).attr("stroke-width", 1);
        tooltip.style("visibility", "hidden");
      })
      .on("click", function(event, d) {
        if (onStateClick) {
          const feature = d as { properties: { code: string; name: string } };
          onStateClick(feature.properties.code, feature.properties.name);
        }
      });

    // Add state labels
    svg.selectAll(".state-label")
      .data(mapData.features)
      .enter()
      .append("text")
      .attr("class", "state-label")
      .attr("x", d => {
        const centroid = path.centroid(d as d3.GeoPermissibleObjects);
        return centroid[0];
      })
      .attr("y", d => {
        const centroid = path.centroid(d as d3.GeoPermissibleObjects);
        return centroid[1];
      })
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .style("font-family", "Arial, sans-serif")
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .style("fill", "#1f2937")
      .style("stroke", "white")
      .style("stroke-width", "0.5px")
      .style("pointer-events", "none")
      .text((d: any) => d.properties.code);

    // Cleanup tooltip on component unmount
    return () => {
      d3.select("body").selectAll(".tooltip").remove();
    };

  }, [mapData, selectedLayer, onStateClick, pollingData]);

  return (
    <div className="relative w-full bg-white rounded-lg overflow-hidden">
      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="spinner w-8 h-8 border-4 border-blue-democrat-200 border-t-blue-democrat-600 rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading electoral map...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex justify-center p-4">
            <svg 
              ref={svgRef}
              className="max-w-full h-auto border border-gray-200 rounded"
            />
          </div>
          
          {/* Map Legend */}
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 space-y-2">
            <h4 className="font-semibold text-sm text-gray-900">Legend</h4>
            <div className="space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-democrat-400 rounded"></div>
                <span>Democratic Leading</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-republican-400 rounded"></div>
                <span>Republican Leading</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-purple-tossup-400 rounded"></div>
                <span>Toss-up</span>
              </div>
            </div>
            <div className="pt-2 border-t border-gray-200 text-xs text-gray-600">
              <div>Opacity = Confidence</div>
              <div>• High: 80%</div>
              <div>• Medium: 60%</div>
              <div>• Low: 40%</div>
            </div>
          </div>

          {/* Layer Info */}
          <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-2">
            <div className="text-xs text-gray-600">
              Current Layer: <span className="font-semibold capitalize">{selectedLayer}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default D3ElectoralMap;
