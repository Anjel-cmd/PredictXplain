import { useState } from 'react';
import ImportModal from '../components/ImportModal';

export default function AddPaperManually() {
  const [formData, setFormData] = useState({
    title: '',
    authors: '',
    year: '',
    source_db: 'Scopus',
    doi_or_link: '',
    notes: '',
    title_abstract_status: 'pending',
    fulltext_status: 'pending'
  });
  
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [toast, setToast] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e, force = false) => {
    e?.preventDefault();
    setToast('');
    
    try {
      const res = await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, force })
      });
      
      const data = await res.json();
      
      if (res.status === 409) {
        setDuplicateWarning(data);
        return;
      }
      
      if (!res.ok) throw new Error(data.error || 'Failed to add paper');

      setToast('Paper added successfully!');
      setDuplicateWarning(null);
      setFormData({
        title: '',
        authors: '',
        year: '',
        source_db: 'Scopus',
        doi_or_link: '',
        notes: '',
        title_abstract_status: 'pending',
        fulltext_status: 'pending'
      });
      setTimeout(() => setToast(''), 3000);
      
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Paper Manually</h2>
        {toast && (
          <div className="bg-green-100 text-green-800 p-3 rounded mb-4">
            {toast}
          </div>
        )}
        
        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4 bg-white p-6 rounded shadow">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title *</label>
            <input 
              required type="text" name="title" value={formData.title} onChange={handleChange}
              className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Authors</label>
              <input type="text" name="authors" value={formData.authors} onChange={handleChange}
                className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Year</label>
              <input type="number" name="year" value={formData.year} onChange={handleChange}
                className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Source Database</label>
              <select name="source_db" value={formData.source_db} onChange={handleChange}
                className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border">
                <option value="Scopus">Scopus</option>
                <option value="WoS">Web of Science</option>
                <option value="IEEE">IEEE Xplore</option>
                <option value="SSRN">SSRN</option>
                <option value="ScienceDirect">ScienceDirect</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">DOI or Link</label>
              <input type="text" name="doi_or_link" value={formData.doi_or_link} onChange={handleChange}
                className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Title/Abstract Status (Optional)</label>
              <select name="title_abstract_status" value={formData.title_abstract_status} onChange={handleChange}
                className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border">
                <option value="pending">Pending</option>
                <option value="include">Include</option>
                <option value="exclude">Exclude</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Fulltext Status (Optional)</label>
              <select name="fulltext_status" value={formData.fulltext_status} onChange={handleChange}
                className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border">
                <option value="pending">Pending</option>
                <option value="include">Include</option>
                <option value="exclude">Exclude</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3"
              className="mt-1 block w-full rounded border-gray-300 shadow-sm p-2 border"></textarea>
          </div>
          
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Save Paper
          </button>
        </form>

        {duplicateWarning && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded shadow-lg max-w-lg w-full space-y-4">
              <h3 className="text-lg font-bold text-red-600">Potential Duplicate Found</h3>
              <p>This paper looks very similar to an existing entry (Similarity: {Math.round(duplicateWarning.score * 100)}%).</p>
              <div className="bg-gray-100 p-3 rounded text-sm">
                <strong>Existing:</strong> {duplicateWarning.match.title}
              </div>
              <div className="flex justify-end space-x-3 mt-4">
                <button onClick={() => setDuplicateWarning(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">
                  Cancel
                </button>
                <button onClick={() => handleSubmit(null, true)} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                  Add Anyway
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <hr className="my-8" />
      
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Import via CSV</h2>
        <ImportModal />
      </div>
    </div>
  );
}
