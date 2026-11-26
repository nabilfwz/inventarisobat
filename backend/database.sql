CREATE DATABASE IF NOT EXISTS inventaris_obat_db;
USE inventaris_obat_db;

CREATE TABLE IF NOT EXISTS obat (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_obat VARCHAR(30) NOT NULL UNIQUE,
  nama_obat VARCHAR(150) NOT NULL,
  kategori VARCHAR(50) NOT NULL,
  satuan VARCHAR(30) NOT NULL,
  harga DECIMAL(12, 2) NOT NULL DEFAULT 0,
  stok INT NOT NULL DEFAULT 0,
  stok_minimal INT NOT NULL DEFAULT 10,
  tanggal_kadaluarsa DATE NOT NULL,
  supplier VARCHAR(100) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS riwayat_stok (
  id INT AUTO_INCREMENT PRIMARY KEY,
  obat_id INT NOT NULL,
  jenis_transaksi ENUM('Masuk', 'Keluar') NOT NULL,
  jumlah INT NOT NULL,
  keterangan VARCHAR(255) DEFAULT '',
  tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_riwayat_obat
    FOREIGN KEY (obat_id) REFERENCES obat(id)
    ON DELETE CASCADE
);

INSERT INTO obat (kode_obat, nama_obat, kategori, satuan, harga, stok, stok_minimal, tanggal_kadaluarsa, supplier)
VALUES
  ('OBT-001', 'Paracetamol 500mg', 'Tablet', 'Strip', 5500, 120, 20, '2027-08-15', 'PT Kimia Farma'),
  ('OBT-002', 'Amoxicillin 500mg', 'Kapsul', 'Strip', 12000, 15, 20, '2027-03-10', 'PT Kalbe Farma'),
  ('OBT-003', 'OBH Combi Batuk Flu 100ml', 'Sirup', 'Botol', 18500, 42, 10, '2027-01-20', 'PT Combiphar'),
  ('OBT-004', 'Betadine Antiseptic 30ml', 'Lainnya', 'Botol', 24000, 8, 10, '2026-12-15', 'PT Mahakam Beta Farma'),
  ('OBT-005', 'Hydrocortisone Cream 2.5%', 'Salep', 'Tube', 14500, 0, 10, '2027-05-30', 'PT Sanbe Farma');
