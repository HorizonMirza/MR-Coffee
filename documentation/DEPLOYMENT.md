# Deployment

## Local

Requires Python 3.12 or newer. There are no packages to install.

```sh
git clone https://github.com/HorizonMirza/MR-Coffee.git
cd MR-Coffee
python server.py
```

Open [localhost:8080](http://127.0.0.1:8080/). Orders and contact messages are saved in `data/mr-coffee.sqlite3`.

## Docker

```sh
docker run --rm -p 127.0.0.1:8080:8080 -v mr-coffee-data:/app/data ghcr.io/horizonmirza/mr-coffee:1.0.0
```

Publishing a GitHub release builds, tests, and publishes a new image through `.github/workflows/package.yml`.

## GitHub Pages

Every push to `main` publishes the website through `.github/workflows/pages.yml`. GitHub Pages cannot run `server.py`, so checkout and the contact form are hidden there.
