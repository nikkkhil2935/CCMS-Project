import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToast } from '../store/uiSlice';
import axios from 'axios';
import { SeverityBadge, StatusBadge } from '../components/shared/Badges';
import {
  Search, Filter, FileDown, ChevronLeft, ChevronRight, ArrowUpDown,
  X, Loader2, AlertOctagon, RefreshCw, PlusCircle
} from 'lucide-react';

interface Complaint {
  id: string;
  complaint_number: string;
  product_name: string | null;
  batch_number: string | null;
  customer_name: string | null;
  severity: string | null;
  complaint_category: string | null;
  status: string;
  risk_score: number | null;
  regulatory_flag: boolean;
  completeness_score: number;
  created_at: string;
}

const CATEGORIES = ['physical_defect', 'potency', 'labeling', 'contamination', 'packaging', 'other'];
const SEVERITIES = ['critical', 'major', 'minor'];
const STATUSES = ['draft', 'logged', 'under_investigation', 'capa_issued', 'closed'];
const SORT_OPTIONS = [
  { value: 'created_at', label: 'Date Logged' },
  { value: 'risk_score', label: 'Risk Score' },
  { value: 'completeness_score', label: 'Completeness' },
  { value: 'severity', label: 'Severity' },
];

export const ComplaintsListPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Filters
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [csvLoading, setCsvLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const PAGE_SIZE = 20;

  const buildParams = () => ({
    page,
    limit: PAGE_SIZE,
    severity: severity || undefined,
    status: status || undefined,
    category: category || undefined,
    batch_number: search || undefined,
    product_name: search || undefined,
    customer_name: search || undefined,
    date_from: dateFrom || undefined,
    date_to: dateTo || undefined,
    sort_by: sortBy,
    sort_dir: sortDir,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildParams();
      // For search, we try product_name first; backend handles multiple filters
      const [listRes, countRes] = await Promise.all([
        axios.get('/api/v1/complaints', { params }),
        axios.get('/api/v1/complaints/count', {
          params: {
            severity: params.severity,
            status: params.status,
            category: params.category,
            date_from: params.date_from,
            date_to: params.date_to,
            product_name: search || undefined,
            batch_number: search || undefined,
          }
        }),
      ]);
      setComplaints(listRes.data);
      setTotalCount(countRes.data.count);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Failed to load complaints.' }));
    } finally {
      setLoading(false);
    }
  }, [page, search, severity, status, category, dateFrom, dateTo, sortBy, sortDir]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleSort = (col: string) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
    setPage(1);
  };

  const clearFilters = () => {
    setSearch(''); setSeverity(''); setStatus(''); setCategory('');
    setDateFrom(''); setDateTo(''); setPage(1);
  };

  const handleExportCsv = async () => {
    setCsvLoading(true);
    try {
      const params: any = {};
      if (severity) params.severity = severity;
      if (status) params.status = status;
      if (category) params.category = category;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      if (search) params.product_name = search;

      const res = await axios.get('/api/v1/complaints/export-csv', { params, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `complaints_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      dispatch(addToast({ type: 'success', message: 'CSV exported.' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'CSV export failed.' }));
    } finally {
      setCsvLoading(false);
    }
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const hasActiveFilters = severity || status || category || dateFrom || dateTo;

  return (
    <div className="flex-1 overflow-y-auto bg-surface-base">
      <div className="max-w-7xl mx-auto px-6 py-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">All Complaints</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              {loading ? 'Loading…' : `${totalCount} complaint${totalCount !== 1 ? 's' : ''} found`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleExportCsv} disabled={csvLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition">
              {csvLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
              Export CSV
            </button>
            <button onClick={() => navigate('/complaints/new')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition">
              <PlusCircle className="w-3.5 h-3.5" /> New Complaint
            </button>
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by batch number, product, or customer…"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs font-normal focus:outline-none focus:ring-2 focus:ring-brand-400 bg-gray-50"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border transition
                ${showFilters ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}
                ${hasActiveFilters ? 'ring-2 ring-brand-300' : ''}`}>
              <Filter className="w-3.5 h-3.5" />
              Filters {hasActiveFilters && <span className="bg-white text-brand-600 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">!</span>}
            </button>
            <button onClick={load} className="p-2.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="pt-2 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              <select value={severity} onChange={e => { setSeverity(e.target.value); setPage(1); }}
                className="col-span-1 px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-400">
                <option value="">All Severities</option>
                {SEVERITIES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>

              <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
                className="col-span-1 px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-400">
                <option value="">All Statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>

              <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
                className="col-span-1 px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-400">
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>

              <div className="col-span-1 flex items-center gap-1">
                <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-400" />
              </div>
              <div className="col-span-1 flex items-center gap-1">
                <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-400" />
              </div>

              {hasActiveFilters && (
                <button onClick={clearFilters}
                  className="col-span-1 flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition">
                  <X className="w-3 h-3" /> Clear All
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sort Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-400 font-semibold">Sort by:</span>
          {SORT_OPTIONS.map(opt => (
            <button key={opt.value} onClick={() => handleSort(opt.value)}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border transition
                ${sortBy === opt.value ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
              {opt.label}
              {sortBy === opt.value && (
                <ArrowUpDown className="w-3 h-3" />
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {[
                    { label: 'Complaint #', key: 'complaint_number' },
                    { label: 'Product', key: 'product_name' },
                    { label: 'Batch', key: 'batch_number' },
                    { label: 'Category', key: 'complaint_category' },
                    { label: 'Severity', key: 'severity' },
                    { label: 'Status', key: 'status' },
                    { label: 'Risk Score', key: 'risk_score' },
                    { label: 'Date', key: 'created_at' },
                    { label: 'Action', key: '' },
                  ].map(col => (
                    <th key={col.label}
                      onClick={() => col.key && handleSort(col.key)}
                      className={`px-4 py-3 text-left font-bold text-gray-500 whitespace-nowrap
                        ${col.key ? 'cursor-pointer hover:text-gray-800' : ''}`}>
                      <div className="flex items-center gap-1">
                        {col.label}
                        {col.key && sortBy === col.key && (
                          <ArrowUpDown className="w-3 h-3 text-brand-600" />
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={9} className="text-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-brand-600 mx-auto" />
                    </td>
                  </tr>
                )}
                {!loading && complaints.length === 0 && (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-gray-400">
                      No complaints found. Try adjusting your filters.
                    </td>
                  </tr>
                )}
                {!loading && complaints.map((c, i) => (
                  <tr key={c.id}
                    className={`border-b border-gray-50 hover:bg-brand-50/30 cursor-pointer transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/30'}`}
                    onClick={() => navigate(`/complaints/${c.id}`)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-brand-600">{c.complaint_number}</span>
                        {c.regulatory_flag && <span title="Regulatory Flag"><AlertOctagon className="w-3 h-3 text-red-500" /></span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700 max-w-[130px] truncate">{c.product_name || '—'}</td>
                    <td className="px-4 py-3 font-mono text-gray-600">{c.batch_number || '—'}</td>
                    <td className="px-4 py-3 text-gray-600 capitalize">{(c.complaint_category || '—').replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3"><SeverityBadge severity={c.severity as any} /></td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3">
                      {c.risk_score != null ? (
                        <div className="flex items-center gap-2">
                          <div className="w-10 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{
                              width: `${c.risk_score}%`,
                              backgroundColor: c.risk_score >= 70 ? '#DC2626' : c.risk_score >= 40 ? '#D97706' : '#059669'
                            }} />
                          </div>
                          <span className="font-bold">{c.risk_score}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {c.created_at ? new Date(c.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : '—'}
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => navigate(`/complaints/${c.id}`)}
                        className="px-3 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg transition">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                Page {page} of {totalPages} — {totalCount} total
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                  const p = page <= 4 ? i + 1 : page - 3 + i;
                  if (p < 1 || p > totalPages) return null;
                  return (
                    <button key={p} onClick={() => setPage(p)}
                      className={`w-8 h-8 text-xs font-semibold rounded-lg transition
                        ${p === page ? 'bg-brand-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                      {p}
                    </button>
                  );
                })}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
