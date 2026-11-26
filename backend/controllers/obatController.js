const db = require("../db.js");

exports.createObat = (req, res) => {
  const {
    kode_obat,
    nama_obat,
    kategori,
    satuan,
    harga,
    stok,
    stok_minimal,
    tanggal_kadaluarsa,
    supplier,
  } = req.body;

  if (!kode_obat || !nama_obat || !kategori || !satuan || !tanggal_kadaluarsa) {
    return res.status(400).json({
      message: "Kode obat, nama obat, kategori, satuan, dan tanggal kadaluarsa wajib diisi.",
    });
  }

  const stokAwal = Number(stok) || 0;
  const sql = `
    INSERT INTO obat (kode_obat, nama_obat, kategori, satuan, harga, stok, stok_minimal, tanggal_kadaluarsa, supplier)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      kode_obat.trim(),
      nama_obat.trim(),
      kategori,
      satuan,
      Number(harga) || 0,
      stokAwal,
      Number(stok_minimal) || 10,
      tanggal_kadaluarsa,
      supplier ? supplier.trim() : "",
    ],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ message: "Kode obat sudah terdaftar." });
        }
        return res.status(500).json({ error: err.message });
      }

      const obatId = result.insertId;
      if (stokAwal > 0) {
        db.query(
          "INSERT INTO riwayat_stok (obat_id, jenis_transaksi, jumlah, keterangan) VALUES (?, 'Masuk', ?, ?)",
          [obatId, stokAwal, "Stok awal penambahan obat"],
          (logErr) => {
            if (logErr) console.error("Gagal mencatat riwayat stok awal:", logErr.message);
          }
        );
      }

      res.status(201).json({
        message: "Data obat berhasil ditambahkan",
        id: obatId,
      });
    }
  );
};

exports.getAllObat = (req, res) => {
  const { search, kategori } = req.query;
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(nama_obat LIKE ? OR kode_obat LIKE ? OR supplier LIKE ?)");
    const keyword = `%${search}%`;
    params.push(keyword, keyword, keyword);
  }

  if (kategori && kategori !== "Semua") {
    conditions.push("kategori = ?");
    params.push(kategori);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `SELECT * FROM obat ${whereClause} ORDER BY id DESC`;

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

exports.getObatById = (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM obat WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) {
      return res.status(404).json({ message: "Data obat tidak ditemukan" });
    }
    res.json(result[0]);
  });
};

exports.updateObat = (req, res) => {
  const { id } = req.params;
  const allowedFields = [
    "kode_obat",
    "nama_obat",
    "kategori",
    "satuan",
    "harga",
    "stok",
    "stok_minimal",
    "tanggal_kadaluarsa",
    "supplier",
  ];

  const fields = [];
  const values = [];

  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(req.body[key]);
    }
  }

  if (fields.length === 0) {
    return res.status(400).json({ message: "Minimal satu field harus diisi" });
  }

  values.push(id);

  db.query(`UPDATE obat SET ${fields.join(", ")} WHERE id = ?`, values, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Kode obat sudah digunakan obat lain." });
      }
      return res.status(500).json({ error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Data obat tidak ditemukan" });
    }
    res.json({ message: "Data obat berhasil diperbarui" });
  });
};

exports.deleteObat = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM obat WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Data obat tidak ditemukan" });
    }
    res.json({ message: "Data obat berhasil dihapus" });
  });
};

exports.getRiwayatStok = (req, res) => {
  const sql = `
    SELECT r.id, r.obat_id, o.kode_obat, o.nama_obat, o.satuan,
           r.jenis_transaksi, r.jumlah, r.keterangan, r.tanggal
    FROM riwayat_stok r
    JOIN obat o ON o.id = r.obat_id
    ORDER BY r.tanggal DESC, r.id DESC
    LIMIT 100
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

exports.catatTransaksiStok = (req, res) => {
  const { id } = req.params;
  const { jenis_transaksi, jumlah, keterangan } = req.body;
  const qty = Number(jumlah);

  if (!["Masuk", "Keluar"].includes(jenis_transaksi) || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({
      message: "Jenis transaksi harus 'Masuk' atau 'Keluar' dan jumlah harus lebih dari 0.",
    });
  }

  db.getConnection((connErr, conn) => {
    if (connErr) return res.status(500).json({ error: connErr.message });

    conn.beginTransaction((txErr) => {
      if (txErr) {
        conn.release();
        return res.status(500).json({ error: txErr.message });
      }

      conn.query("SELECT stok FROM obat WHERE id = ? FOR UPDATE", [id], (selErr, rows) => {
        if (selErr) {
          return conn.rollback(() => {
            conn.release();
            res.status(500).json({ error: selErr.message });
          });
        }
        if (rows.length === 0) {
          return conn.rollback(() => {
            conn.release();
            res.status(404).json({ message: "Data obat tidak ditemukan" });
          });
        }

        const stokSaatIni = rows[0].stok;
        if (jenis_transaksi === "Keluar" && stokSaatIni < qty) {
          return conn.rollback(() => {
            conn.release();
            res.status(400).json({
              message: `Stok tidak mencukupi. Stok tersedia: ${stokSaatIni}`,
            });
          });
        }

        const stokBaru = jenis_transaksi === "Masuk" ? stokSaatIni + qty : stokSaatIni - qty;

        conn.query("UPDATE obat SET stok = ? WHERE id = ?", [stokBaru, id], (updErr) => {
          if (updErr) {
            return conn.rollback(() => {
              conn.release();
              res.status(500).json({ error: updErr.message });
            });
          }

          conn.query(
            "INSERT INTO riwayat_stok (obat_id, jenis_transaksi, jumlah, keterangan) VALUES (?, ?, ?, ?)",
            [id, jenis_transaksi, qty, keterangan ? keterangan.trim() : ""],
            (insErr) => {
              if (insErr) {
                return conn.rollback(() => {
                  conn.release();
                  res.status(500).json({ error: insErr.message });
                });
              }

              conn.commit((commitErr) => {
                if (commitErr) {
                  return conn.rollback(() => {
                    conn.release();
                    res.status(500).json({ error: commitErr.message });
                  });
                }
                conn.release();
                res.json({
                  message: `Transaksi stok ${jenis_transaksi.toLowerCase()} berhasil dicatat`,
                  stok_baru: stokBaru,
                });
              });
            }
          );
        });
      });
    });
  });
};
