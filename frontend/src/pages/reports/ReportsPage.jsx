import React, { useState } from "react";
import { reportAPI } from "../../services/api";
import StatusBadge from "../../components/ui/StatusBadge";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const REPORT_TYPES = [
  { key: "assets", label: "📦 Semua Aset", desc: "Laporan seluruh laptop terdaftar" },
  { key: "active", label: "✅ Laptop Aktif", desc: "Laptop yang sedang digunakan" },
  { key: "history", label: "🕐 History Pemakaian", desc: "Riwayat penggunaan laptop" },
  { key: "byUser", label: "👤 Berdasarkan User", desc: "Laptop yang pernah dipakai user tertentu" },
];

const fmt = (date) => {
  if (!date) return "Masih digunakan";
  try { return format(new Date(date), "dd MMM yyyy", { locale: id }); } catch { return date; }
};

const exportToCSV = (data, filename) => {
  if (!data.length) return toast.error("Tidak ada data untuk diekspor");
  const headers = Object.keys(data[0]).join(",");
  const rows = data.map(row => Object.values(row).map(v => `"${v || ""}"`).join(",")).join("\n");
  const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename + ".csv"; a.click();
  toast.success("Export CSV berhasil!");
};

const printReport = (title) => {
  const printContent = document.getElementById("report-table")?.outerHTML;
  if (!printContent) return;
  const win = window.open("", "_blank");
  win.document.write(`<html><head><title>${title}</title><style>
    body { font-family: Outfit, sans-serif; padding: 20px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; font-size: 12px; }
    th { background: #f8f9fa; font-weight: 600; }
    h2 { margin-bottom: 16px; }
  </style></head><body><h2>${title}</h2>${printContent}</body></html>`);
  win.document.close(); win.print();
};

