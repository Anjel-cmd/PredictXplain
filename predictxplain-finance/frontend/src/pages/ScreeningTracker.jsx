import { useState, useEffect } from 'react';
import DataTable from '../components/DataTable';

export default function ScreeningTracker() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPaper, setEditingPaper] = useState(null);

  const fetchPapers = async () => {
    try {
      const res = await fetch('/api/papers');
      const data = await res.json();
      setPapers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPapers();
  }, []);

  const handleUpdateStatus = async (id, field, value) => {
    try {
      await fetch(`/api/papers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      });
      fetchPapers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (row) => {
    if (!confirm(`Are you sure you want to delete "${row.title}"?`)) return;
    try {
      await fetch(`/api/papers/${row.id}`, { method: 'DELETE' });
      fetchPapers();
    } catch (err) {
      console.error(err);
    }
  };

  const StatusDropdown = ({ id, field, value }) => (
    <select 
      value={value} 
      onChange={(e) => handleUpdateStatus(id, field, e.target.value)}
      className={`text-sm rounded border p-1 ${
        value === 'include' ? 'bg-green-100 text-green-800 border-green-200' :
        value === 'exclude' ? 'bg-red-100 text-red-800 border-red-200' :
        'bg-yellow-100 text-yellow-800 border-yellow-200'
      }`}
    >
      <option value="pending">Pending</option>
      <option value="include">Include</option>
      <option value="exclude">Exclude</option>
    </select>
  );

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Title', render: (val) => <div className="max-w-md truncate" title={val}>{val}</div> },
    { key: 'authors', label: 'Authors', render: (val) => <div className="max-w-xs truncate" title={val}>{val}</div> },
    { key: 'year', label: 'Year' },
    { key: 'source_db', label: 'Source' },
    { 
      key: 'title_abstract_status', 
      label: 'TIAB Status', 
      render: (val, row) => <StatusDropdown id={row.id} field="title_abstract_status" value={val} /> 
    },
    { 
      key: 'fulltext_status', 
      label: 'Fulltext Status', 
      render: (val, row) => <StatusDropdown id={row.id} field="fulltext_status" value={val} /> 
    },
    {
      key: 'final_decision',
      label: 'Final',
      render: (val) => (
        <span className={`px-2 py-1 rounded text-xs font-bold ${
          val === 'include' ? 'bg-green-600 text-white' :
          val === 'exclude' ? 'bg-red-600 text-white' :
          'bg-gray-200 text-gray-800'
        }`}>
          {val.toUpperCase()}
        </span>
      )
    }
  ];

  if (loading) return <div>Loading...</div>;

  return (
    <div className="h-full flex flex-col space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Screening Tracker</h2>
      <div className="flex-1 min-h-0">
        <DataTable 
          columns={columns} 
          data={papers} 
          onDelete={handleDelete}
          onEdit={(row) => setEditingPaper(row)}
        />
      </div>

      {editingPaper && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded shadow-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Edit Paper</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              await fetch(`/api/papers/${editingPaper.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingPaper)
              });
              setEditingPaper(null);
              fetchPapers();
            }} className="space-y-4">
              
              <div>
                <label className="block text-sm font-medium">Title</label>
                <input required type="text" value={editingPaper.title} onChange={e => setEditingPaper({...editingPaper, title: e.target.value})} className="w-full border p-2 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium">Authors</label>
                  <input type="text" value={editingPaper.authors || ''} onChange={e => setEditingPaper({...editingPaper, authors: e.target.value})} className="w-full border p-2 rounded" />
                </div>
                <div>
                  <label className="block text-sm font-medium">Year</label>
                  <input type="number" value={editingPaper.year || ''} onChange={e => setEditingPaper({...editingPaper, year: e.target.value})} className="w-full border p-2 rounded" />
                </div>
              </div>
              
              {(editingPaper.title_abstract_status === 'exclude' || editingPaper.fulltext_status === 'exclude') && (
                <div>
                  <label className="block text-sm font-medium text-red-600">Exclusion Reason</label>
                  <select 
                    value={editingPaper.exclusion_reason || ''} 
                    onChange={e => setEditingPaper({...editingPaper, exclusion_reason: e.target.value})}
                    className="w-full border p-2 rounded bg-red-50"
                  >
                    <option value="">-- Select Reason --</option>
                    <option value="No XAI method">No XAI method</option>
                    <option value="Not finance domain">Not finance domain</option>
                    <option value="No empirical application">No empirical application</option>
                    <option value="Not peer-reviewed">Not peer-reviewed</option>
                    <option value="Duplicate">Duplicate</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium">Notes</label>
                <textarea value={editingPaper.notes || ''} onChange={e => setEditingPaper({...editingPaper, notes: e.target.value})} className="w-full border p-2 rounded" rows="3"></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button type="button" onClick={() => setEditingPaper(null)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
