import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import BatchModal from "../components/BatchModal";
import Pagination from "../components/Pagination";
import {
  API_BASE_URL,
  fetcher,
  formatTanggal,
  getStatusKadaluarsa,
} from "../constants/obatOptions";

const FILTERS = [
  { key: "Semua", label: "Semua" },
  { key: "danger", label: "Sudah Kadaluarsa" },
  { key: "warning", label: "Segera (≤ 30 Hari)" },
  { key: "ok", label: "Aman" },
];

const MonitoringKadaluarsa = () => {
  const [filter, setFilter] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [batchObat, setBatchObat] = useState(null);
  const { data, error, isLoading, mutate } = useSWR(API_BASE_URL, fetcher);

  const { counts, rows } = useMemo(() => {
    if (!data) {
      return { counts: { Semua: 0, danger: 0, warning: 0, ok: 0 }, rows: [] };
    }
    const c = { Semua: data.length, danger: 0, warning: 0, ok: 0 };
    const enriched = data.map((item) => {
      const exp = getStatusKadaluarsa(item.tanggal_kadaluarsa);
      if (c[exp.tone] !== undefined) c[exp.tone] += 1;
      return { ...item, exp };
    });

    const filtered =
      filter === "Semua"
        ? enriched
        : enriched.filter((item) => item.exp.tone === filter);

    filtered.sort(
      (a, b) =>
        new Date(a.tanggal_kadaluarsa) - new Date(b.tanggal_kadaluarsa)
    );
    return { counts: c, rows: filtered };
  }, [data, filter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, pageSize]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, currentPage, pageSize]);

  if (error) {
    return (
      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center shadow-sm">
        <p className="text-base font-semibold text-rose-700">
          Gagal Memuat Monitoring Kadaluarsa
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Monitoring Kadaluarsa Obat
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Urutan obat berdasarkan tanggal kadaluarsa terdekat (FEFO) beserta detail batch.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              filter === f.key
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
            }`}
          >
            <span>{f.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                filter === f.key
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-emerald-50/60 text-xs font-semibold uppercase tracking-wider text-emerald-900">
                <th scope="col" className="w-14 px-5 py-3.5 text-center">
                  No
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Kode & Nama Obat
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Supplier
                </th>
                <th scope="col" className="px-5 py-3.5 text-center">
                  Stok Tersisa
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Kadaluarsa Terdekat
                </th>
                <th scope="col" className="px-5 py-3.5 text-center">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    Memuat data kadaluarsa...
                  </td>
                </tr>
              )}
              {!isLoading && paginatedRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    Tidak ada obat pada kategori kadaluarsa ini.
                  </td>
                </tr>
              )}
              {!isLoading &&
                paginatedRows.map((obat, idx) => (
                  <tr key={obat.id} className="hover:bg-emerald-50/30">
                    <td className="px-5 py-4 text-center text-slate-400">
                      {(currentPage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">
                        {obat.nama_obat}
                      </div>
                      <div className="text-xs text-slate-400">
                        {obat.kode_obat} • {obat.kategori}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {obat.supplier || "-"}
                    </td>
                    <td className="px-5 py-4 text-center font-medium tabular-nums text-slate-700">
                      {obat.stok} {obat.satuan}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-700">
                      {formatTanggal(obat.tanggal_kadaluarsa)}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                          obat.exp.tone === "danger"
                            ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                            : obat.exp.tone === "warning"
                            ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                            : "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                        }`}
                      >
                        {obat.exp.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setBatchObat(obat)}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                      >
                        Kelola Batch ({obat.jumlah_batch || 1})
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={rows.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <BatchModal
        obat={batchObat}
        onClose={() => setBatchObat(null)}
        onSuccess={() => mutate()}
      />
    </div>
  );
};

export default MonitoringKadaluarsa;
