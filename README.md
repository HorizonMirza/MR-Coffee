# MR Coffee

Website CoffeeShop

![Tampilan beranda MR Coffee](img/preview-beranda.jpg)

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
