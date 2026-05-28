import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { HiArrowDownTray } from 'react-icons/hi2';

export default function Reports() {
  const [entity, setEntity] = useState('supplier');
  const [type, setType] = useState('daily');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    setFetched(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/reports/generate?type=${type}&entity=${entity}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
    } catch (err) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (!data || !data.data || data.data.length === 0) {
      toast.error('No data to export');
      return;
    }
    const headers = Object.keys(data.data[0]).filter((k) => k !== '_id' && k !== '__v' && k !== 'createdAt' && k !== 'updatedAt');
    const csvRows = [headers.join(',')];
    data.data.forEach((row) => {
      const values = headers.map((h) => {
        const val = row[h] || '';
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
      });
      csvRows.push(values.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entity}_${type}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  const columns = data && data.data && data.data.length > 0
    ? Object.keys(data.data[0]).filter((k) => k !== '_id' && k !== '__v' && k !== 'createdAt' && k !== 'updatedAt')
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Reports</h1>
        <p className="text-purple-200/60 mt-1">Generate and export supply chain reports</p>
      </div>

      <div className="glass-dark rounded-xl p-6">
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm text-white/60 mb-2">Entity</label>
            <select value={entity} onChange={(e) => setEntity(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-purple-500/20 text-white focus:outline-none focus:border-purple-500/60">
              <option value="supplier" className="bg-purple-900">Supplier</option>
              <option value="shipment" className="bg-purple-900">Shipment</option>
              <option value="delivery" className="bg-purple-900">Delivery</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-2">Report Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-purple-500/20 text-white focus:outline-none focus:border-purple-500/60">
              <option value="daily" className="bg-purple-900">Daily</option>
              <option value="weekly" className="bg-purple-900">Weekly</option>
              <option value="monthly" className="bg-purple-900">Monthly</option>
            </select>
          </div>
          <div className="flex items-end gap-3">
            <button onClick={fetchReport} disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-500 transition-all disabled:opacity-50 shadow-lg shadow-purple-600/30">
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
            {fetched && data && data.data && data.data.length > 0 && (
              <button onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-purple-500/40 text-white hover:bg-purple-600/30 transition-all">
                <HiArrowDownTray size={18} />
                CSV
              </button>
            )}
          </div>
        </div>

        {fetched && (
          <div>
            {loading ? (
              <div className="flex items-center justify-center h-48">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500" />
              </div>
            ) : data && data.data && data.data.length > 0 ? (
              <div className="overflow-x-auto">
                <p className="text-sm text-purple-200/40 mb-4">
                  {type.charAt(0).toUpperCase() + type.slice(1)} {entity} Report
                  &nbsp;— {data.data.length} record(s)
                </p>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-purple-500/10">
                      {columns.map((col) => (
                        <th key={col} className="text-left px-4 py-3 text-sm font-medium text-purple-200/60 capitalize">
                          {col.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((row, i) => (
                      <tr key={i} className="border-b border-purple-500/5 hover:bg-white/5 transition-colors">
                        {columns.map((col) => (
                          <td key={col} className="px-4 py-3 text-sm text-purple-200/70">
                            {col.toLowerCase().includes('date') && row[col]
                              ? new Date(row[col]).toLocaleDateString()
                              : String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-purple-200/40">No records found for this period</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
