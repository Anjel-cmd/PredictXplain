import { useState, useEffect } from 'react';
import DataTable from '../components/DataTable';

export default function ExtractionTable() {
  const [extractions, setExtractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRow, setEditingRow] = useState(null);

  const fetchData = async () => {
    try {
      // First sync to auto-populate any newly included papers
      await fetch('/api/extraction/sync', { method: 'POST' });
      // Then fetch the data
      const res = await fetch('/api/extraction');
      const data = await res.json();
      setExtractions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (row) => {
    if (!confirm(`Are you sure you want to delete extraction for "${row.paper_title}"?`)) return;
    try {
      await fetch(`/api/extraction/${row.id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { key: 'paper_id', label: 'Paper ID' },
    { key: 'paper_title', label: 'Title', render: (val) => <div className="max-w-xs truncate" title={val}>{val}</div> },
    { key: 'sub_domain', label: 'Sub-domain' },
    { key: 'predictive_model', label: 'Model' },
    { key: 'xai_method', label: 'XAI Method' },
    { key: 'explanation_type', label: 'Exp Type' },
    { 
      key: 'status', 
      label: 'Progress', 
      render: (_, row) => {
        const fields = ['sub_domain', 'predictive_model', 'xai_method', 'dataset', 'explanation_type', 'explanation_evaluated', 'regulatory_context', 'key_findings'];
        const filled = fields.filter(f => row[f] && row[f].trim() !== '').length;
        const total = fields.length;
        return (
          <span className={`px-2 py-1 rounded text-xs ${filled === total ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            {filled}/{total}
          </span>
        );
      }
    }
  ];

  if (loading) return <div>Loading...</div>;

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-end">
        <h2 className="text-2xl font-bold text-gray-900">Extraction Table</h2>
        <div className="text-sm text-gray-600 bg-white px-3 py-1 rounded shadow">
          {extractions.filter(e => e.sub_domain).length} of {extractions.length} included papers extracted
        </div>
      </div>
      
      <div className="flex-1 min-h-0">
        <DataTable 
          columns={columns} 
          data={extractions} 
          onEdit={(row) => setEditingRow(row)}
          onDelete={handleDelete}
        />
      </div>

      {editingRow && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded shadow-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Extract Data: {editingRow.paper_title}</h3>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              await fetch(`/api/extraction/${editingRow.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingRow)
              });
              setEditingRow(null);
              fetchData();
            }} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Sub-Domain</label>
                  <select 
                    value={editingRow.sub_domain || ''} 
                    onChange={e => setEditingRow({...editingRow, sub_domain: e.target.value})}
                    className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"
                  >
                    <option value="">-- Select --</option>
                    <option value="credit scoring">Credit Scoring</option>
                    <option value="fraud detection">Fraud Detection</option>
                    <option value="algorithmic trading">Algorithmic Trading</option>
                    <option value="risk management">Risk Management</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Explanation Type</label>
                  <select 
                    value={editingRow.explanation_type || ''} 
                    onChange={e => setEditingRow({...editingRow, explanation_type: e.target.value})}
                    className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"
                  >
                    <option value="">-- Select --</option>
                    <option value="local">Local</option>
                    <option value="global">Global</option>
                    <option value="both">Both</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Predictive Model</label>
                  <input type="text" value={editingRow.predictive_model || ''} onChange={e => setEditingRow({...editingRow, predictive_model: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" placeholder="e.g. Random Forest, LSTM" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">XAI Method</label>
                  <input type="text" value={editingRow.xai_method || ''} onChange={e => setEditingRow({...editingRow, xai_method: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" placeholder="e.g. SHAP, LIME" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Dataset</label>
                  <input type="text" value={editingRow.dataset || ''} onChange={e => setEditingRow({...editingRow, dataset: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Explanation Evaluated</label>
                  <select 
                    value={editingRow.explanation_evaluated || ''} 
                    onChange={e => setEditingRow({...editingRow, explanation_evaluated: e.target.value})}
                    className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"
                  >
                    <option value="">-- Select --</option>
                    <option value="fidelity_metric">Fidelity Metric</option>
                    <option value="human_study">Human Study</option>
                    <option value="none">None</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Regulatory Context Mentions</label>
                <input type="text" value={editingRow.regulatory_context || ''} onChange={e => setEditingRow({...editingRow, regulatory_context: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" placeholder="e.g. GDPR, SR 11-7" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Key Findings</label>
                <textarea rows="3" value={editingRow.key_findings || ''} onChange={e => setEditingRow({...editingRow, key_findings: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Limitations</label>
                <textarea rows="2" value={editingRow.limitations || ''} onChange={e => setEditingRow({...editingRow, limitations: e.target.value})} className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button type="button" onClick={() => setEditingRow(null)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save Extraction</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