export default function ReportsPage() {
  const [activeType, setActiveType] = useState("assets");
  const [filters, setFilters] = useState({ status: "", merk: "", namaUser: "", laptopId: "", historyStatus: "", startDate: "", endDate: "" });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    setGenerated(false);
    try {
      let res;
      if (activeType === "assets") res = await reportAPI.getAllAssets({ status: filters.status, merk: filters.merk });
      else if (activeType === "active") res = await reportAPI.activeUsage();
      else if (activeType === "history") res = await reportAPI.history({ namaUser: filters.namaUser, status: filters.historyStatus, startDate: filters.startDate, endDate: filters.endDate });
      else if (activeType === "byUser") res = await reportAPI.byUser({ namaUser: filters.namaUser });
      setData(res.data.data || []);
      setGenerated(true);
    } catch { toast.error("Gagal generate laporan"); }
    finally { setLoading(false); }
  };

  const renderFilters = () => {
    if (activeType === "assets") return (
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Status</label>
          <select value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})} className="input-field">
            <option value="">Semua Status</option>
            <option value="IN_USE">Digunakan</option>
            <option value="AVAILABLE">Tersedia</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>
        <div>
          <label className="label">Merk</label>
          <input value={filters.merk} onChange={e => setFilters({...filters, merk: e.target.value})} className="input-field" placeholder="Semua merk" />
        </div>
      </div>
    );
    if (activeType === "byUser" || activeType === "history") return (
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Nama User</label>
          <input value={filters.namaUser} onChange={e => setFilters({...filters, namaUser: e.target.value})} className="input-field" placeholder="Cari nama user..." />
        </div>
        {activeType === "history" && <>
          <div>
            <label className="label">Status</label>
            <select value={filters.historyStatus} onChange={e => setFilters({...filters, historyStatus: e.target.value})} className="input-field">
              <option value="">Semua Status</option>
              <option value="ACTIVE">Masih Digunakan</option>
              <option value="RETURNED">Sudah Dikembalikan</option>
            </select>
          </div>
          <div>
            <label className="label">Dari Tanggal</label>
            <input type="date" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} className="input-field" />
          </div>
          <div>
            <label className="label">Sampai Tanggal</label>
            <input type="date" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} className="input-field" />
          </div>
        </>}
      </div>
    );
    return null;
  };

  const renderTable = () => {
    if (activeType === "assets" || activeType === "active") return (
      <table className="w-full" id="report-table">
        <thead className="bg-slate-50 dark:bg-slate-800/50">
          <tr>{["Merk", "Model", "Prosesor", "RAM", "SSD", "OS", "Antivirus", "User", "Status", "Tahun"].map(h => <th key={h} className="table-th">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map(l => (
            <tr key={l.id} className="table-tr">
              <td className="table-td font-medium">{l.merk}</td>
              <td className="table-td">{l.model}</td>
              <td className="table-td text-xs">{l.prosesor}</td>
              <td className="table-td">{l.ram}</td>
              <td className="table-td">{l.ssd}</td>
              <td className="table-td text-xs">{l.sistemOperasi}</td>
              <td className="table-td text-xs">{l.antivirus}</td>
              <td className="table-td">{l.userSaatIni || "—"}</td>
              <td className="table-td"><StatusBadge status={l.status} /></td>
              <td className="table-td">{l.tahunPembelian}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );

    if (activeType === "history" || activeType === "byUser") return (
      <table className="w-full" id="report-table">
        <thead className="bg-slate-50 dark:bg-slate-800/50">
          <tr>{["Nama User", "Laptop", "Model", "Mulai Pakai", "Dikembalikan", "Status"].map(h => <th key={h} className="table-th">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map(h => (
            <tr key={h.id} className="table-tr">
              <td className="table-td font-medium">{h.namaUser}</td>
              <td className="table-td">{h.laptop?.merk || (h.merk)}</td>
              <td className="table-td">{h.laptop?.model || h.model}</td>
              <td className="table-td">{fmt(h.tanggalPemakaian)}</td>
              <td className="table-td">{fmt(h.tanggalPengembalian)}</td>
              <td className="table-td"><StatusBadge status={h.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const getCsvData = () => {
    if (activeType === "assets" || activeType === "active") return data.map(l => ({
      Merk: l.merk, Model: l.model, Prosesor: l.prosesor, RAM: l.ram, SSD: l.ssd,
      OS: l.sistemOperasi, Antivirus: l.antivirus, "User Saat Ini": l.userSaatIni || "", Status: l.status, Tahun: l.tahunPembelian
    }));
    return data.map(h => ({
      "Nama User": h.namaUser, Merk: h.laptop?.merk || "", Model: h.laptop?.model || "",
      "Mulai Pakai": fmt(h.tanggalPemakaian), "Dikembalikan": fmt(h.tanggalPengembalian), Status: h.status
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Laporan</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Generate dan export laporan aset laptop</p>
      </div>

      {/* Report type selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {REPORT_TYPES.map(type => (
          <button key={type.key} onClick={() => { setActiveType(type.key); setGenerated(false); setData([]); }}
            className={`text-left p-4 rounded-xl border-2 transition-all ${activeType === type.key ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20" : "border-slate-200 dark:border-slate-700 hover:border-primary-300"}`}>
            <div className="text-lg mb-1">{type.label.split(" ")[0]}</div>
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">{type.label.split(" ").slice(1).join(" ")}</div>
            <div className="text-xs text-slate-400 mt-0.5">{type.desc}</div>
          </button>
        ))}
      </div>

      {/* Filters + Generate */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-slate-700 dark:text-slate-200">Filter Laporan</h2>
        {renderFilters()}
        <button onClick={generateReport} disabled={loading} className="btn-primary">
          {loading ? "Generating..." : "🔄 Generate Laporan"}
        </button>
      </div>

      {/* Results */}
      {generated && (
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <div>
              <h2 className="font-bold text-slate-800 dark:text-white">{REPORT_TYPES.find(t => t.key === activeType)?.label}</h2>
              <p className="text-sm text-slate-500">{data.length} data ditemukan</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => exportToCSV(getCsvData(), `laporan-${activeType}`)} className="btn-secondary text-sm">📊 Export CSV</button>
              <button onClick={() => printReport(REPORT_TYPES.find(t => t.key === activeType)?.label)} className="btn-secondary text-sm">🖨️ Print</button>
            </div>
          </div>
          {loading ? <LoadingSpinner /> : data.length === 0 ? (
            <EmptyState icon="📭" title="Tidak ada data" description="Coba ubah filter laporan" />
          ) : (
            <div className="overflow-x-auto">{renderTable()}</div>
          )}
        </div>
      )}
    </div>
  );
}