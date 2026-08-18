import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function Analysis() {
  const [yearlyData, setYearlyData] = useState([]);
  const [xaiSubData, setXaiSubData] = useState([]);
  const [modelSubData, setModelSubData] = useState([]);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const [yRes, xRes, mRes] = await Promise.all([
          fetch('/api/analysis/yearly'),
          fetch('/api/analysis/xai-subdomain'),
          fetch('/api/analysis/model-subdomain')
        ]);
        setYearlyData(await yRes.json());
        setXaiSubData(await xRes.json());
        setModelSubData(await mRes.json());
      } catch (err) {
        console.error(err);
      }
    };
    fetchAnalysis();
  }, []);

  // Helper to transform flat pivot data into chartable format
  const transformPivot = (data, groupKey, categoryKey) => {
    const groups = [...new Set(data.map(d => d[groupKey]))];
    const categories = [...new Set(data.map(d => d[categoryKey]))];
    
    return groups.map(g => {
      const obj = { name: g };
      categories.forEach(c => {
        const match = data.find(d => d[groupKey] === g && d[categoryKey] === c);
        obj[c] = match ? match.count : 0;
      });
      return obj;
    });
  };

  const xaiChartData = transformPivot(xaiSubData, 'xai_method', 'sub_domain');
  const modelChartData = transformPivot(modelSubData, 'predictive_model', 'sub_domain');
  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00C49F'];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Analysis & Cross-Tabs</h2>

      <div className="bg-white p-6 rounded shadow h-96">
        <h3 className="text-lg font-bold mb-4">Publications by Year</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={yearlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#8884d8" activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded shadow h-96">
          <h3 className="text-lg font-bold mb-4">XAI Methods across Sub-domains</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={xaiChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {Object.keys(xaiChartData[0] || {}).filter(k => k !== 'name').map((key, i) => (
                <Bar key={key} dataKey={key} stackId="a" fill={colors[i % colors.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded shadow h-96">
          <h3 className="text-lg font-bold mb-4">Predictive Models across Sub-domains</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={modelChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {Object.keys(modelChartData[0] || {}).filter(k => k !== 'name').map((key, i) => (
                <Bar key={key} dataKey={key} stackId="a" fill={colors[i % colors.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
