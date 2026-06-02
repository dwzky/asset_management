import React, { useState, useEffect } from "react";
import { userAPI, authAPI } from "../../services/api";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModal, setAddModal] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [addForm, setAddForm] = useState({ name: "", email: "", password: "", roleId: 2 });
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      const [usersRes, rolesRes] = await Promise.all([userAPI.getAll(), userAPI.getRoles()]);
      setUsers(usersRes.data.data);
      setRoles(rolesRes.data.data);
    } catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.register(addForm);
      toast.success("User berhasil ditambahkan!");
      setAddModal(false);
      setAddForm({ name: "", email: "", password: "", roleId: 2 });
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || "Gagal menambah user"); }
    finally { setSaving(false); }
  };

  const handleToggleActive = async (user) => {
    try {
      await userAPI.update(user.id, { ...user, isActive: !user.isActive, roleId: user.roleId });
      toast.success(`User ${user.isActive ? "dinonaktifkan" : "diaktifkan"}`);
      fetchUsers();
    } catch { toast.error("Gagal update user"); }
  };

  const handleDelete = async () => {
    try {
      await userAPI.delete(deleteUser.id);
      toast.success("User dihapus");
      setDeleteUser(null);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || "Gagal menghapus"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Manajemen User</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{users.length} user terdaftar</p>
        </div>
        <button onClick={() => setAddModal(true)} className="btn-primary">+ Tambah User</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? <div className="p-8 text-center text-slate-400">Memuat...</div> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  {["Nama", "Email", "Role", "Status", "Bergabung", "Aksi"].map(h => <th key={h} className="table-th">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="table-tr">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">{u.name.charAt(0)}</div>
                        <span className="font-medium text-slate-800 dark:text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="table-td">{u.email}</td>
                    <td className="table-td">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.role?.name === "ADMIN" ? "bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400" : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}>
                        {u.role?.name}
                      </span>
                    </td>
                    <td className="table-td">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.isActive ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
                        {u.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="table-td text-sm">{new Date(u.createdAt).toLocaleDateString("id-ID")}</td>
                    <td className="table-td">
                      {u.id !== currentUser?.id && (
                        <div className="flex gap-2">
                          <button onClick={() => handleToggleActive(u)} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-amber-50 hover:text-amber-600 transition-colors font-medium">
                            {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                          <button onClick={() => setDeleteUser(u)} className="text-xs px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-500 hover:bg-red-100 transition-colors font-medium">Hapus</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Tambah User Baru">
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="label">Nama Lengkap</label>
            <input value={addForm.name} onChange={e => setAddForm({...addForm, name: e.target.value})} className="input-field" required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={addForm.email} onChange={e => setAddForm({...addForm, email: e.target.value})} className="input-field" required />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" value={addForm.password} onChange={e => setAddForm({...addForm, password: e.target.value})} className="input-field" required minLength={6} />
          </div>
          <div>
            <label className="label">Role</label>
            <select value={addForm.roleId} onChange={e => setAddForm({...addForm, roleId: parseInt(e.target.value)})} className="input-field">
              {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setAddModal(false)} className="btn-secondary">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? "Menyimpan..." : "Tambah User"}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteUser} onClose={() => setDeleteUser(null)} onConfirm={handleDelete}
        title="Hapus User" message={`Hapus user "${deleteUser?.name}"? Tindakan ini tidak bisa dibatalkan.`} />
    </div>
  );
}