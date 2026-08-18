import { useState, useEffect } from 'react';
import DataTable from '../components/DataTable';

export default function SearchStringLibrary() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    query_text: '',
    database_used: 'Scopus',
    date_run: new Date().toISOString().split('T')[0],
    result_count: '',
    notes: ''
  });

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/search-log');
      setLogs(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/search-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      setFormData({ ...formData, query_text: '', result_count: '', notes: '' });
      fetchLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (row) => {
    if (!confirm('Delete this search log?')) return;
    try {
      await fetch(`/api/search-log/${row.id}`, { method: 'DELETE' });
      fetchLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { key: 'date_run', label: 'Date' },
    { key: 'database_used', label: 'Database' },
    { key: 'query_text', label: 'Query', render: (val) => <div className="max-w-md truncate font-mono text-xs" title={val}>{val}</div> },
    { key: 'result_count', label: 'Results' },
    { key: 'notes', label: 'Notes', render: (val) => <div className="max-w-xs truncate text-xs" title={val}>{val}</div> }
  ];

  if (loading) return <div>Loading...</div>;

  return (
    <div className="h-full flex flex-col space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Search String Library</h2>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-4 shrink-0">
        <h3 className="text-lg font-bold">Log New Search</h3>
        <div>
          <label className="block text-sm font-medium">Boolean Query *</label>
          <textarea required value={formData.query_text} onChange={e => setFormData({...formData, query_text: e.target.value})} className="w-full border p-2 rounded font-mono text-sm" rows="3"></textarea>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium">Database</label>
            <input type="text" value={formData.database_used} onChange={e => setFormData({...formData, database_used: e.target.value})} className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium">Date Run</label>
            <input type="date" value={formData.date_run} onChange={e => setFormData({...formData, date_run: e.target.value})} className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium">Result Count</label>
            <input type="number" value={formData.result_count} onChange={e => setFormData({...formData, result_count: e.target.value})} className="w-full border p-2 rounded" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">Notes</label>
          <input type="text" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full border p-2 rounded" />
        </div>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save Log</button>
      </form>

      <div className="flex-1 min-h-0">
        <DataTable columns={columns} data={logs} onDelete={handleDelete} />
      </div>
    </div>
  );
}
