import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToast } from '../store/uiSlice';
import { SeverityBadge, StatusBadge } from '../components/shared/Badges';
import {
  ShieldAlert, TrendingUp, AlertTriangle, CheckCircle2, Activity,
  Search, Sparkles, Send, Loader2, ChevronRight, FileDown, RefreshCw,
  Users, AlertOctagon, Clock
} from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface DashboardData {
  kpis: {
    total_this_month: number;
    total_all_time: number;
    open: number;
    under_investigation: number;
    closed: number;
    regulatory_flags: number;
  };
  severity_chart: Array<{ day: string; critical: number; major: number; minor: number }>;
  category_chart: Array<{ name: string; value: number }>;
  weekly_trend: Array<{ week: string; complaints: number }>;
  top_products: Array<{ product: string; count: number }>;
  recent_complaints: Array<{
    id: string;
    complaint_number: string;
    product_name: string;
    batch_number: string;
    severity: string;
    status: string;
    risk_score: number;
    regulatory_flag: boolean;
    created_at: string;
  }>;
}

interface DuplicateGroup {
  batch_number: string;
  count: number;
  complaints: Array<{ id: string; number: string; product: string }>;
}

// ─── Palette ────────────────────────────────────────────────────────────────────
const DONUT_COLORS = ['#1A56DB', '#7C3AED', '#0891B2', '#D97706', '#059669', '#DC2626'];
const SEVERITY_COLORS = { critical: '#DC2626', major: '#D97706', minor: '#059669' };

