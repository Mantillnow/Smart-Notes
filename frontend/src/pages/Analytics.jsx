import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const API = '/api';
const CHART_COLORS = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#5856D6', '#FFCC02', '#00C7BE'];

const Analytics = () => {
  const { token } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`${API}/notes/analytics`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setData).catch(() => {});
  }, [token]);

  if (!data) return <div className="page"><div className="loading-state"><div className="loading-spinner"></div></div></div>;

  const stats = [
    { label: 'Notes', value: data.totalNotes, icon: '📝' },
    { label: 'Words', value: data.totalWords, icon: '✍️' },
    { label: 'Tags', value: data.uniqueTags, icon: '🏷️' },
    { label: 'Avg Words', value: data.avgWordsPerNote, icon: '📊' },
    { label: 'Pinned', value: data.pinnedCount, icon: '📌' },
  ];

  const statusData = Object.entries(data.statusCounts || {})
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: k === 'none' ? 'Uncategorized' : k, value: v }));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Insights about your notes</p>
        </div>
      </div>

      <div className="stats-row">
        {stats.map((s, i) => (
          <div key={i} className="stat-tile">
            <span className="stat-tile-icon">{s.icon}</span>
            <div>
              <div className="stat-tile-value">{s.value}</div>
              <div className="stat-tile-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="analytics-panels">
        <div className="panel">
          <h3 className="panel-title">Notes Over Time</h3>
          {data.weeklyData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" tick={{ fill: '#86868b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#86868b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#2c2c2e', border: '1px solid #3a3a3c', borderRadius: 10, fontSize: 13 }} />
                <Bar dataKey="count" fill="#007AFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="placeholder-text">No data yet</p>}
        </div>

        <div className="panel">
          <h3 className="panel-title">Status Breakdown</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value"
                  stroke="none" paddingAngle={3}>
                  {statusData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#2c2c2e', border: '1px solid #3a3a3c', borderRadius: 10, fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="placeholder-text">No data yet</p>}
          <div className="legend-row">
            {statusData.map((s, i) => (
              <span key={i} className="legend-item">
                <span className="legend-dot" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {s.name}: {s.value}
              </span>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3 className="panel-title">Tag Cloud</h3>
          {data.tagFrequency?.length > 0 ? (
            <div className="tag-cloud">
              {data.tagFrequency.map((t, i) => (
                <span key={i} className="tag-cloud-item" style={{
                  fontSize: Math.max(14, Math.min(32, 14 + t.count * 6)),
                  color: CHART_COLORS[i % CHART_COLORS.length]
                }}>#{t._id}</span>
              ))}
            </div>
          ) : <p className="placeholder-text">No tags yet</p>}
        </div>

        <div className="panel">
          <h3 className="panel-title">Activity by Hour</h3>
          <div className="heatmap-grid">
            {Array.from({ length: 24 }, (_, h) => {
              const entry = data.hourlyActivity?.find(a => a._id === h);
              const count = entry?.count || 0;
              const intensity = count > 0 ? Math.min(1, count / 5) : 0;
              return (
                <div key={h} className="heatmap-cell" style={{
                  background: count > 0 ? `rgba(0, 122, 255, ${0.15 + intensity * 0.6})` : 'rgba(255,255,255,0.03)'
                }}>
                  <span className="heatmap-hour">{h}</span>
                  {count > 0 && <span className="heatmap-count">{count}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
