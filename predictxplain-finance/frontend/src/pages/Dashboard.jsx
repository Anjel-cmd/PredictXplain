import { useState, useEffect } from 'react';
import PrismaDiagram from '../components/PrismaDiagram';

export default function Dashboard() {
  const [counts, setCounts] = useState(null);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [prismaRes, statsRes] = await Promise.all([
          fetch('/api/dashboard/prisma'),
          fetch('/api/dashboard/stats')
        ]);
        
        const prismaData = await prismaRes.json();
        const statsData = await statsRes.json();
        
        setCounts(prismaData);
        setStats(statsData);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">PredictXplain: Finance — Dashboard</h2>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
          <h3 className="text-sm font-medium text-gray-500">Total Papers Identified</h3>
          <p className="text-2xl font-bold">{counts?.identified_total || 0}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-yellow-500">
          <h3 className="text-sm font-medium text-gray-500">Pending Screening</h3>
          <p className="text-2xl font-bold">{counts ? (counts.identified_total - counts.duplicates_removed - counts.records_excluded - counts.fulltext_excluded - counts.included) : 0}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
          <h3 className="text-sm font-medium text-gray-500">Final Included</h3>
          <p className="text-2xl font-bold">{counts?.included || 0}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow">
        <h3 className="text-lg font-bold mb-4">Entry Methods</h3>
        <div className="flex space-x-8">
          {stats.map(s => (
            <div key={s.entry_method} className="flex flex-col">
              <span className="text-sm text-gray-500 capitalize">{s.entry_method}</span>
              <span className="text-xl font-bold">{s.count}</span>
            </div>
          ))}
          {stats.length === 0 && <p className="text-sm text-gray-500">No data available.</p>}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold mb-4">PRISMA 2020 Flow Diagram</h3>
        <PrismaDiagram counts={counts} />
      </div>
    </div>
  );
}
