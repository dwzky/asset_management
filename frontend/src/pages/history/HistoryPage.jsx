import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { historyAPI } from "../../services/api";
import StatusBadge from "../../components/ui/StatusBadge";
import Pagination from "../../components/ui/Pagination";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const fmt = (date) => {
  if (!date) return <span className="text-emerald-500 font-medium text-xs">Masih digunakan</span>;
  try { return format(new Date(date), "dd MMM yyyy", { locale: id }); }
  catch { return date; }
};

export default function HistoryPage() {
  const [histories, setHistories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ namaUser: "", status: "" });
  const [page, setPage] = useState(1);

  const fetchHistories = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await historyAPI.getAll(params);
      setHistories(res.data.data);
      setPagination(res.data.pagination);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchHistories(); }, [fetchHistories]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">History Pemakaian</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{pagination.total} record history</p>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="🔍 Cari nama user..." value={filters.namaUser}
            onChange={e => { setFilters({ ...filters, namaUser: e.target.value }); setPage(1); }}
            className="input-field" />
          <select value={filters.status} onChange={e => { setFilters({ ...filters, status: e.target.value }); setPage(1); }} className="input-field">
            <option value="">Semua Status</option>
            <option value="ACTIVE">Masih Digunakan</option>
            <option value="RETURNED">Sudah Dikembalikan</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? <LoadingSpinner /> : histories.length === 0 ? (
          <EmptyState icon="🕐" title="Tidak ada history" description="Belum ada data pemakaian laptop" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    {["Laptop", "Nama User", "Mulai Pakai", "Pengembalian", "Status", "Aksi"].map(h => (
                      <th key={h} className="table-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {histories.map(h => (
                    <tr key={h.id} className="table-tr">
                      <td className="table-td">
                        <div className="font-medium text-slate-800 dark:text-white">{h.laptop?.merk} {h.laptop?.model}</div>
                        <div className="text-xs text-slate-400 font-mono">{h.laptop?.deviceName}</div>
                      </td>
                      <td className="table-td font-medium text-slate-700 dark:text-slate-200">{h.namaUser}</td>
                      <td className="table-td text-sm">{fmt(h.tanggalPemakaian)}</td>
                      <td className="table-td text-sm">{fmt(h.tanggalPengembalian)}</td>
                      <td className="table-td"><StatusBadge status={h.status} /></td>
                      <td className="table-td">
                        <Link to={`/laptops/${h.laptopId}`} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors font-medium">
                          Lihat Laptop
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-sm text-slate-500">{histories.length} dari {pagination.total} record</p>
              <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}