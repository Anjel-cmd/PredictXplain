import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListTodo, FilePlus, Database, BarChart3, Search } from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Screening Tracker', path: '/screening', icon: ListTodo },
  { name: 'Add Paper Manually', path: '/add-paper', icon: FilePlus },
  { name: 'Extraction Table', path: '/extraction', icon: Database },
  { name: 'Analysis', path: '/analysis', icon: BarChart3 },
  { name: 'Search String Library', path: '/search-log', icon: Search },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col min-h-screen">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold tracking-tight">PredictXplain: Finance</h1>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
