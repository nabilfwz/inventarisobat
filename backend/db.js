const mysql = require("mysql2");

const DB_NAME = "inventaris_obat_db";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  port: "3306",
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

function initDatabase() {
  const bootstrapConn = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    port: "3306",
    multipleStatements: true,
  });

  const setupSql = `
    CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;
    USE \`${DB_NAME}\`;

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
  `;

  bootstrapConn.query(setupSql, (err) => {
    if (err) {
      console.error("Gagal inisialisasi database:", err.message);
      bootstrapConn.end();
      return;
    }

    bootstrapConn.query("SELECT COUNT(*) AS total FROM obat", (countErr, rows) => {
      if (countErr) {
        console.error("Gagal mengecek data awal obat:", countErr.message);
        bootstrapConn.end();
        return;
      }

      if (rows[0].total === 0) {
        const seedSql = `
          INSERT INTO obat (kode_obat, nama_obat, kategori, satuan, harga, stok, stok_minimal, tanggal_kadaluarsa, supplier)
          VALUES
            ('OBT-001', 'Paracetamol 500mg', 'Tablet', 'Strip', 5500, 120, 20, '2027-08-15', 'PT Kimia Farma'),
            ('OBT-002', 'Amoxicillin 500mg', 'Kapsul', 'Strip', 12000, 15, 20, '2027-03-10', 'PT Kalbe Farma'),
            ('OBT-003', 'OBH Combi Batuk Flu 100ml', 'Sirup', 'Botol', 18500, 42, 10, '2027-01-20', 'PT Combiphar'),
            ('OBT-004', 'Betadine Antiseptic 30ml', 'Lainnya', 'Botol', 24000, 8, 10, '2026-12-15', 'PT Mahakam Beta Farma'),
            ('OBT-005', 'Hydrocortisone Cream 2.5%', 'Salep', 'Tube', 14500, 0, 10, '2027-05-30', 'PT Sanbe Farma');
        `;
        bootstrapConn.query(seedSql, (seedErr) => {
          if (seedErr) {
            console.error("Gagal mengisi data awal obat:", seedErr.message);
          } else {
            console.log("Database & data awal inventaris obat siap.");
          }
          bootstrapConn.end();
        });
      } else {
        console.log("Koneksi database inventaris_obat_db berhasil.");
        bootstrapConn.end();
      }
    });
  });
}

initDatabase();

module.exports = db;
