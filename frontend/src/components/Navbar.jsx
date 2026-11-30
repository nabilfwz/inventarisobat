import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useSWR from "swr";
import {
  API_BASE_URL,
  fetcher,
  getStatusKadaluarsa,
} from "../constants/obatOptions";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Dashboard",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    to: "/inventaris",
    label: "Daftar Inventaris",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
      </svg>
    ),
  },
  {
    to: "/monitoring-stok",
    label: "Monitoring Stok",
    badgeKey: "stok",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
  },
  {
    to: "/monitoring-kadaluarsa",
    label: "Monitoring Kadaluarsa",
    badgeKey: "kadaluarsa",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    to: "/riwayat",
    label: "Riwayat Stok",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    to: "/tambah",
    label: "Tambah Obat",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

const PharmacyLogo = () => (
  <img
    src="/logo-farmasi.jpg"
    alt="Logo Inventaris Obat"
    className="h-9 w-9 rounded-xl border border-emerald-200 bg-white object-contain p-0.5 shadow-sm"
  />
);

const Navbar = () => {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data } = useSWR(API_BASE_URL, fetcher);

  const alerts = useMemo(() => {
    if (!data) return { stok: 0, kadaluarsa: 0 };
    let stok = 0;
    let kadaluarsa = 0;
    for (const item of data) {
      if (item.stok <= item.stok_minimal) stok += 1;
      const exp = getStatusKadaluarsa(item.tanggal_kadaluarsa);
      if (exp.tone === "danger" || exp.tone === "warning") kadaluarsa += 1;
    }
    return { stok, kadaluarsa };
  }, [data]);

  const renderLinks = (onNavigate) => (
    <nav className="space-y-1.5" aria-label="Navigasi utama">
      {NAV_ITEMS.map((item) => {
        const active =
          item.to === "/inventaris"
            ? pathname === "/inventaris" || pathname.startsWith("/edit/")
            : pathname === item.to;
        const badgeCount = item.badgeKey ? alerts[item.badgeKey] : 0;

        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
          >
            <span className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </span>
            {badgeCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  active
                    ? "bg-white/20 text-white"
                    : item.badgeKey === "kadaluarsa"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {badgeCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link to="/" className="flex items-center gap-2.5">
          <PharmacyLogo />
          <span className="text-base font-bold text-slate-800">MedStock</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-64 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="text-base font-bold text-slate-800">MedStock</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            {renderLinks(() => setMobileOpen(false))}
          </div>
        </div>
      )}

      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
          <PharmacyLogo />
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-800">
              MedStock
            </span>
            <span className="block text-[11px] font-medium text-emerald-600">
              Inventaris Obat
            </span>
          </div>
        </div>

        <div className="flex-1 px-4 py-6">{renderLinks()}</div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-emerald-50/80 p-3.5">
            <p className="text-xs font-semibold text-emerald-900">
              Multi-Batch & FEFO
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700/80">
              Stok keluar otomatis memotong batch kadaluarsa terdekat.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
