export default function PrismaDiagram({ counts }) {
  if (!counts) return null;

  return (
    <div className="flex flex-col items-center bg-white p-6 rounded shadow overflow-x-auto">
      <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg" className="font-sans text-sm">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4B5563" />
          </marker>
        </defs>

        <g transform="translate(50, 50)">
          {/* Identification */}
          <text x="0" y="-20" className="font-bold text-lg fill-gray-800">Identification</text>
          
          <rect x="0" y="0" width="250" height="80" rx="4" fill="#F3F4F6" stroke="#9CA3AF" />
          <text x="125" y="30" textAnchor="middle" className="fill-gray-800 font-semibold">Records identified</text>
          <text x="125" y="50" textAnchor="middle" className="fill-gray-600">Databases: n = {counts.identified_db}</text>
          <text x="125" y="70" textAnchor="middle" className="fill-gray-600">Manual: n = {counts.identified_manual}</text>
          
          <line x1="250" y1="40" x2="400" y2="40" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="400" y="0" width="250" height="80" rx="4" fill="#FEE2E2" stroke="#FCA5A5" />
          <text x="525" y="30" textAnchor="middle" className="fill-red-800 font-semibold">Records removed</text>
          <text x="525" y="50" textAnchor="middle" className="fill-red-600">Duplicate records: n = {counts.duplicates_removed}</text>

          <line x1="125" y1="80" x2="125" y2="150" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrow)" />

          {/* Screening */}
          <text x="-40" y="190" className="font-bold text-lg fill-gray-800" transform="rotate(-90 -40,190)">Screening</text>

          <rect x="0" y="150" width="250" height="80" rx="4" fill="#F3F4F6" stroke="#9CA3AF" />
          <text x="125" y="180" textAnchor="middle" className="fill-gray-800 font-semibold">Records screened</text>
          <text x="125" y="200" textAnchor="middle" className="fill-gray-600">(n = {counts.records_screened})</text>

          <line x1="250" y1="190" x2="400" y2="190" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="400" y="150" width="250" height="80" rx="4" fill="#FEE2E2" stroke="#FCA5A5" />
          <text x="525" y="180" textAnchor="middle" className="fill-red-800 font-semibold">Records excluded</text>
          <text x="525" y="200" textAnchor="middle" className="fill-red-600">(n = {counts.records_excluded})</text>

          <line x1="125" y1="230" x2="125" y2="300" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="0" y="300" width="250" height="80" rx="4" fill="#F3F4F6" stroke="#9CA3AF" />
          <text x="125" y="330" textAnchor="middle" className="fill-gray-800 font-semibold">Full-text articles assessed</text>
          <text x="125" y="350" textAnchor="middle" className="fill-gray-600">(n = {counts.fulltext_assessed})</text>

          <line x1="250" y1="340" x2="400" y2="340" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="400" y="280" width="250" height="120" rx="4" fill="#FEE2E2" stroke="#FCA5A5" />
          <text x="525" y="300" textAnchor="middle" className="fill-red-800 font-semibold">Full-text articles excluded</text>
          <text x="525" y="320" textAnchor="middle" className="fill-red-600">(n = {counts.fulltext_excluded})</text>
          {counts.fulltext_excluded_reasons?.map((r, i) => (
             <text key={i} x="410" y={340 + i*15} className="fill-red-600 text-xs">
               - {r.exclusion_reason}: {r.c}
             </text>
          ))}

          <line x1="125" y1="380" x2="125" y2="450" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrow)" />

          {/* Included */}
          <text x="-40" y="490" className="font-bold text-lg fill-gray-800" transform="rotate(-90 -40,490)">Included</text>

          <rect x="0" y="450" width="250" height="80" rx="4" fill="#DCFCE7" stroke="#86EFAC" />
          <text x="125" y="480" textAnchor="middle" className="fill-green-800 font-semibold">Studies included in review</text>
          <text x="125" y="500" textAnchor="middle" className="fill-green-600">(n = {counts.included})</text>

        </g>
      </svg>
    </div>
  );
}
