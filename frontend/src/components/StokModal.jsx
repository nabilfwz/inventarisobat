import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../constants/obatOptions";

const StokModal = ({ obat, onClose, onSuccess }) => {
  const [jenis, setJenis] = useState("Masuk");
  const [jumlah, setJumlah] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!obat) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/${obat.id}/stok`, {
        jenis_transaksi: jenis,
        jumlah: Number(jumlah),
        keterangan,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mencatat transaksi stok obat."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stok-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4">
          <div>
            <h2
              id="stok-modal-title"
              className="text-lg font-bold text-slate-800"
            >
              Catat Mutasi Stok
            </h2>
            <p className="text-xs text-slate-500">
              {obat.kode_obat} — {obat.nama_obat} (Stok saat ini: {obat.stok}{" "}
              {obat.satuan})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Jenis Transaksi
            </label>
            <div className="grid grid-cols-2 gap-3">
              {["Masuk", "Keluar"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setJenis(item)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    jenis === item
                      ? item === "Masuk"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-rose-500 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item === "Masuk" ? "+ Stok Masuk" : "- Stok Keluar"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="jumlah_mutasi"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Jumlah ({obat.satuan})
            </label>
            <input
              id="jumlah_mutasi"
              type="number"
              min="1"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              placeholder="Masukkan jumlah"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="keterangan_mutasi"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Keterangan
            </label>
            <input
              id="keterangan_mutasi"
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Resep pasien / Restok supplier"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StokModal;
