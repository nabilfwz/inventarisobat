import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../constants/obatOptions";
import { useToast } from "../context/ToastContext";

const StokModal = ({ obat, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [jenis, setJenis] = useState("Masuk");
  const [jumlah, setJumlah] = useState("");
  const [nomorBatch, setNomorBatch] = useState("");
  const [tanggalExp, setTanggalExp] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!obat) return;
    setJenis("Masuk");
    setJumlah("");
    setNomorBatch("");
    setTanggalExp(
      obat.tanggal_kadaluarsa ? obat.tanggal_kadaluarsa.slice(0, 10) : ""
    );
    setKeterangan("");
    setError("");

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [obat, onClose]);

  if (!obat) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/${obat.id}/stok`, {
        jenis_transaksi: jenis,
        jumlah: Number(jumlah),
        keterangan,
        nomor_batch: jenis === "Masuk" ? nomorBatch : undefined,
        tanggal_kadaluarsa: jenis === "Masuk" ? tanggalExp : undefined,
      });
      showToast(res.data?.message || "Mutasi stok berhasil dicatat");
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stok-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-emerald-100 bg-emerald-50/80 px-6 py-4">
          <div>
            <h2
              id="stok-modal-title"
              className="text-lg font-bold text-slate-800"
            >
              Catat Mutasi Stok
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {obat.nama_obat}
              </span>{" "}
              ({obat.kode_obat}) • Stok:{" "}
              <span className="font-semibold text-emerald-700">
                {obat.stok} {obat.satuan}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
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
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Jenis Transaksi
            </span>
            <div className="grid grid-cols-2 gap-3">
              {["Masuk", "Keluar"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setJenis(item)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    jenis === item
                      ? item === "Masuk"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20"
                        : "border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item === "Masuk" ? "+ Stok Masuk" : "- Stok Keluar"}
                </button>
              ))}
            </div>
          </div>

          {jenis === "Keluar" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800">
              Metode <strong>FEFO</strong> aktif: pengurangan stok otomatis memotong batch dengan tanggal kadaluarsa terdekat.
            </div>
          )}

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
              autoFocus
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          {jenis === "Masuk" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="nomor_batch_mutasi"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Nomor Batch (Opsional)
                </label>
                <input
                  id="nomor_batch_mutasi"
                  type="text"
                  value={nomorBatch}
                  onChange={(e) => setNomorBatch(e.target.value)}
                  placeholder="Otomatis jika kosong"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="exp_mutasi"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Kadaluarsa Batch
                </label>
                <input
                  id="exp_mutasi"
                  type="date"
                  value={tanggalExp}
                  onChange={(e) => setTanggalExp(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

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
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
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
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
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
