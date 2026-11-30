const db = require("../db.js");

function syncObatFromBatches(conn, obatId, cb) {
  const sql = `
    SELECT
      COALESCE(SUM(stok), 0) AS total_stok,
      MIN(CASE WHEN stok > 0 THEN tanggal_kadaluarsa ELSE NULL END) AS nearest_exp
    FROM batch_obat
    WHERE obat_id = ?
  `;
  conn.query(sql, [obatId], (err, rows) => {
    if (err) return cb(err);
    const totalStok = Number(rows[0].total_stok) || 0;
    const nearestExp = rows[0].nearest_exp;

    if (nearestExp) {
      conn.query(
        "UPDATE obat SET stok = ?, tanggal_kadaluarsa = ? WHERE id = ?",
        [totalStok, nearestExp, obatId],
        (updErr) => cb(updErr, totalStok)
      );
    } else {
      conn.query(
        "UPDATE obat SET stok = ? WHERE id = ?",
        [totalStok, obatId],
        (updErr) => cb(updErr, totalStok)
      );
    }
  });
}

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
    nomor_batch,
  } = req.body;

  if (!kode_obat || !nama_obat || !kategori || !satuan || !tanggal_kadaluarsa) {
    return res.status(400).json({
      message:
        "Kode obat, nama obat, kategori, satuan, dan tanggal kadaluarsa wajib diisi.",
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
      const batchCode =
        nomor_batch && nomor_batch.trim()
          ? nomor_batch.trim()
          : `BATCH-${String(obatId).padStart(4, "0")}`;

      db.query(
        "INSERT INTO batch_obat (obat_id, nomor_batch, stok, tanggal_kadaluarsa) VALUES (?, ?, ?, ?)",
        [obatId, batchCode, stokAwal, tanggal_kadaluarsa],
        (batchErr) => {
          if (batchErr) {
            console.error("Gagal membuat batch awal:", batchErr.message);
          }
        }
      );

      if (stokAwal > 0) {
        db.query(
          "INSERT INTO riwayat_stok (obat_id, jenis_transaksi, jumlah, keterangan) VALUES (?, 'Masuk', ?, ?)",
          [obatId, stokAwal, `Stok awal (${batchCode})`],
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
    conditions.push("(o.nama_obat LIKE ? OR o.kode_obat LIKE ? OR o.supplier LIKE ?)");
    const keyword = `%${search}%`;
    params.push(keyword, keyword, keyword);
  }

  if (kategori && kategori !== "Semua") {
    conditions.push("o.kategori = ?");
    params.push(kategori);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT o.*,
      COALESCE(SUM(CASE WHEN b.stok > 0 THEN 1 ELSE 0 END), 0) AS jumlah_batch
    FROM obat o
    LEFT JOIN batch_obat b ON b.obat_id = o.id
    ${whereClause}
    GROUP BY o.id
    ORDER BY o.id DESC
  `;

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

exports.getBatchesByObat = (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT id, obat_id, nomor_batch, stok, tanggal_kadaluarsa, created_at
    FROM batch_obat
    WHERE obat_id = ?
    ORDER BY tanggal_kadaluarsa ASC, id ASC
  `;
  db.query(sql, [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.addBatchObat = (req, res) => {
  const { id } = req.params;
  const { nomor_batch, stok, tanggal_kadaluarsa, keterangan } = req.body;
  const qty = Number(stok);

  if (!nomor_batch || !tanggal_kadaluarsa || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({
      message: "Nomor batch, tanggal kadaluarsa, dan stok (> 0) wajib diisi.",
    });
  }

  db.getConnection((connErr, conn) => {
    if (connErr) return res.status(500).json({ error: connErr.message });

    conn.beginTransaction((txErr) => {
      if (txErr) {
        conn.release();
        return res.status(500).json({ error: txErr.message });
      }

      conn.query(
        "INSERT INTO batch_obat (obat_id, nomor_batch, stok, tanggal_kadaluarsa) VALUES (?, ?, ?, ?)",
        [id, nomor_batch.trim(), qty, tanggal_kadaluarsa],
        (insErr) => {
          if (insErr) {
            return conn.rollback(() => {
              conn.release();
              res.status(500).json({ error: insErr.message });
            });
          }

          syncObatFromBatches(conn, id, (syncErr, totalStok) => {
            if (syncErr) {
              return conn.rollback(() => {
                conn.release();
                res.status(500).json({ error: syncErr.message });
              });
            }

            const note = keterangan
              ? `${keterangan.trim()} (Batch ${nomor_batch.trim()})`
              : `Tambah batch ${nomor_batch.trim()}`;

            conn.query(
              "INSERT INTO riwayat_stok (obat_id, jenis_transaksi, jumlah, keterangan) VALUES (?, 'Masuk', ?, ?)",
              [id, qty, note],
              (logErr) => {
                if (logErr) {
                  return conn.rollback(() => {
                    conn.release();
                    res.status(500).json({ error: logErr.message });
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
                  res.status(201).json({
                    message: "Batch baru berhasil ditambahkan",
                    stok_baru: totalStok,
                  });
                });
              }
            );
          });
        }
      );
    });
  });
};

exports.getRiwayatStok = (req, res) => {
  const sql = `
    SELECT r.id, r.obat_id, o.kode_obat, o.nama_obat, o.satuan,
           r.jenis_transaksi, r.jumlah, r.keterangan, r.tanggal
    FROM riwayat_stok r
    JOIN obat o ON o.id = r.obat_id
    ORDER BY r.tanggal DESC, r.id DESC
    LIMIT 200
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

exports.catatTransaksiStok = (req, res) => {
  const { id } = req.params;
  const { jenis_transaksi, jumlah, keterangan, nomor_batch, tanggal_kadaluarsa } = req.body;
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

      conn.query(
        "SELECT id, stok, tanggal_kadaluarsa FROM obat WHERE id = ? FOR UPDATE",
        [id],
        (selErr, obatRows) => {
          if (selErr) {
            return conn.rollback(() => {
              conn.release();
              res.status(500).json({ error: selErr.message });
            });
          }
          if (obatRows.length === 0) {
            return conn.rollback(() => {
              conn.release();
              res.status(404).json({ message: "Data obat tidak ditemukan" });
            });
          }

          if (jenis_transaksi === "Masuk") {
            const batchCode =
              nomor_batch && nomor_batch.trim()
                ? nomor_batch.trim()
                : `BATCH-${Date.now().toString().slice(-5)}`;
            const expDate =
              tanggal_kadaluarsa || obatRows[0].tanggal_kadaluarsa;

            conn.query(
              "INSERT INTO batch_obat (obat_id, nomor_batch, stok, tanggal_kadaluarsa) VALUES (?, ?, ?, ?)",
              [id, batchCode, qty, expDate],
              (insBatchErr) => {
                if (insBatchErr) {
                  return conn.rollback(() => {
                    conn.release();
                    res.status(500).json({ error: insBatchErr.message });
                  });
                }

                syncObatFromBatches(conn, id, (syncErr, totalStok) => {
                  if (syncErr) {
                    return conn.rollback(() => {
                      conn.release();
                      res.status(500).json({ error: syncErr.message });
                    });
                  }

                  const note = keterangan
                    ? `${keterangan.trim()} (${batchCode})`
                    : `Stok masuk (${batchCode})`;

                  conn.query(
                    "INSERT INTO riwayat_stok (obat_id, jenis_transaksi, jumlah, keterangan) VALUES (?, 'Masuk', ?, ?)",
                    [id, qty, note],
                    (logErr) => {
                      if (logErr) {
                        return conn.rollback(() => {
                          conn.release();
                          res.status(500).json({ error: logErr.message });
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
                          message: "Stok masuk berhasil dicatat",
                          stok_baru: totalStok,
                        });
                      });
                    }
                  );
                });
              }
            );
            return;
          }

          // FEFO: potong stok dari batch dengan tanggal kadaluarsa terdekat
          conn.query(
            "SELECT id, nomor_batch, stok FROM batch_obat WHERE obat_id = ? AND stok > 0 ORDER BY tanggal_kadaluarsa ASC, id ASC FOR UPDATE",
            [id],
            (batchErr, batches) => {
              if (batchErr) {
                return conn.rollback(() => {
                  conn.release();
                  res.status(500).json({ error: batchErr.message });
                });
              }

              const totalAvailable = batches.reduce((acc, b) => acc + b.stok, 0);
              if (totalAvailable < qty) {
                return conn.rollback(() => {
                  conn.release();
                  res.status(400).json({
                    message: `Stok tidak mencukupi. Stok tersedia: ${totalAvailable}`,
                  });
                });
              }

              let remaining = qty;
              const usedBatches = [];
              const updates = [];

              for (const b of batches) {
                if (remaining <= 0) break;
                const take = Math.min(b.stok, remaining);
                remaining -= take;
                usedBatches.push(`${b.nomor_batch}:-${take}`);
                updates.push({ id: b.id, newStok: b.stok - take });
              }

              const applyNext = (idx) => {
                if (idx >= updates.length) {
                  return syncObatFromBatches(conn, id, (syncErr, totalStok) => {
                    if (syncErr) {
                      return conn.rollback(() => {
                        conn.release();
                        res.status(500).json({ error: syncErr.message });
                      });
                    }

                    const fefoNote = `FEFO [${usedBatches.join(", ")}]`;
                    const fullNote = keterangan
                      ? `${keterangan.trim()} — ${fefoNote}`
                      : fefoNote;

                    conn.query(
                      "INSERT INTO riwayat_stok (obat_id, jenis_transaksi, jumlah, keterangan) VALUES (?, 'Keluar', ?, ?)",
                      [id, qty, fullNote],
                      (logErr) => {
                        if (logErr) {
                          return conn.rollback(() => {
                            conn.release();
                            res.status(500).json({ error: logErr.message });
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
                            message: "Stok keluar (FEFO) berhasil dicatat",
                            stok_baru: totalStok,
                          });
                        });
                      }
                    );
                  });
                }

                const u = updates[idx];
                conn.query(
                  "UPDATE batch_obat SET stok = ? WHERE id = ?",
                  [u.newStok, u.id],
                  (uErr) => {
                    if (uErr) {
                      return conn.rollback(() => {
                        conn.release();
                        res.status(500).json({ error: uErr.message });
                      });
                    }
                    applyNext(idx + 1);
                  }
                );
              };

              applyNext(0);
            }
          );
        }
      );
    });
  });
};
