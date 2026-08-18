import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ScreeningTracker from './pages/ScreeningTracker';
import AddPaperManually from './pages/AddPaperManually';
import ExtractionTable from './pages/ExtractionTable';
import Analysis from './pages/Analysis';
import SearchStringLibrary from './pages/SearchStringLibrary';

function App() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/screening" element={<ScreeningTracker />} />
          <Route path="/add-paper" element={<AddPaperManually />} />
          <Route path="/extraction" element={<ExtractionTable />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/search-log" element={<SearchStringLibrary />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
