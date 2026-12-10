
import { useMemo } from "react";
import { ArrowRight, MapPin, Route } from "lucide-react";
import { cities, cityConnections } from "./data";

const cityByName = new Map(cities.map((c) => [c.name, c]));

// Label offsets so dense Tricity & NH-44 hubs never overlap visually
const labelOffsets = {
  Chandigarh: { dx: 0, dy: -16, anchor: "middle" },
  Mohali: { dx: -14, dy: -13, anchor: "end" },
  Panchkula: { dx: 14, dy: -10, anchor: "start" },
  Zirakpur: { dx: 14, dy: 5, anchor: "start" },
  Rajpura: { dx: -14, dy: -11, anchor: "end" },
  Ambala: { dx: -14, dy: 5, anchor: "end" },
  "Shahabad Markanda": { dx: 14, dy: 4, anchor: "start" },
  Kurukshetra: { dx: 14, dy: 4, anchor: "start" },
  Karnal: { dx: 14, dy: 4, anchor: "start" },
  Sirhind: { dx: 0, dy: -14, anchor: "middle" },
  Khanna: { dx: 0, dy: -14, anchor: "middle" },
  Patiala: { dx: 0, dy: -14, anchor: "middle" },
  Samana: { dx: 0, dy: 18, anchor: "middle" },
  Bathinda: { dx: 0, dy: 18, anchor: "middle" },
  Ludhiana: { dx: 0, dy: -14, anchor: "middle" },
  Jalandhar: { dx: 0, dy: -14, anchor: "middle" },
  Amritsar: { dx: 14, dy: 4, anchor: "start" },
  Yamunanagar: { dx: 0, dy: -14, anchor: "middle" }
};

export default function CityNetworkMap({
  selectedCity,
  searchQuery = "",
  onSelectCity,
  onExploreCity
}) {
  const activeName = cityByName.has(selectedCity)
    ? selectedCity
    : "Rajpura";

  const activeCity = cityByName.get(activeName);

  const connectedNeighbors = useMemo(() => {
    const neighbors = new Set();

    cityConnections.forEach(([a, b]) => {
      if (a === activeName) neighbors.add(b);
      if (b === activeName) neighbors.add(a);
    });

    return [...neighbors];
  }, [activeName]);

  const query = searchQuery.trim().toLowerCase();

  return (
    <div className="city-network-card">
      <div className="city-network-header">
        <div>
          <span className="city-network-kicker">
            <Route size={14} /> CONNECTED CORRIDOR NETWORK
          </span>

          <h3>
            Live Service Corridors Across Punjab, Chandigarh &amp; Haryana
          </h3>

          <p>
            Click any city pin to trace directly connected nearby service
            hubs and corridors.
          </p>
        </div>

        <div className="city-network-legend">
          <span>
            <i className="legend-dot legend-active" /> Selected Hub
          </span>
          <span>
            <i className="legend-dot legend-connected" /> Connected Route
          </span>
          <span>
            <i className="legend-dot legend-node" /> Service Area
          </span>
        </div>
      </div>

      <div className="city-network-canvas-wrap">
        <svg
          className="city-network-svg"
          viewBox="0 0 860 500"
          role="img"
          aria-label={`Interactive regional map showing cities connected to ${activeName}`}
        >
          <defs>
            <radialGradient
              id="sevoraMapGlow"
              cx="62%"
              cy="46%"
              r="55%"
            >
              <stop offset="0%" stopColor="#ffd7e8" stopOpacity="0.65" />
              <stop offset="65%" stopColor="#fff4f9" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect
            x="0"
            y="0"
            width="860"
            height="500"
            rx="18"
            fill="url(#sevoraMapGlow)"
          />

          {/* Subtle regional radar rings */}
          {[110, 210, 320, 440].map((r) => (
            <circle
              key={r}
              cx="565"
              cy="245"
              r={r}
              fill="none"
              stroke="rgba(239, 67, 139, 0.09)"
              strokeDasharray="4 6"
            />
          ))}

          {/* Regional watermarks */}
          <text x="195" y="265" className="map-region-watermark">
            PUNJAB
          </text>

          <text x="688" y="110" className="map-region-watermark">
            TRICITY
          </text>

          <text x="720" y="405" className="map-region-watermark">
            HARYANA
          </text>

          {/* Base connection lines */}
          {cityConnections.map(([aName, bName]) => {
            const a = cityByName.get(aName);
            const b = cityByName.get(bName);

            if (!a || !b) return null;

            const isConnected =
              aName === activeName || bName === activeName;

            return (
              <g key={`${aName}-${bName}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={
                    isConnected
                      ? "city-edge city-edge-base-active"
                      : "city-edge"
                  }
                />

                {isConnected && (
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className="city-edge-flow"
                  />
                )}
              </g>
            );
          })}

          {/* City pins */}
          {cities.map((c) => {
            const isSelected = c.name === activeName;
            const isNeighbor = connectedNeighbors.includes(c.name);

            const isSearchMatch =
              !query ||
              `${c.name} ${c.region}`.toLowerCase().includes(query);

            const offset = labelOffsets[c.name] || {
              dx: 0,
              dy: -14,
              anchor: "middle"
            };

            return (
              <g
                key={c.name}
                className={`city-node ${
                  isSelected ? "is-selected" : ""
                } ${isNeighbor ? "is-neighbor" : ""} ${
                  !isSelected && !isNeighbor ? "is-dimmed" : ""
                }`}
                onClick={() => onSelectCity?.(c.name)}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Select ${c.name}, ${c.region}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectCity?.(c.name);
                  }
                }}
              >
                <title>
                  {`${c.name} (${c.region}) — ${c.landmark}`}
                </title>

                {isSelected && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r="18"
                    className="city-node-pulse"
                  />
                )}

                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isSelected ? 8.5 : isNeighbor ? 6.5 : 5}
                  className="city-node-dot"
                />

                <text
                  x={c.x + offset.dx}
                  y={c.y + offset.dy}
                  textAnchor={offset.anchor}
                  className="city-node-label"
                >
                  {c.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="city-network-bar">
        <div className="city-network-summary">
          <div className="city-network-selected-pill">
            <MapPin size={14} />
            <strong>{activeCity?.name}</strong>
            <span>({activeCity?.region})</span>
          </div>

          <div className="city-network-links">
            <small>
              Connected corridors ({connectedNeighbors.length}):
            </small>

            {connectedNeighbors.map((neighbor) => (
              <button
                key={neighbor}
                type="button"
                className="city-corridor-chip"
                onClick={() => onSelectCity?.(neighbor)}
              >
                {neighbor}
              </button>
            ))}
          </div>
        </div>

        {onExploreCity && (
          <button
            type="button"
            className="button button-pink button-small"
            onClick={() => onExploreCity(activeName)}
          >
            Services in {activeName} <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
