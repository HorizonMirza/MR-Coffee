# MR Coffee

Website kedai kopi untuk proyek Human–Computer Interaction. Pengunjung bisa melihat menu, menyaring produk, menyimpan keranjang, dan melihat arsip promo.

- [Demo website](https://horizonmirza.github.io/MR-Coffee/)
- [Rilis](https://github.com/HorizonMirza/MR-Coffee/releases/latest)
- [Package Docker](https://github.com/users/HorizonMirza/packages/container/package/mr-coffee)

**Stack** · HTML, CSS, JavaScript, Python, dan SQLite.

## Jalankan lokal

Butuh Python 3.12 atau lebih baru.

```sh
git clone https://github.com/HorizonMirza/MR-Coffee.git
cd MR-Coffee
python server.py
```

Buka [localhost:8080](http://127.0.0.1:8080/). Checkout dan formulir kontak tersedia di versi lokal. Data tersimpan di SQLite.

Untuk Docker, gunakan `docker run --rm -p 127.0.0.1:8080:8080 -v mr-coffee-data:/app/data ghcr.io/horizonmirza/mr-coffee:1.0.0`.
