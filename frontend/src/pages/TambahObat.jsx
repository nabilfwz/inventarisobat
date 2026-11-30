import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ObatForm from "../components/ObatForm";
import { API_BASE_URL } from "../constants/obatOptions";
import { useToast } from "../context/ToastContext";

const TambahObat = () => {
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await axios.post(API_BASE_URL, {
        ...formData,
        harga: Number(formData.harga),
        stok: Number(formData.stok),
        stok_minimal: Number(formData.stok_minimal),
      });
      showToast(`"${formData.nama_obat}" berhasil ditambahkan`);
      navigate("/inventaris");
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Gagal menyimpan data obat."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ObatForm
      title="Tambah Data Obat"
      subtitle="Lengkapi detail informasi obat di bawah ini untuk menyimpannya ke inventaris."
      submitLabel="Simpan Obat"
      formData={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
    />
  );
};

export default TambahObat;