// ─── KPI Card ───────────────────────────────────────────────────────────────────
const KPICard: React.FC<{
  label: string; value: number | string; icon: React.ReactNode;
  color: string; bg: string; subtitle?: string;
}> = ({ label, value, icon, color, bg, subtitle }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 p-5 flex items-start space-x-4 shadow-sm hover:shadow-md transition-shadow`}>
    <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
      <div className={color}>{icon}</div>
    </div>
    <div>
      <p className="text-2xl font-extrabold text-gray-900 leading-tight">{value}</p>
      <p className="text-xs font-semibold text-gray-500 mt-0.5">{label}</p>
      {subtitle && <p className="text-[10px] text-gray-400 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

// ─── Custom Tooltip ─────────────────────────────────────────────────────────────
const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-bold text-gray-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.fill || p.stroke }} />
          <span className="text-gray-600 capitalize">{p.dataKey}: <strong>{p.value}</strong></span>
        </div>
      ))}
    </div>
  );
};

// ─── AI Insights Panel ──────────────────────────────────────────────────────────
const AIInsightsPanel: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ columns: string[]; rows: any[]; sql: string; count: number } | null>(null);
  const [error, setError] = useState('');

  const EXAMPLES = [
    'Show all critical complaints this year',
    'Which product has the most complaints?',
    'List complaints with regulatory flag',
    'Show batches with both physical defect and potency complaints',
  ];

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await axios.post('/api/v1/analytics/nl-query', { question: q });
      setResult(res.data);
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Query failed. Try rephrasing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">AI Insights</h3>
          <p className="text-[10px] text-gray-400">Ask anything about complaints in plain English</p>
        </div>
      </div>

      {/* Example chips */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map(ex => (
          <button key={ex} onClick={() => { setQuestion(ex); ask(ex); }}
            className="text-[11px] px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-full border border-brand-200 transition font-medium">
            {ex}
          </button>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={(e) => { e.preventDefault(); ask(question); }} className="flex space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="e.g. Show me all major defects in batch BMX24602..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs font-normal focus:outline-none focus:ring-2 focus:ring-brand-400 bg-gray-50"
          />
        </div>
        <button type="submit" disabled={loading || !question.trim()}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 disabled:opacity-50 transition">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Ask
        </button>
      </form>

      {/* Error */}
      {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>}

      {/* Results */}
      {result && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 font-medium">
              <span className="font-bold text-gray-800">{result.count}</span> result{result.count !== 1 ? 's' : ''} found
            </p>
            <code className="text-[9px] text-gray-400 bg-gray-100 px-2 py-1 rounded font-mono truncate max-w-[300px]">{result.sql}</code>
          </div>
          {result.rows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50">
                    {result.columns.map(col => (
                      <th key={col} className="px-3 py-2 text-left font-bold text-gray-600 capitalize whitespace-nowrap">
                        {col.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.slice(0, 20).map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                      {result.columns.map(col => (
                        <td key={col} className="px-3 py-2 text-gray-700 whitespace-nowrap">
                          {String(row[col] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.rows.length > 20 && (
                <p className="text-center text-[10px] text-gray-400 py-2">Showing first 20 of {result.rows.length} results</p>
              )}
            </div>
          )}
          {result.rows.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-4">No records found for this query.</p>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Duplicates Banner ───────────────────────────────────────────────────────────
const DuplicatesBanner: React.FC<{ groups: DuplicateGroup[]; onViewPair: (g: DuplicateGroup) => void }> = ({ groups, onViewPair }) => {
  if (!groups.length) return null;
  return (
    <div className="space-y-2">
      {groups.map(g => (
        <div key={g.batch_number}
          className="flex items-center justify-between bg-amber-50 border border-amber-200 px-4 py-3 rounded-xl">
          <div className="flex items-center space-x-2 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-amber-900 font-semibold">
              {g.count} complaints share batch <code className="font-mono bg-amber-100 px-1 rounded">{g.batch_number}</code>
              {' '}— review for possible consolidation
            </span>
          </div>
          <button
            onClick={() => onViewPair(g)}
            className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 shrink-0 ml-3">
            Review <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

// ─── Duplicate Compare Modal ─────────────────────────────────────────────────────
const DuplicateModal: React.FC<{ group: DuplicateGroup; onClose: () => void }> = ({ group, onClose }) => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
      const results = await Promise.all(
        group.complaints.map(c => axios.get(`/api/v1/complaints/${c.id}`).then(r => r.data).catch(() => null))
      );
      setComplaints(results.filter(Boolean));
    };
    fetchAll();
  }, [group]);

  const fields = ['complaint_number', 'product_name', 'batch_number', 'severity', 'status', 'complaint_category', 'complaint_description', 'date_received', 'customer_name'];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">Potential Duplicate Complaints</h2>
            <p className="text-xs text-gray-500 mt-0.5">Batch: <code className="font-mono font-bold">{group.batch_number}</code> — {group.count} complaints</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl font-bold px-2">✕</button>
        </div>
        <div className="flex-1 overflow-auto p-6">
          {complaints.length === 0 ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 text-left text-gray-500 font-bold border border-gray-100 w-32">Field</th>
                    {complaints.map((c, i) => (
                      <th key={i} className="px-3 py-2 text-left border border-gray-100">
                        <div className="font-mono font-bold text-brand-600">{c.complaint_number}</div>
                        <div className="text-gray-400 font-normal">{new Date(c.created_at).toLocaleDateString()}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fields.map(field => (
                    <tr key={field} className="even:bg-gray-50/50">
                      <td className="px-3 py-2 font-semibold text-gray-500 border border-gray-100 capitalize">
                        {field.replace(/_/g, ' ')}
                      </td>
                      {complaints.map((c, i) => {
                        const val = c[field];
                        const allVals = complaints.map(x => String(x[field] ?? ''));
                        const isDiff = new Set(allVals).size > 1;
                        return (
                          <td key={i} className={`px-3 py-2 border border-gray-100 ${isDiff ? 'bg-amber-50 text-amber-900 font-semibold' : 'text-gray-700'}`}>
                            {field === 'severity' ? <SeverityBadge severity={val} /> :
                              field === 'status' ? <StatusBadge status={val} /> :
                                String(val ?? '—').slice(0, 100)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
          {complaints.map(c => (
            <button key={c.id}
              onClick={() => { navigate(`/complaints/${c.id}`); onClose(); }}
              className="px-4 py-2 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg transition">
              Open {c.complaint_number}
            </button>
          ))}
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Close</button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────────
export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [data, setData] = useState<DashboardData | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDup, setSelectedDup] = useState<DuplicateGroup | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [dashRes, dupRes] = await Promise.all([
        axios.get('/api/v1/analytics/dashboard'),
        axios.get('/api/v1/analytics/duplicates'),
      ]);
      setData(dashRes.data);
      setDuplicates(dupRes.data.duplicate_groups || []);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Failed to load dashboard data.' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface-base">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center">
            <Activity className="w-6 h-6 text-white animate-pulse" />
          </div>
          <p className="text-sm font-semibold text-gray-500">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (!data) return null;
  const { kpis, severity_chart, category_chart, weekly_trend, top_products, recent_complaints } = data;

  return (
    <div className="flex-1 overflow-y-auto bg-surface-base">
      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">

        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Complaint Dashboard</h1>
            <p className="text-xs text-gray-500 mt-0.5">21 CFR Part 211 — Real-time QA Overview</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition shadow-sm">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button onClick={() => navigate('/complaints/new')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition shadow-sm">
              + New Complaint
            </button>
          </div>
        </div>

        {/* Duplicates Banner */}
        {duplicates.length > 0 && (
          <DuplicatesBanner groups={duplicates} onViewPair={setSelectedDup} />
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <KPICard label="This Month" value={kpis.total_this_month} icon={<TrendingUp className="w-5 h-5" />} color="text-brand-600" bg="bg-brand-50" subtitle="complaints logged" />
          <KPICard label="Total All Time" value={kpis.total_all_time} icon={<Activity className="w-5 h-5" />} color="text-purple-600" bg="bg-purple-50" />
          <KPICard label="Open" value={kpis.open} icon={<Clock className="w-5 h-5" />} color="text-amber-600" bg="bg-amber-50" subtitle="requires action" />
          <KPICard label="Under Investigation" value={kpis.under_investigation} icon={<Users className="w-5 h-5" />} color="text-blue-600" bg="bg-blue-50" />
          <KPICard label="Closed" value={kpis.closed} icon={<CheckCircle2 className="w-5 h-5" />} color="text-emerald-600" bg="bg-emerald-50" />
          <KPICard label="Regulatory Flags" value={kpis.regulatory_flags} icon={<AlertOctagon className="w-5 h-5" />} color="text-red-600" bg="bg-red-50" subtitle="⚠ review required" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Bar: Severity by day */}
          <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-1">Complaints by Severity</h3>
            <p className="text-[10px] text-gray-400 mb-4">Last 30 days</p>
            {severity_chart.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={severity_chart} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={v => v.slice(5)} />
                  <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="critical" fill={SEVERITY_COLORS.critical} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="major" fill={SEVERITY_COLORS.major} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="minor" fill={SEVERITY_COLORS.minor} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-gray-400">No data in last 30 days</div>
            )}
          </div>

          {/* Donut: Category */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-1">By Category</h3>
            <p className="text-[10px] text-gray-400 mb-4">All time</p>
            {category_chart.length > 0 ? (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={category_chart} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                      paddingAngle={3} dataKey="value">
                      {category_chart.map((_, i) => (
                        <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: any, name: any) => [val, name]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="w-full space-y-1 mt-2">
                  {category_chart.slice(0, 5).map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                        <span className="text-gray-600 truncate max-w-[120px]">{item.name}</span>
                      </div>
                      <span className="font-bold text-gray-800">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-gray-400">No category data</div>
            )}
          </div>
        </div>

        {/* Line + Top Products */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Line: Weekly trend */}
          <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-1">Weekly Complaint Volume</h3>
            <p className="text-[10px] text-gray-400 mb-4">Last 12 weeks</p>
            {weekly_trend.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={weekly_trend} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="complaints" stroke="#1A56DB" strokeWidth={2.5}
                    dot={{ fill: '#1A56DB', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-gray-400">Not enough data for trend</div>
            )}
          </div>

          {/* Top 5 products */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Top Products by Complaints</h3>
            {top_products.length > 0 ? (
              <div className="space-y-3">
                {top_products.map((p, i) => (
                  <div key={p.product} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-gray-700 truncate">{p.product}</span>
                      <span className="font-bold text-gray-900 ml-2">{p.count}</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(p.count / (top_products[0]?.count || 1)) * 100}%`,
                          backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length]
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-32 flex items-center justify-center text-xs text-gray-400">No product data</div>
            )}
          </div>
        </div>

        {/* Recent Complaints Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900">Recent Complaints</h3>
            <button onClick={() => navigate('/complaints')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Complaint #', 'Product', 'Batch', 'Severity', 'Status', 'Risk Score', 'Date', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-bold text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent_complaints.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-gray-400">No complaints logged yet.</td>
                  </tr>
                )}
                {recent_complaints.map((c, i) => (
                  <tr key={c.id} className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/30'}`}>
                    <td className="px-4 py-3 font-mono font-bold text-brand-600">{c.complaint_number}</td>
                    <td className="px-4 py-3 text-gray-700 max-w-[120px] truncate">{c.product_name || '—'}</td>
                    <td className="px-4 py-3 font-mono text-gray-600">{c.batch_number || '—'}</td>
                    <td className="px-4 py-3"><SeverityBadge severity={c.severity as any} /></td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3">
                      {c.risk_score != null ? (
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{
                              width: `${c.risk_score}%`,
                              backgroundColor: c.risk_score >= 70 ? '#DC2626' : c.risk_score >= 40 ? '#D97706' : '#059669'
                            }} />
                          </div>
                          <span className="font-bold text-gray-700">{c.risk_score}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {c.created_at ? new Date(c.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => navigate(`/complaints/${c.id}`)}
                        className="px-3 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg transition">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insights */}
        <AIInsightsPanel />
      </div>

      {/* Duplicate comparison modal */}
      {selectedDup && <DuplicateModal group={selectedDup} onClose={() => setSelectedDup(null)} />}
    </div>
  );
};
