const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database("./database/pelacak_uang.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS transaksi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tanggal TEXT NOT NULL,
      keterangan TEXT NOT NULL,
      jenis TEXT NOT NULL,
      nominal INTEGER NOT NULL
    )
  `);
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/api/transaksi", (req, res) => {

    const {
        tanggal,
        keterangan,
        jenis,
        nominal
    } = req.body;

    db.run(
        `
        INSERT INTO transaksi
        (
            tanggal,
            keterangan,
            jenis,
            nominal
        )
        VALUES (?, ?, ?, ?)
        `,
        [
            tanggal,
            keterangan,
            jenis,
            nominal
        ],
        function(err){

            if(err){
                return res.status(500).json(err);
            }

            res.json({
                message:"Transaksi berhasil disimpan"
            });

        }
    );

});

app.get("/api/transaksi", (req,res)=>{

    db.all(
        `
        SELECT *
        FROM transaksi
        ORDER BY id DESC
        `,
        [],
        (err,rows)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(rows);

        }
    );

});

app.delete("/api/transaksi/:id", (req, res) => {

    const id = req.params.id;

    db.run(
        `
        DELETE FROM transaksi
        WHERE id = ?
        `,
        [id],
        function(err){

            if(err){
                return res.status(500).json(err);
            }

            res.json({
                message:"Data berhasil dihapus"
            });

        }
    );

});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server berjalan di port ${PORT}`);
});