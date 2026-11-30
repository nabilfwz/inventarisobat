import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import ObatForm from "../components/ObatForm";
import { API_BASE_URL } from "../constants/obatOptions";
import { useToast } from "../context/ToastContext";

const EditObat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    kode_obat: "",
    nama_obat: "",
    kategori: "Tablet",
    satuan: "Strip",
    harga: "",
    stok: "",
    stok_minimal: "10",
    tanggal_kadaluarsa: "",
    supplier: "",
  });

  useEffect(() => {
    const fetchObat = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/${id}`);
        const d = res.data;
        setFormData({
          kode_obat: d.kode_obat || "",
          nama_obat: d.nama_obat || "",
          kategori: d.kategori || "Tablet",
          satuan: d.satuan || "Strip",
          harga: d.harga ?? "",
          stok: d.stok ?? "",
          stok_minimal: d.stok_minimal ?? "10",
          tanggal_kadaluarsa: d.tanggal_kadaluarsa
            ? d.tanggal_kadaluarsa.slice(0, 10)
            : "",
          supplier: d.supplier || "",
        });
      } catch (err) {
        setErrorMessage("Gagal memuat data obat yang dipilih.");
      }
    };
    fetchObat();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await axios.put(`${API_BASE_URL}/${id}`, {
        ...formData,
        harga: Number(formData.harga),
        stok: Number(formData.stok),
        stok_minimal: Number(formData.stok_minimal),
      });
      showToast(`"${formData.nama_obat}" berhasil diperbarui`);
      navigate("/inventaris");
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Gagal memperbarui data obat."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ObatForm
      title="Edit Data Obat"
      subtitle="Perbarui informasi obat, stok, atau tanggal kadaluarsa."
      badge="Edit Mode"
      submitLabel="Simpan Perubahan"
      formData={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
    />
  );
};

export default EditObat;
