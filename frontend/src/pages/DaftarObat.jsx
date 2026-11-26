import React, { useMemo, useState } from "react";
import axios from "axios";
import useSWR from "swr";
import { Link } from "react-router-dom";
import StokModal from "../components/StokModal";
import {
  API_BASE_URL,
  KATEGORI_OBAT,
  formatTanggal,
  getStatusKadaluarsa,
} from "../constants/obatOptions";

const fetcher = async (url) => {
  const response = await axios.get(url, {
    headers: { Accept: "application/json" },
  });
  return response.data;
};

const DaftarObat = () => {
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [selectedObat, setSelectedObat] = useState(null);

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

  const summary = useMemo(() => {
    if (!data) {
      return { totalJenis: 0, totalStok: 0, stokMenipis: 0, hampirKadaluarsa: 0 };
    }
    return data.reduce(
      (acc, item) => {
        acc.totalJenis += 1;
        acc.totalStok += Number(item.stok) || 0;
        if (item.stok <= item.stok_minimal) acc.stokMenipis += 1;
        const expStatus = getStatusKadaluarsa(item.tanggal_kadaluarsa);
        if (expStatus.tone === "danger" || expStatus.tone === "warning") {
          acc.hampirKadaluarsa += 1;
        }
        return acc;
      },
      { totalJenis: 0, totalStok: 0, stokMenipis: 0, hampirKadaluarsa: 0 }
    );
  }, [data]);

  const deleteObat = async (id, nama) => {
    if (window.confirm(`Apakah kamu yakin ingin menghapus "${nama}"?`)) {
      await axios.delete(`${API_BASE_URL}/${id}`);
      mutate();
    }
  };

  if (error) {
    return (
      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-base font-semibold text-rose-700">
          Gagal Memuat Data Inventaris Obat
        </p>
        <p className="mt-1 text-sm text-rose-600/80">
          Pastikan server API berjalan di port 3001 dan database MySQL aktif.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Inventaris Obat
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isLoading
              ? "Memuat daftar inventaris obat..."
              : `Menampilkan ${filteredData.length} dari ${data.length} data obat`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/riwayat"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            Riwayat Stok
          </Link>
          <Link
            to="/tambah"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition-all hover:bg-sky-700 active:scale-[0.98]"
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
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Tambah Data Obat
          </Link>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Jenis Obat</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {summary.totalJenis}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Unit Stok</p>
          <p className="mt-1 text-2xl font-bold text-sky-700">
            {summary.totalStok.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs">
          <p className="text-xs font-medium text-amber-800">Stok Menipis / Habis</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {summary.stokMenipis}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 shadow-xs">
          <p className="text-xs font-medium text-rose-800">
            Mendekati / Kadaluarsa
          </p>
          <p className="mt-1 text-2xl font-bold text-rose-700">
            {summary.hampirKadaluarsa}
          </p>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <label htmlFor="cari-obat" className="sr-only">
            Cari obat
          </label>
          <input
            id="cari-obat"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama obat, atau supplier..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-kategori" className="text-xs font-semibold text-slate-500">
            Kategori:
          </label>
          <select
            id="filter-kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none"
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

      {/* Tabel Obat */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold uppercase tracking-wider text-sky-900">
                <th scope="col" className="w-14 px-5 py-4 text-center">
                  No
                </th>
                <th scope="col" className="px-5 py-4">
                  Kode & Nama Obat
                </th>
                <th scope="col" className="px-5 py-4">
                  Kategori
                </th>
                <th scope="col" className="px-5 py-4 text-right">
                  Harga
                </th>
                <th scope="col" className="px-5 py-4 text-center">
                  Stok
                </th>
                <th scope="col" className="px-5 py-4">
                  Kadaluarsa
                </th>
                <th scope="col" className="w-56 px-5 py-4 text-right">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-6 py-4">
                      <div className="h-4 w-full rounded bg-slate-200" />
                    </td>
                  </tr>
                ))}

              {!isLoading && filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <p className="font-medium text-slate-700">
                      Tidak ada data obat ditemukan
                    </p>
                    <p className="mt-1 text-xs">
                      Coba ubah kata kunci pencarian atau tambahkan data obat baru.
                    </p>
                  </td>
                </tr>
              )}

              {!isLoading &&
                filteredData.map((obat, index) => {
                  const exp = getStatusKadaluarsa(obat.tanggal_kadaluarsa);
                  const isHabis = obat.stok <= 0;
                  const isMenipis = !isHabis && obat.stok <= obat.stok_minimal;

                  return (
                    <tr
                      key={obat.id}
                      className="transition-colors hover:bg-sky-50/40"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-center font-medium text-slate-400">
                        {index + 1}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {obat.nama_obat}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                          {obat.kode_obat}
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
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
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
                            onClick={() => setSelectedObat(obat)}
                            className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                          >
                            Stok +/-
                          </button>
                          <Link
                            to={`/edit/${obat.id}`}
                            className="rounded-lg border border-sky-200 bg-sky-50/60 px-2.5 py-1.5 text-xs font-medium text-sky-700 transition hover:bg-sky-600 hover:text-white"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => deleteObat(obat.id, obat.nama_obat)}
                            className="rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white"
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
      </div>

      <StokModal
        obat={selectedObat}
        onClose={() => setSelectedObat(null)}
        onSuccess={() => mutate()}
      />
    </div>
  );
};

export default DaftarObat;
