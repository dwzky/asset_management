import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import { laptopAPI } from "../../services/api";

const EXPECTED_HEADERS = [
  "Tahun Pembelian", "Bulan pembelian", "Merk", "Model", 
  "Prosesor", "RAM", "SSD", "OS", "Antivirus", "User Saat Ini", "Status"
];

export default function ExcelUploadModal({ isOpen, onClose, onRefresh }) {
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const ext = droppedFile.name.split(".").pop().toLowerCase();
      if (ext === "xlsx" || ext === "xls") {
        processFile(droppedFile);
      } else {
        toast.error("Format berkas harus Excel (.xlsx atau .xls)");
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile) => {
    setFile(selectedFile);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Read sheet rows as 2D array
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        if (rows.length < 2) {
          toast.error("Berkas Excel kosong atau tidak memiliki baris data.");
          resetFile();
          return;
        }

        // Parse headers (row 0)
        const fileHeaders = rows[0].map(h => h ? h.toString().trim() : "");
        
        // Map data rows
        const mapped = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0 || row.every(cell => cell === undefined || cell === null || cell === "")) {
            continue; // Skip empty rows
          }

          // Map either by matching header names or by index
          const getVal = (headerName, index) => {
            const headerIdx = fileHeaders.findIndex(
              h => h.toLowerCase() === headerName.toLowerCase()
            );
            const val = headerIdx !== -1 ? row[headerIdx] : row[index];
            return val !== undefined && val !== null ? val.toString().trim() : "";
          };

          // Validations and mapping
          const tahunPembelianRaw = getVal("Tahun Pembelian", 0);
          const tahunPembelian = parseInt(tahunPembelianRaw) || new Date().getFullYear();
          
          const bulanPembelianRaw = getVal("Bulan pembelian", 1);
          const bulanPembelian = parseInt(bulanPembelianRaw) || 1;

          const merk = getVal("Merk", 2);
          const model = getVal("Model", 3);
          const prosesor = getVal("Prosesor", 4);
          const ram = getVal("RAM", 5);
          const ssd = getVal("SSD", 6);
          const os = getVal("OS", 7);
          const antivirus = getVal("Antivirus", 8);
          const userSaatIni = getVal("User Saat Ini", 9);
          
          const statusRaw = getVal("Status", 10).toUpperCase();
          let status = "AVAILABLE";
          if (statusRaw === "IN_USE" || statusRaw === "DIGUNAKAN" || statusRaw === "IN USE") {
            status = "IN_USE";
          } else if (statusRaw === "MAINTENANCE" || statusRaw === "PERBAIKAN") {
            status = "MAINTENANCE";
          } else if (statusRaw === "AVAILABLE" || statusRaw === "TERSEDIA") {
            status = "AVAILABLE";
          } else if (userSaatIni !== "") {
            status = "IN_USE"; // Default to IN_USE if there is an active user
          }

          // Device name mapping (auto-generate if empty based on brand + model)
          let deviceName = getVal("Device Name", -1);
          if (!deviceName) {
            deviceName = `${merk.replace(/\s+/g, "")}-${model.replace(/\s+/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`.toUpperCase();
          }

          const isValid = merk !== "" && model !== "";

          mapped.push({
            tahunPembelian,
            bulanPembelian,
            merk,
            model,
            prosesor,
            ram,
            ssd,
            sistemOperasi: os,
            deviceName,
            antivirus,
            userSaatIni: userSaatIni || null,
            status,
            notes: "Diimpor melalui upload Excel",
            isValid,
            rowNum: i + 1
          });
        }

        setParsedData(mapped);
        toast.success(`Berhasil memuat ${mapped.length} baris data.`);
      } catch (err) {
        console.error(err);
        toast.error("Gagal membaca berkas Excel. Pastikan berkas tidak rusak.");
        resetFile();
      }
    };

    reader.readAsArrayBuffer(selectedFile);
  };

  const resetFile = () => {
    setFile(null);
    setParsedData([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadTemplate = () => {
    try {
      const headers = [EXPECTED_HEADERS];
      const sampleRows = [
        [2025, 6, "Dell", "Latitude 3320", "Intel Core i7-1165G7", "8GB", "512GB", "Windows 11", "Kaspersky", "Septian", "IN_USE"],
        [2024, 3, "Lenovo", "V14 G2 ITL", "Intel Core i5-1135G7", "16GB", "512GB", "Windows 11", "Kaspersky", "Ferry", "IN_USE"],
        [2025, 1, "Apple", "MacBook Air M2", "Apple M2 8-Core", "8GB", "256GB", "macOS Sonoma", "", "", "AVAILABLE"]
      ];

      const worksheet = XLSX.utils.aoa_to_sheet([...headers, ...sampleRows]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
      XLSX.writeFile(workbook, "Template_Import_Laptop.xlsx");
      toast.success("Template berhasil diunduh");
    } catch (err) {
      toast.error("Gagal mengunduh template");
    }
  };

  const handleUploadSubmit = async () => {
    const validData = parsedData.filter(d => d.isValid);
    if (validData.length === 0) {
      toast.error("Tidak ada data valid untuk diimpor.");
      return;
    }

    setLoading(true);
    try {
      // Remove local client-only validation flags before sending
      const payload = validData.map(({ isValid, rowNum, ...rest }) => rest);
      const res = await laptopAPI.bulkCreate(payload);
      toast.success(res.data.message || "Data berhasil diimpor!");
      onRefresh();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal mengimpor data ke server.");
    } finally {
      setLoading(false);
    }
  };

  const invalidCount = parsedData.filter(d => !d.isValid).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 animate-slide-in max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white text-lg">Import Data Laptop via Excel</h3>
            <p className="text-xs text-slate-400 mt-0.5">Unggah berkas spreadsheet Anda untuk menambahkan aset laptop secara massal</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">✕</button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {!file ? (
            /* Drag & Drop Area */
            <div
              className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all ${
                dragActive 
                  ? "border-primary-500 bg-primary-50/30 dark:bg-primary-950/10" 
                  : "border-slate-200 dark:border-slate-700 hover:border-primary-400 dark:hover:border-slate-600"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="w-16 h-16 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-500 flex items-center justify-center mb-4 text-3xl">
                📥
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Tarik & letakkan berkas Excel di sini
              </p>
              <p className="text-slate-400 text-xs mb-6 text-center">
                Mendukung format berkas .xlsx atau .xls
              </p>
              
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary"
                >
                  Pilih Berkas
                </button>
                <button
                  onClick={downloadTemplate}
                  className="btn-secondary"
                >
                  📥 Unduh Template Contoh
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          ) : (
            /* File Preview & Actions */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-slate-700/30 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xl font-bold">
                    📊
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 dark:text-white text-sm truncate max-w-[250px] md:max-w-md">
                      {file.name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {(file.size / 1024).toFixed(1)} KB · {parsedData.length} baris ditemukan
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={resetFile} className="btn-secondary text-xs px-3 py-1.5">
                    Ganti File
                  </button>
                </div>
              </div>

              {/* Status Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/10 p-3 rounded-xl border border-blue-100/50 dark:border-blue-900/20 text-center">
                  <p className="text-xs text-blue-500 font-medium">Total Baris</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{parsedData.length}</p>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-900/10 p-3 rounded-xl border border-emerald-100/50 dark:border-emerald-900/20 text-center">
                  <p className="text-xs text-emerald-500 font-medium">Siap Diimpor</p>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    {parsedData.filter(d => d.isValid).length}
                  </p>
                </div>
                <div className="bg-amber-50 dark:bg-amber-900/10 p-3 rounded-xl border border-amber-100/50 dark:border-amber-900/20 text-center">
                  <p className="text-xs text-amber-500 font-medium">Tidak Valid</p>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{invalidCount}</p>
                </div>
              </div>

              {/* Validation Warning Alert */}
              {invalidCount > 0 && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400 text-xs flex items-center gap-2">
                  <span>⚠️</span>
                  <span>Ada <strong>{invalidCount} baris</strong> yang tidak memiliki Merk atau Model. Baris ini otomatis akan dilewati saat pengunggahan.</span>
                </div>
              )}

              {/* Preview Table */}
              <div className="border border-slate-100 dark:border-slate-700 rounded-xl overflow-hidden max-h-[40vh] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 sticky top-0 border-b border-slate-100 dark:border-slate-700">
                    <tr>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Baris</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Tahun / Bulan</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Merk / Model</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Spesifikasi</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Sistem Operasi</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Antivirus</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">User</th>
                      <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                    {parsedData.map((row, idx) => (
                      <tr 
                        key={idx} 
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors ${
                          !row.isValid ? "bg-red-50/30 dark:bg-red-950/10 text-red-500" : ""
                        }`}
                      >
                        <td className="px-4 py-2.5 text-xs font-mono text-slate-400">
                          #{row.rowNum}
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          {row.tahunPembelian} · {row.bulanPembelian}
                        </td>
                        <td className="px-4 py-2.5 text-xs font-semibold">
                          {!row.isValid ? (
                            <span className="flex items-center gap-1 text-red-500">
                              ❌ {row.merk || "Tanpa Merk"} {row.model || "Tanpa Model"}
                            </span>
                          ) : (
                            `${row.merk} ${row.model}`
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-xs space-y-0.5">
                          <span className="text-slate-500 dark:text-slate-400">{row.prosesor || "-"}</span>
                          <span className="text-slate-400"> · {row.ram || "-"} / {row.ssd || "-"}</span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                          {row.sistemOperasi || "-"}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                          {row.antivirus || "-"}
                        </td>
                        <td className="px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                          {row.userSaatIni || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          {row.status === "IN_USE" && (
                            <span className="badge-in-use">Digunakan</span>
                          )}
                          {row.status === "AVAILABLE" && (
                            <span className="badge-available">Tersedia</span>
                          )}
                          {row.status === "MAINTENANCE" && (
                            <span className="badge-maintenance">Maintenance</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 rounded-b-2xl">
          <button onClick={onClose} disabled={loading} className="btn-secondary">
            Batal
          </button>
          {file && (
            <button
              onClick={handleUploadSubmit}
              disabled={loading || parsedData.filter(d => d.isValid).length === 0}
              className="btn-primary"
            >
              {loading ? "Mengimpor..." : `Import ${parsedData.filter(d => d.isValid).length} Laptop`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
