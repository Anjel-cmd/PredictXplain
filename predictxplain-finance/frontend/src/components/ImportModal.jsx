import { useState } from 'react';

export default function ImportModal() {
  const [file, setFile] = useState(null);
  const [step, setStep] = useState(1); // 1: upload, 2: mapping/preview, 3: result
  const [previewData, setPreviewData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({});
  const [sourceDb, setSourceDb] = useState('Imported CSV');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await fetch('/api/import/preview', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setHeaders(data.headers);
      setMapping(data.autoMapping);
      setPreviewData(data.previewData);
      setStep(2);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/import/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ papers: previewData, source_db: sourceDb })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setMessage(data.message);
      setStep(3);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateMapping = (key, header) => {
    setMapping({ ...mapping, [key]: header });
    // Re-apply mapping locally to previewData
    const newPreviewData = previewData.map(p => ({
      ...p,
      [key]: p._original[header] || ''
    }));
    setPreviewData(newPreviewData);
  };

  const reset = () => {
    setFile(null);
    setStep(1);
    setMessage('');
    setPreviewData([]);
  };

  if (step === 1) {
    return (
      <form onSubmit={handleUpload} className="bg-white p-6 rounded shadow space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Select CSV File</label>
          <input 
            type="file" accept=".csv" 
            onChange={(e) => setFile(e.target.files[0])}
            className="mt-1 block w-full p-2 border rounded"
          />
        </div>
        <button disabled={!file || loading} type="submit" className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50">
          {loading ? 'Uploading...' : 'Upload & Preview'}
        </button>
      </form>
    );
  }

  if (step === 2) {
    const newCount = previewData.filter(p => !p.is_duplicate).length;
    const dupCount = previewData.filter(p => p.is_duplicate).length;

    return (
      <div className="bg-white p-6 rounded shadow space-y-6">
        <h3 className="text-lg font-bold">Import Preview</h3>
        <p>Found <strong>{previewData.length}</strong> total records in CSV.</p>
        
        <div className="bg-blue-50 p-4 rounded text-blue-900 flex justify-between">
          <span><strong>{newCount}</strong> New Papers</span>
          <span><strong>{dupCount}</strong> Possible Duplicates flagged</span>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold text-gray-700">Column Mapping</h4>
          <p className="text-sm text-gray-500">Review the auto-mapped columns. Change them if incorrect.</p>
          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded border">
            {['title', 'authors', 'year', 'source_db', 'doi_or_link'].map(key => (
              <div key={key}>
                <label className="block text-sm capitalize">{key.replace('_', ' ')}</label>
                <select 
                  value={mapping[key] || ''} 
                  onChange={(e) => updateMapping(key, e.target.value)}
                  className="mt-1 block w-full border p-1 rounded"
                >
                  <option value="">-- Ignore --</option>
                  {headers.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Set Default Source Database (if missing in CSV)</label>
          <input 
            type="text" value={sourceDb} onChange={(e) => setSourceDb(e.target.value)}
            className="border p-2 rounded w-full"
          />
        </div>

        <div className="max-h-64 overflow-auto border rounded">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="p-2">Title</th>
                <th className="p-2">Year</th>
                <th className="p-2">Duplicate?</th>
              </tr>
            </thead>
            <tbody>
              {previewData.slice(0, 10).map((p, i) => (
                <tr key={i} className="border-t">
                  <td className="p-2 truncate max-w-xs" title={p.title}>{p.title}</td>
                  <td className="p-2">{p.year}</td>
                  <td className="p-2">
                    {p.is_duplicate ? (
                      <span className="text-red-600 text-xs bg-red-100 px-2 py-1 rounded">Yes ({Math.round(p.duplicate_score * 100)}%)</span>
                    ) : 'No'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {previewData.length > 10 && <div className="p-2 text-center text-gray-500 bg-gray-50">+ {previewData.length - 10} more</div>}
        </div>

        <div className="flex justify-end space-x-3">
          <button onClick={reset} className="px-4 py-2 border rounded">Cancel</button>
          <button onClick={handleConfirm} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded">
            {loading ? 'Importing...' : 'Confirm Import'}
          </button>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="bg-green-50 p-6 rounded shadow border border-green-200 text-center space-y-4">
        <h3 className="text-lg font-bold text-green-800">Success!</h3>
        <p className="text-green-700">{message}</p>
        <button onClick={reset} className="px-4 py-2 bg-green-600 text-white rounded">
          Import Another File
        </button>
      </div>
    );
  }

  return null;
}
