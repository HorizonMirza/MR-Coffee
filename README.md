# MR Coffee

Jalankan dengan Python 3.12 atau lebih baru.

```powershell
python server.py
```

Buka [MR Coffee](http://127.0.0.1:8080/). Katalog dan materi Rewards dapat ditampilkan lewat server statis. Checkout dan formulir kontak memakai server Python yang menyimpan data ke `data/mr-coffee.sqlite3`. Data lokal tersebut dikecualikan dari Git. Checkout mencatat pesanan untuk diambil di kedai dan memberikan nomor referensi. Integrasi notifikasi, WhatsApp dan pembayaran belum dikonfigurasi. Promo bertanggal pada Rewards merupakan arsip desain lama.

Gunakan `python server.py --port 8081 --database path/to/test.sqlite3` untuk menjalankan pratinjau dengan basis data terpisah.
