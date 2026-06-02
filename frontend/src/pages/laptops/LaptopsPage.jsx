import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { laptopAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import StatusBadge from "../../components/ui/StatusBadge";
import Pagination from "../../components/ui/Pagination";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import toast from "react-hot-toast";
import ExcelUploadModal from "../../components/ui/ExcelUploadModal";


const MERKS = ["Lenovo", "Dell", "Apple", "HP", "Asus", "Microsoft", "Acer", "Samsung"];
const STATUS_OPTIONS = [{ value: "IN_USE", label: "Digunakan" }, { value: "AVAILABLE", label: "Tersedia" }, { value: "MAINTENANCE", label: "Maintenance" }];

const initialForm = {
  tahunPembelian: new Date().getFullYear(), bulanPembelian: new Date().getMonth() + 1, merk: "", model: "", prosesor: "",
  ram: "", ssd: "", sistemOperasi: "", deviceName: "", antivirus: "", userSaatIni: "", status: "AVAILABLE", notes: ""
};

const BULAN = [
  { value: 1, label: "Januari" }, { value: 2, label: "Februari" },
  { value: 3, label: "Maret" }, { value: 4, label: "April" },
  { value: 5, label: "Mei" }, { value: 6, label: "Juni" },
  { value: 7, label: "Juli" }, { value: 8, label: "Agustus" },
  { value: 9, label: "September" }, { value: 10, label: "Oktober" },
  { value: 11, label: "November" }, { value: 12, label: "Desember" },
];


function LaptopForm({ form, setForm, onSubmit, loading, isEdit }) {
  const field = (label, key, type = "text", opts = {}) => (
    <div>
      <label className="label">{label}</label>
      {opts.options ? (
        <select value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="input-field">
          <option value="">-- Pilih {label} --</option>
          {opts.options.map(o => <option key={typeof o === "string" ? o : o.value} value={typeof o === "string" ? o : o.value}>{typeof o === "string" ? o : o.label}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="input-field" placeholder={opts.placeholder || ""} />
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {field("Tahun Pembelian", "tahunPembelian", "number")}
{/* ← TAMBAHKAN BLOK INI */}
  <div>
    <label className="label">Bulan Pembelian</label>
    <select
      value={form.bulanPembelian}
      onChange={e => setForm({ ...form, bulanPembelian: e.target.value })}
      className="input-field"
    >
      {BULAN.map(b => (
        <option key={b.value} value={b.value}>{b.label}</option>
      ))}
    </select>
  </div>
  {/* ← SAMPAI SINI */}
        {field("Merk", "merk", "text", { options: MERKS })}
        {field("Model Laptop", "model")}
        {field("Prosesor", "prosesor")}
        {field("RAM", "ram", "text", { placeholder: "16GB" })}
        {field("SSD", "ssd", "text", { placeholder: "512GB" })}
        {field("Sistem Operasi", "sistemOperasi", "text", { options: ["Windows 10", "Windows 11", "macOS Ventura", "macOS Sonoma", "Ubuntu 22.04", "Chrome OS"] })}
        {field("Device Name", "deviceName")}
        {field("Antivirus", "antivirus", "text", { options: ["Kaspersky", "Windows Defender", "Avast", "ESET", "Malwarebytes", "McAfee", "Norton"] })}
        {field("User Saat Ini", "userSaatIni")}
        {field("Status", "status", "text", { options: STATUS_OPTIONS })}
      </div>
      <div>
        <label className="label">Catatan</label>
        <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="input-field" rows={2} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Menyimpan..." : isEdit ? "Update Laptop" : "Tambah Laptop"}
        </button>
      </div>
    </form>
  );
}

export default function LaptopsPage() {
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [laptops, setLaptops] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", merk: "", status: searchParams.get("status") || "", tahunPembelian: "" });
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const fetchLaptops = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await laptopAPI.getAll(params);
      setLaptops(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchLaptops(); }, [fetchLaptops]);

  const handleOpenAdd = () => { setEditItem(null); setForm(initialForm); setModalOpen(true); };
  const handleOpenEdit = (item) => { setEditItem(item); setForm({ ...item, tahunPembelian: item.tahunPembelian, notes: item.notes || "" }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...form, tahunPembelian: parseInt(form.tahunPembelian), userSaatIni: form.userSaatIni || null };
      if (editItem) { await laptopAPI.update(editItem.id, data); toast.success("Laptop berhasil diperbarui!"); }
      else { await laptopAPI.create(data); toast.success("Laptop berhasil ditambahkan!"); }
      setModalOpen(false);
      fetchLaptops();
    } catch (err) { toast.error(err.response?.data?.message || "Gagal menyimpan"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await laptopAPI.delete(deleteItem.id);
      toast.success("Laptop berhasil dihapus");
      setDeleteItem(null);
      fetchLaptops();
    } catch (err) { toast.error("Gagal menghapus"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Asset Laptop</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{pagination.total} unit terdaftar</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button onClick={() => setUploadModalOpen(true)} className="btn-secondary">
            📊 Import Excel
          </button>
          <button onClick={handleOpenAdd} className="btn-primary">
            + Tambah Laptop
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <input placeholder="🔍 Cari laptop..." value={filters.search}
            onChange={e => { setFilters({ ...filters, search: e.target.value }); setPage(1); }}
            className="input-field col-span-2 lg:col-span-1" />
          <select value={filters.merk} onChange={e => { setFilters({ ...filters, merk: e.target.value }); setPage(1); }} className="input-field">
            <option value="">Semua Merk</option>
            {MERKS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filters.status} onChange={e => { setFilters({ ...filters, status: e.target.value }); setPage(1); }} className="input-field">
            <option value="">Semua Status</option>
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <input type="number" placeholder="Tahun pembelian" value={filters.tahunPembelian}
            onChange={e => { setFilters({ ...filters, tahunPembelian: e.target.value }); setPage(1); }}
            className="input-field" min="2015" max="2030" />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? <LoadingSpinner /> : laptops.length === 0 ? (
          <EmptyState icon="💻" title="Belum ada data laptop" description="Tambahkan laptop pertama Anda"
            action={<button onClick={handleOpenAdd} className="btn-primary">+ Tambah Laptop</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    {["Merk / Model", "Device Name", "Spesifikasi", "OS / Antivirus", "User Saat Ini", "Status", "Aksi"].map(h => (
                      <th key={h} className="table-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {laptops.map(laptop => (
                    <tr key={laptop.id} className="table-tr">
                      <td className="table-td">
                        <div className="font-semibold text-slate-800 dark:text-white">{laptop.merk}</div>
                        <div className="text-xs text-slate-400">{laptop.model} · {laptop.tahunPembelian}</div>
                      </td>
                      <td className="table-td font-mono text-xs">{laptop.deviceName}</td>
                      <td className="table-td">
                        <div className="text-xs space-y-0.5">
                          <div>💾 {laptop.ram} RAM</div>
                          <div>🖥️ {laptop.ssd} SSD</div>
                          <div className="text-slate-400">{laptop.prosesor}</div>
                        </div>
                      </td>
                      <td className="table-td">
                        <div className="text-xs space-y-0.5">
                          <div>{laptop.sistemOperasi}</div>
                          <div className="text-slate-400">{laptop.antivirus}</div>
                        </div>
                      </td>
                      <td className="table-td">
                        {laptop.userSaatIni ? (
                          <span className="font-medium text-slate-700 dark:text-slate-200">{laptop.userSaatIni}</span>
                        ) : <span className="text-slate-400 text-xs">—</span>}
                      </td>
                      <td className="table-td"><StatusBadge status={laptop.status} /></td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <Link to={`/laptops/${laptop.id}`} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium">Detail</Link>
                          <button onClick={() => handleOpenEdit(laptop)} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-600 dark:text-slate-300 hover:text-amber-600 transition-colors font-medium">Edit</button>
                          {isAdmin && <button onClick={() => setDeleteItem(laptop)} className="text-xs px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors font-medium">Hapus</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Menampilkan {laptops.length} dari {pagination.total} data
              </p>
              <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Laptop" : "Tambah Laptop Baru"} size="lg">
        <LaptopForm form={form} setForm={setForm} onSubmit={handleSubmit} loading={saving} isEdit={!!editItem} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog isOpen={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={handleDelete}
        title="Hapus Laptop" message={`Yakin ingin menghapus laptop "${deleteItem?.merk} ${deleteItem?.model}"? Semua history pemakaian akan ikut terhapus.`} />

      {/* Excel Upload Modal */}
      <ExcelUploadModal isOpen={uploadModalOpen} onClose={() => setUploadModalOpen(false)} onRefresh={fetchLaptops} />
    </div>
  );
}