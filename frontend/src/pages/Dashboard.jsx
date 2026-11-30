import React, { useMemo } from "react";
import useSWR from "swr";
import { Link } from "react-router-dom";
import {
  API_BASE_URL,
  KATEGORI_OBAT,
  fetcher,
  getStatusKadaluarsa,
} from "../constants/obatOptions";

const Dashboard = () => {
  const { data, error, isLoading } = useSWR(API_BASE_URL, fetcher);
  const { data: riwayat } = useSWR(`${API_BASE_URL}/riwayat`, fetcher);

  const summary = useMemo(() => {
    if (!data) {
      return {
        totalJenis: 0,
        totalStok: 0,
        stokMenipis: 0,
        hampirKadaluarsa: 0,
        nilaiInventaris: 0,
        byKategori: [],
      };
    }

    const kategoriMap = {};
    let totalStok = 0;
    let stokMenipis = 0;
    let hampirKadaluarsa = 0;
    let nilaiInventaris = 0;

    for (const item of data) {
      const stok = Number(item.stok) || 0;
      const harga = Number(item.harga) || 0;
      totalStok += stok;
      nilaiInventaris += stok * harga;
      kategoriMap[item.kategori] = (kategoriMap[item.kategori] || 0) + stok;

      if (stok <= item.stok_minimal) stokMenipis += 1;
      const exp = getStatusKadaluarsa(item.tanggal_kadaluarsa);
      if (exp.tone === "danger" || exp.tone === "warning") {
        hampirKadaluarsa += 1;
      }
    }

    const maxKategoriStok = Math.max(1, ...Object.values(kategoriMap));
    const byKategori = KATEGORI_OBAT.map((kat) => ({
      name: kat,
      stok: kategoriMap[kat] || 0,
      pct: Math.round(((kategoriMap[kat] || 0) / maxKategoriStok) * 100),
    }));

    return {
      totalJenis: data.length,
      totalStok,
      stokMenipis,
      hampirKadaluarsa,
      nilaiInventaris,
      byKategori,
    };
  }, [data]);

  if (error) {
    return (
      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center shadow-sm">
        <p className="text-base font-semibold text-rose-700">
          Gagal Memuat Dashboard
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
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan kondisi inventaris, stok, dan kadaluarsa obat.
          </p>
        </div>

        <Link
          to="/tambah"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Tambah Obat Baru
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/inventaris"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
              </svg>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Inventaris →
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {isLoading ? "..." : summary.totalJenis}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Total Jenis Obat
          </p>
        </Link>

        <Link
          to="/inventaris"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-emerald-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
              Rp {summary.nilaiInventaris.toLocaleString("id-ID")}
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {isLoading ? "..." : summary.totalStok.toLocaleString("id-ID")}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Total Unit Stok
          </p>
        </Link>

        <Link
          to="/monitoring-stok"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-amber-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              Pantau Stok →
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {isLoading ? "..." : summary.stokMenipis}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Stok Menipis / Habis
          </p>
        </Link>

        <Link
          to="/monitoring-kadaluarsa"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-rose-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
              Cek Batch →
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {isLoading ? "..." : summary.hampirKadaluarsa}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Mendekati / Kadaluarsa
          </p>
        </Link>
      </div>

      {/* 2-Column Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Distribusi Stok per Kategori
              </h2>
              <p className="text-xs text-slate-400">
                Jumlah unit tersedia berdasarkan jenis sediaan
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Live
            </span>
          </div>

          <div className="grid grid-cols-6 items-end gap-3 pt-2">
            {summary.byKategori.map((cat) => (
              <div key={cat.name} className="flex flex-col items-center gap-2">
                <span className="text-xs font-semibold tabular-nums text-slate-600">
                  {cat.stok}
                </span>
                <div className="flex h-36 w-full items-end rounded-xl bg-slate-100 p-1">
                  <div
                    className="w-full rounded-lg bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-500"
                    style={{ height: `${Math.max(cat.stok > 0 ? 12 : 0, cat.pct)}%` }}
                  />
                </div>
                <span className="truncate text-[11px] font-medium text-slate-500">
                  {cat.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Aktivitas Stok Terbaru
              </h2>
              <p className="text-xs text-slate-400">
                5 transaksi keluar-masuk obat terakhir
              </p>
            </div>
            <Link
              to="/riwayat"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Semua Riwayat →
            </Link>
          </div>

          {!riwayat || riwayat.length === 0 ? (
            <div className="flex h-44 items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">
              Belum ada aktivitas mutasi stok.
            </div>
          ) : (
            <div className="space-y-2.5">
              {riwayat.slice(0, 5).map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {row.nama_obat}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {row.keterangan || row.kode_obat}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      row.jenis_transaksi === "Masuk"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {row.jenis_transaksi === "Masuk" ? "+" : "-"}
                    {row.jumlah} {row.satuan}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
