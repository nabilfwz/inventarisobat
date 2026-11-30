import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import useSWR from "swr";
import { Link } from "react-router-dom";
import StokModal from "../components/StokModal";
import BatchModal from "../components/BatchModal";
import ConfirmModal from "../components/ConfirmModal";
import Pagination from "../components/Pagination";
import { useToast } from "../context/ToastContext";
import {
  API_BASE_URL,
  KATEGORI_OBAT,
  fetcher,
  formatTanggal,
  getStatusKadaluarsa,
} from "../constants/obatOptions";

const DaftarObat = () => {
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedObat, setSelectedObat] = useState(null);
  const [batchObat, setBatchObat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, error, isLoading, mutate } = useSWR(API_BASE_URL, fetcher);

  const filteredData = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.filter((item) => {
      const matchKategori =
        kategori === "Semua" || item.kategori === kategori;
      const matchSearch =
        !q ||
        item.nama_obat.toLowerCase().includes(q) ||
        item.kode_obat.toLowerCase().includes(q) ||
        (item.supplier || "").toLowerCase().includes(q);
      return matchKategori && matchSearch;
    });
  }, [data, search, kategori]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, kategori, pageSize]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await axios.delete(`${API_BASE_URL}/${deleteTarget.id}`);
      showToast(`"${deleteTarget.nama_obat}" berhasil dihapus`);
      setDeleteTarget(null);
      mutate();
    } catch (err) {
      showToast("Gagal menghapus data obat.", "error");
    } finally {
      setDeleting(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center shadow-sm">
        <p className="text-base font-semibold text-rose-700">
          Gagal Memuat Daftar Inventaris
        </p>
        <p className="mt-1 text-sm text-rose-600/80">
          Pastikan server API berjalan di port 3001 dan database MySQL aktif.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Inventaris Obat
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isLoading
              ? "Memuat daftar inventaris obat..."
              : `Total ${filteredData.length} dari ${data.length} obat terdaftar`}
          </p>
        </div>

        <Link
          to="/tambah"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Tambah Obat
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor="cari-obat" className="sr-only">
            Cari obat
          </label>
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            id="cari-obat"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama obat, atau supplier..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="filter-kategori"
            className="text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Kategori
          </label>
          <select
            id="filter-kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-700 transition focus:border-emerald-500 focus:bg-white focus:outline-none"
          >
            <option value="Semua">Semua Kategori</option>
            {KATEGORI_OBAT.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabel Data Obat */}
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
                  Kategori
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Harga
                </th>
                <th scope="col" className="px-5 py-3.5 text-center">
                  Stok
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Kadaluarsa (FEFO)
                </th>
                <th scope="col" className="w-64 px-5 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-6 py-4">
                      <div className="h-4 w-full rounded bg-slate-200" />
                    </td>
                  </tr>
                ))}

              {!isLoading && paginatedData.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-14 text-center text-slate-500"
                  >
                    <p className="font-semibold text-slate-700">
                      Tidak ada data obat ditemukan
                    </p>
                    <p className="mt-1 text-xs">
                      Coba ubah kata kunci pencarian atau tambahkan data obat baru.
                    </p>
                  </td>
                </tr>
              )}

              {!isLoading &&
                paginatedData.map((obat, index) => {
                  const exp = getStatusKadaluarsa(obat.tanggal_kadaluarsa);
                  const isHabis = obat.stok <= 0;
                  const isMenipis = !isHabis && obat.stok <= obat.stok_minimal;
                  const rowNum = (currentPage - 1) * pageSize + index + 1;

                  return (
                    <tr
                      key={obat.id}
                      className="transition-colors hover:bg-emerald-50/30"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-center font-medium text-slate-400">
                        {rowNum}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {obat.nama_obat}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                          <span className="font-mono text-slate-500">
                            {obat.kode_obat}
                          </span>
                          {obat.supplier ? ` • ${obat.supplier}` : ""}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {obat.kategori}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums text-slate-700">
                        Rp {Number(obat.harga).toLocaleString("id-ID")}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                            isHabis
                              ? "bg-rose-50 text-rose-700 ring-rose-600/20"
                              : isMenipis
                              ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                              : "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isHabis
                                ? "bg-rose-500"
                                : isMenipis
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                            }`}
                          />
                          {isHabis ? "Habis" : `${obat.stok} ${obat.satuan}`}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="text-xs font-medium text-slate-700">
                          {formatTanggal(obat.tanggal_kadaluarsa)}
                        </div>
                        {exp.tone !== "ok" && (
                          <span
                            className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                              exp.tone === "danger"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {exp.label}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setBatchObat(obat)}
                            className="rounded-lg border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            Batch ({obat.jumlah_batch || 1})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedObat(obat)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            Stok +/-
                          </button>
                          <Link
                            to={`/edit/${obat.id}`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(obat)}
                            className="rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredData.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <StokModal
        obat={selectedObat}
        onClose={() => setSelectedObat(null)}
        onSuccess={() => mutate()}
      />

      <BatchModal
        obat={batchObat}
        onClose={() => setBatchObat(null)}
        onSuccess={() => mutate()}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Data Obat"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus "${deleteTarget.nama_obat}" (${deleteTarget.kode_obat}) beserta seluruh batch dan riwayatnya?`
            : ""
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default DaftarObat;
