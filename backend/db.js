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

    CREATE TABLE IF NOT EXISTS batch_obat (
      id INT AUTO_INCREMENT PRIMARY KEY,
      obat_id INT NOT NULL,
      nomor_batch VARCHAR(50) NOT NULL,
      stok INT NOT NULL DEFAULT 0,
      tanggal_kadaluarsa DATE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_batch_obat
        FOREIGN KEY (obat_id) REFERENCES obat(id)
        ON DELETE CASCADE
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

    const syncBatchesSql = `
      INSERT INTO batch_obat (obat_id, nomor_batch, stok, tanggal_kadaluarsa)
      SELECT o.id, CONCAT('BATCH-', LPAD(o.id, 4, '0')), o.stok, o.tanggal_kadaluarsa
      FROM obat o
      LEFT JOIN batch_obat b ON b.obat_id = o.id
      WHERE b.id IS NULL;
    `;

    bootstrapConn.query(syncBatchesSql, (syncErr) => {
      if (syncErr) {
        console.error("Gagal sinkronisasi batch awal:", syncErr.message);
      } else {
        console.log("Koneksi database & tabel multi-batch siap.");
      }
      bootstrapConn.end();
    });
  });
}

initDatabase();

module.exports = db;
