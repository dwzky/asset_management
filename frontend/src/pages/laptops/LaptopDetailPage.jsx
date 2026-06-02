import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { laptopAPI, historyAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import StatusBadge from "../../components/ui/StatusBadge";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
    <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 text-right max-w-[60%]">{value || "—"}</span>
  </div>
);

const initialHistForm = { namaUser: "", tanggalPemakaian: "", tanggalPengembalian: "", status: "ACTIVE", keterangan: "" };

export default function LaptopDetailPage() {
  const { id: laptopId } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [laptop, setLaptop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [histModalOpen, setHistModalOpen] = useState(false);
  const [editHist, setEditHist] = useState(null);
  const [histForm, setHistForm] = useState(initialHistForm);
  const [saving, setSaving] = useState(false);
  const [deleteHist, setDeleteHist] = useState(null);

  const fetchLaptop = async () => {
    try {
      const res = await laptopAPI.getById(laptopId);
      setLaptop(res.data.data);
    } catch { toast.error("Laptop tidak ditemukan"); navigate("/laptops"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLaptop(); }, [laptopId]);

  const handleOpenAddHist = () => { setEditHist(null); setHistForm(initialHistForm); setHistModalOpen(true); };
  const handleOpenEditHist = (h) => {
    setEditHist(h);
    setHistForm({
      namaUser: h.namaUser, keterangan: h.keterangan || "", status: h.status,
      tanggalPemakaian: h.tanggalPemakaian ? h.tanggalPemakaian.split("T")[0] : "",
      tanggalPengembalian: h.tanggalPengembalian ? h.tanggalPengembalian.split("T")[0] : "",
    });
    setHistModalOpen(true);
  };

  const handleHistSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...histForm, tanggalPemakaian: new Date(histForm.tanggalPemakaian).toISOString(), tanggalPengembalian: histForm.tanggalPengembalian ? new Date(histForm.tanggalPengembalian).toISOString() : null };
      if (editHist) { await historyAPI.update(editHist.id, data); toast.success("History diperbarui!"); }
      else { await historyAPI.create(laptopId, data); toast.success("History ditambahkan!"); }
      setHistModalOpen(false);
      fetchLaptop();
    } catch (err) { toast.error(err.response?.data?.message || "Gagal menyimpan"); }
    finally { setSaving(false); }
  };

  const handleDeleteHist = async () => {
    try {
      await historyAPI.delete(deleteHist.id);
      toast.success("History dihapus");
      setDeleteHist(null);
      fetchLaptop();
    } catch { toast.error("Gagal menghapus"); }
  };

  const fmt = (date) => {
    if (!date) return "Masih digunakan";
    try { return format(new Date(date), "dd MMMM yyyy", { locale: id }); }
    catch { return date; }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!laptop) return null;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link to="/laptops" className="text-sm text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">← Kembali ke Daftar</Link>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{laptop.merk} {laptop.model}</h1>
          <div className="flex items-center gap-3 mt-2">
            <StatusBadge status={laptop.status} />
            <span className="text-slate-400 text-sm font-mono">{laptop.deviceName}</span>
          </div>
        </div>
        <button onClick={handleOpenAddHist} className="btn-primary flex-shrink-0">+ Tambah History</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Laptop Info */}
        <div className="card space-y-1">
          <h2 className="font-bold text-slate-800 dark:text-white mb-3">Spesifikasi Laptop</h2>
          <InfoRow label="Merk" value={laptop.merk} />
          <InfoRow label="Model" value={laptop.model} />
          <InfoRow label="Tahun Pembelian" value={laptop.tahunPembelian} />
          <InfoRow label="Prosesor" value={laptop.prosesor} />
          <InfoRow label="RAM" value={laptop.ram} />
          <InfoRow label="SSD" value={laptop.ssd} />
          <InfoRow label="Sistem Operasi" value={laptop.sistemOperasi} />
          <InfoRow label="Device Name" value={laptop.deviceName} />
          <InfoRow label="Antivirus" value={laptop.antivirus} />
          <InfoRow label="User Saat Ini" value={laptop.userSaatIni || "—"} />
          {laptop.notes && <InfoRow label="Catatan" value={laptop.notes} />}
        </div>

        {/* History Timeline */}
        <div className="card lg:col-span-2">
          <h2 className="font-bold text-slate-800 dark:text-white mb-4">Timeline Pemakaian</h2>
          {laptop.histories.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <div className="text-4xl mb-2">🕐</div>
              <p>Belum ada history pemakaian</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-700" />
              <div className="space-y-4">
                {laptop.histories.map((h, i) => (
                  <div key={h.id} className="relative pl-10">
                    <div className={`absolute left-2.5 top-2 w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 ${h.status === "ACTIVE" ? "bg-emerald-500" : "bg-slate-400"}`} />
                    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white">{h.namaUser}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {fmt(h.tanggalPemakaian)} → {fmt(h.tanggalPengembalian)}
                          </p>
                          {h.keterangan && <p className="text-xs text-slate-400 mt-1">{h.keterangan}</p>}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${h.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-300"}`}>
                            {h.status === "ACTIVE" ? "Aktif" : "Selesai"}
                          </span>
                          <button onClick={() => handleOpenEditHist(h)} className="text-xs px-2 py-1 text-slate-400 hover:text-amber-500 transition-colors">✏️</button>
                          {isAdmin && <button onClick={() => setDeleteHist(h)} className="text-xs px-2 py-1 text-slate-400 hover:text-red-500 transition-colors">🗑️</button>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Modal */}
      <Modal isOpen={histModalOpen} onClose={() => setHistModalOpen(false)} title={editHist ? "Edit History" : "Tambah History Pemakaian"} size="md">
        <form onSubmit={handleHistSubmit} className="space-y-4">
          <div>
            <label className="label">Nama User</label>
            <input value={histForm.namaUser} onChange={e => setHistForm({ ...histForm, namaUser: e.target.value })} className="input-field" placeholder="Nama pengguna" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Tanggal Pemakaian</label>
              <input type="date" value={histForm.tanggalPemakaian} onChange={e => setHistForm({ ...histForm, tanggalPemakaian: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="label">Tanggal Pengembalian</label>
              <input type="date" value={histForm.tanggalPengembalian} onChange={e => setHistForm({ ...histForm, tanggalPengembalian: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select value={histForm.status} onChange={e => setHistForm({ ...histForm, status: e.target.value })} className="input-field">
              <option value="ACTIVE">Masih Digunakan</option>
              <option value="RETURNED">Sudah Dikembalikan</option>
            </select>
          </div>
          <div>
            <label className="label">Keterangan</label>
            <textarea value={histForm.keterangan} onChange={e => setHistForm({ ...histForm, keterangan: e.target.value })} className="input-field" rows={2} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setHistModalOpen(false)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? "Menyimpan..." : editHist ? "Update" : "Tambah"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteHist} onClose={() => setDeleteHist(null)} onConfirm={handleDeleteHist}
        title="Hapus History" message={`Hapus history pemakaian "${deleteHist?.namaUser}"?`} />
    </div>
  );
}