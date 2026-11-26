import React from "react";
import axios from "axios";
import useSWR from "swr";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../constants/obatOptions";

const fetcher = async (url) => {
  const res = await axios.get(url);
  return res.data;
};

const RiwayatStok = () => {
  const { data, error, isLoading } = useSWR(`${API_BASE_URL}/riwayat`, fetcher);

  if (error) {
    return (
      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-base font-semibold text-rose-700">
          Gagal Memuat Riwayat Stok
        </p>
        <p className="mt-1 text-sm text-rose-600/80">
          Pastikan server API berjalan di port 3001.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Riwayat Mutasi Stok Obat
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Catatan transaksi obat masuk dan keluar terbaru.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          ← Kembali ke Daftar Obat
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold uppercase tracking-wider text-sky-900">
                <th scope="col" className="w-16 px-6 py-4 text-center">
                  No
                </th>
                <th scope="col" className="px-6 py-4">
                  Waktu
                </th>
                <th scope="col" className="px-6 py-4">
                  Obat
                </th>
                <th scope="col" className="px-6 py-4 text-center">
                  Jenis
                </th>
                <th scope="col" className="px-6 py-4 text-right">
                  Jumlah
                </th>
                <th scope="col" className="px-6 py-4">
                  Keterangan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 py-4">
                      <div className="h-4 w-full rounded bg-slate-200" />
                    </td>
                  </tr>
                ))}

              {!isLoading && data.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    Belum ada riwayat transaksi stok.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-sky-50/40">
                    <td className="px-6 py-4 text-center text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                      {new Date(row.tanggal).toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {row.nama_obat}
                      </p>
                      <p className="text-xs text-slate-400">{row.kode_obat}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          row.jenis_transaksi === "Masuk"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                        }`}
                      >
                        {row.jenis_transaksi}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold tabular-nums text-slate-700">
                      {row.jenis_transaksi === "Masuk" ? "+" : "-"}
                      {row.jumlah} {row.satuan}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {row.keterangan || "-"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RiwayatStok;
