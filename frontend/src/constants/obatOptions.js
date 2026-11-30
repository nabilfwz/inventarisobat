import axios from "axios";

const API_HOST =
  typeof window !== "undefined" ? window.location.hostname : "localhost";

export const API_BASE_URL = `http://${API_HOST}:3001/api/obat`;

export const fetcher = async (url) => {
  const response = await axios.get(url, {
    headers: { Accept: "application/json" },
  });
  return response.data;
};

export const KATEGORI_OBAT = [
  "Tablet",
  "Kapsul",
  "Sirup",
  "Salep",
  "Injeksi",
  "Lainnya",
];

export const SATUAN_OBAT = [
  "Strip",
  "Botol",
  "Box",
  "Tube",
  "Ampul",
  "Sachet",
];

export function formatTanggal(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getStatusKadaluarsa(dateStr) {
  if (!dateStr) return { label: "-", tone: "neutral" };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(dateStr);
  exp.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: "Kadaluarsa", tone: "danger" };
  if (diffDays <= 30) return { label: `${diffDays} hari lagi`, tone: "warning" };
  return { label: "Aman", tone: "ok" };
}
