import React, { useEffect, useState } from "react";
import axios from "axios";
import useSWR from "swr";
import {
  API_BASE_URL,
  fetcher,
  formatTanggal,
  getStatusKadaluarsa,
} from "../constants/obatOptions";
import { useToast } from "../context/ToastContext";

const BatchModal = ({ obat, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [nomorBatch, setNomorBatch] = useState("");
  const [stok, setStok] = useState("");
  const [tanggalExp, setTanggalExp] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    data: batches,
    isLoading,
    mutate,
  } = useSWR(obat ? `${API_BASE_URL}/${obat.id}/batches` : null, fetcher);

  useEffect(() => {
    if (!obat) return;
    setNomorBatch("");
    setStok("");
    setTanggalExp("");
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [obat, onClose]);

  if (!obat) return null;

  const handleAddBatch = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/${obat.id}/batches`, {
        nomor_batch: nomorBatch,
        stok: Number(stok),
        tanggal_kadaluarsa: tanggalExp,
      });
      showToast(`Batch ${nomorBatch} berhasil ditambahkan`);
      setNomorBatch("");
      setStok("");
      setTanggalExp("");
      mutate();
      onSuccess();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menambahkan batch baru.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="batch-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-emerald-100 bg-emerald-50/80 px-6 py-4">
          <div>
            <h2 id="batch-modal-title" className="text-lg font-bold text-slate-800">
              Kelola Multi-Batch (FEFO)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">{obat.nama_obat}</span>{" "}
              ({obat.kode_obat}) • Total Stok:{" "}
              <span className="font-semibold text-emerald-700">
                {obat.stok} {obat.satuan}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-6">
          {/* Daftar Batch */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Daftar Batch (Urutan FEFO — Tercepat Kadaluarsa)
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Nomor Batch</th>
                    <th className="px-4 py-2.5 font-semibold text-center">Stok</th>
                    <th className="px-4 py-2.5 font-semibold">Kadaluarsa</th>
                    <th className="px-4 py-2.5 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                        Memuat batch...
                      </td>
                    </tr>
                  )}
                  {!isLoading && (!batches || batches.length === 0) && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                        Belum ada data batch.
                      </td>
                    </tr>
                  )}
                  {!isLoading &&
                    batches &&
                    batches.map((b, i) => {
                      const exp = getStatusKadaluarsa(b.tanggal_kadaluarsa);
                      return (
                        <tr key={b.id} className={b.stok === 0 ? "bg-slate-50/70 opacity-60" : ""}>
                          <td className="px-4 py-2.5 font-mono font-semibold text-slate-700">
                            {b.nomor_batch}
                            {i === 0 && b.stok > 0 && (
                              <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 font-sans text-[10px] font-bold text-emerald-700">
                                FEFO #1
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-center font-bold tabular-nums text-slate-800">
                            {b.stok} {obat.satuan}
                          </td>
                          <td className="px-4 py-2.5 text-slate-600">
                            {formatTanggal(b.tanggal_kadaluarsa)}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                b.stok === 0
                                  ? "bg-slate-200 text-slate-600"
                                  : exp.tone === "danger"
                                  ? "bg-rose-100 text-rose-700"
                                  : exp.tone === "warning"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {b.stok === 0 ? "Habis" : exp.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form Tambah Batch Baru */}
          <form
            onSubmit={handleAddBatch}
            className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4"
          >
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-900">
              + Tambah Batch Baru
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nomor Batch
                </label>
                <input
                  type="text"
                  required
                  value={nomorBatch}
                  onChange={(e) => setNomorBatch(e.target.value)}
                  placeholder="Contoh: BTH-2026A"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Jumlah ({obat.satuan})
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={stok}
                  onChange={(e) => setStok(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tanggal Kadaluarsa
                </label>
                <input
                  type="date"
                  required
                  value={tanggalExp}
                  onChange={(e) => setTanggalExp(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Simpan Batch Baru"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BatchModal;
