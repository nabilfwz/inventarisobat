import React from "react";
import { Link } from "react-router-dom";
import { KATEGORI_OBAT, SATUAN_OBAT } from "../constants/obatOptions";

const ObatForm = ({
  title,
  subtitle,
  badge,
  submitLabel,
  formData,
  onChange,
  onSubmit,
  isSubmitting,
  errorMessage,
}) => {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Link
          to="/inventaris"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-emerald-600"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
          Kembali ke Daftar Inventaris
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-6 py-5 sm:px-8">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {badge && (
            <span className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {badge}
            </span>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-6 sm:p-8">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="kode_obat"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Kode Obat
              </label>
              <input
                id="kode_obat"
                name="kode_obat"
                type="text"
                value={formData.kode_obat}
                onChange={onChange}
                placeholder="Contoh: OBT-006"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="nama_obat"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Nama Obat
              </label>
              <input
                id="nama_obat"
                name="nama_obat"
                type="text"
                value={formData.nama_obat}
                onChange={onChange}
                placeholder="Contoh: Paracetamol 500mg"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="kategori"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Kategori
              </label>
              <select
                id="kategori"
                name="kategori"
                value={formData.kategori}
                onChange={onChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              >
                {KATEGORI_OBAT.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="satuan"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Satuan
              </label>
              <select
                id="satuan"
                name="satuan"
                value={formData.satuan}
                onChange={onChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              >
                {SATUAN_OBAT.map((sat) => (
                  <option key={sat} value={sat}>
                    {sat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="harga"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Harga Satuan
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-medium text-slate-400">
                  Rp
                </span>
                <input
                  id="harga"
                  name="harga"
                  type="number"
                  min="0"
                  value={formData.harga}
                  onChange={onChange}
                  placeholder="0"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="stok"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Jumlah Stok
              </label>
              <input
                id="stok"
                name="stok"
                type="number"
                min="0"
                value={formData.stok}
                onChange={onChange}
                placeholder="0"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div>
              <label
                htmlFor="stok_minimal"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Stok Minimal
              </label>
              <input
                id="stok_minimal"
                name="stok_minimal"
                type="number"
                min="0"
                value={formData.stok_minimal}
                onChange={onChange}
                placeholder="10"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tanggal_kadaluarsa"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Tanggal Kadaluarsa
              </label>
              <input
                id="tanggal_kadaluarsa"
                name="tanggal_kadaluarsa"
                type="date"
                value={formData.tanggal_kadaluarsa}
                onChange={onChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div>
              <label
                htmlFor="supplier"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Supplier / Distributor
              </label>
              <input
                id="supplier"
                name="supplier"
                type="text"
                value={formData.supplier}
                onChange={onChange}
                placeholder="Contoh: PT Kimia Farma"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to="/inventaris"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-800"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.5 12.75l6 6 9-13.5"
                />
              </svg>
              {isSubmitting ? "Menyimpan..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ObatForm;
