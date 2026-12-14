import argparse
from datetime import datetime, timezone
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import sqlite3
from urllib.parse import urlsplit
from uuid import UUID


ROOT = Path(__file__).resolve().parent
CATALOG = {
    item["id"]: item
    for item in json.loads((ROOT / "js" / "catalog.json").read_text(encoding="utf-8"))
}
MAX_QUANTITY = 20
EMAIL = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")
SCHEMA = """
CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    request TEXT NOT NULL,
    response TEXT NOT NULL,
    created_at TEXT NOT NULL
);
"""
PAGES = {
    "/HTML/index.html", "/HTML/menu.html", "/HTML/aboutus.html", "/HTML/rewards.html",
}


class InvalidSubmission(ValueError):
    pass


def clean_text(payload, name, label, limit, required=True):
    value = payload.get(name, "")
    if not isinstance(value, str):
        raise InvalidSubmission(f"{label} tidak valid.")
    value = value.strip()
    if (required and not value) or len(value) > limit:
        raise InvalidSubmission(f"Periksa kembali {label.lower()}. Maksimal {limit} karakter.")
    return value


def prepare_submission(kind, payload, reference):
    customer = {
        "name": clean_text(payload, "name", "Nama", 100),
        "email": clean_text(payload, "email", "Email", 160),
    }
    if not EMAIL.fullmatch(customer["email"]):
        raise InvalidSubmission("Masukkan alamat email yang valid.")
    if kind == "contact":
        customer["message"] = clean_text(payload, "message", "Pesan", 1000)
        return customer, {"reference": f"MSG-{reference[:8].upper()}"}

    customer["note"] = clean_text(payload, "note", "Catatan", 300, required=False)
    lines = payload.get("items")
    if not isinstance(lines, list) or not 1 <= len(lines) <= len(CATALOG):
        raise InvalidSubmission("Pilih setidaknya satu produk.")
    quantities = {}
    for line in lines:
        if not isinstance(line, dict):
            raise InvalidSubmission("Detail produk tidak valid.")
        item_id, quantity = line.get("id"), line.get("quantity")
        if type(item_id) is not int or item_id not in CATALOG or item_id in quantities:
            raise InvalidSubmission("Produk dalam keranjang tidak valid.")
        if type(quantity) is not int or not 1 <= quantity <= MAX_QUANTITY:
            raise InvalidSubmission(f"Jumlah per produk harus antara 1 dan {MAX_QUANTITY}.")
        quantities[item_id] = quantity
    items = [
        {
            "id": item_id,
            "name": CATALOG[item_id]["name"],
            "unitPrice": CATALOG[item_id]["price"],
            "quantity": quantity,
        }
        for item_id, quantity in sorted(quantities.items())
    ]
    total = sum(item["unitPrice"] * item["quantity"] for item in items)
    return {**customer, "items": items}, {
        "reference": f"MRC-{reference[:8].upper()}",
        "total": total,
    }


class CoffeeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, database, **kwargs):
        self.database = database
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = urlsplit(self.path).path
        if path == "/":
            self.send_response(HTTPStatus.FOUND)
            self.send_header("Location", "/HTML/index.html")
            self.end_headers()
            return None
        target = Path(self.translate_path(path)).resolve()
        allowed = (
            path in PAGES and target.parent == ROOT / "HTML"
            or path == "/CSS/style.css" and target == ROOT / "CSS" / "style.css"
            or path in {"/js/app.js", "/js/script.js", "/js/catalog.json"}
            and target.parent == ROOT / "js"
            or path == "/img/mr-coffee-icon.png" and target == ROOT / "img" / "mr-coffee-icon.png"
            or target.parent == ROOT / "img" / "webp" and target.suffix == ".webp"
        )
        if not allowed or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return None
        return super().send_head()

    def respond_json(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        routes = {"/api/orders": "order", "/api/contact": "contact"}
        kind = routes.get(urlsplit(self.path).path)
        if kind is None:
            self.respond_json(HTTPStatus.NOT_FOUND, {"message": "Halaman tidak ditemukan."})
            return
        if self.headers.get_content_type() != "application/json":
            self.respond_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"message": "Format permintaan tidak didukung."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 16_384:
                raise InvalidSubmission("Ukuran permintaan tidak valid.")
            payload = json.loads(self.rfile.read(length))
            if not isinstance(payload, dict):
                raise InvalidSubmission("Data permintaan tidak valid.")
            reference = UUID(str(payload.get("requestId", ""))).hex
            request, response = prepare_submission(kind, payload, reference)
        except (UnicodeError, ValueError) as error:
            message = str(error) if isinstance(error, InvalidSubmission) else "Data permintaan tidak valid."
            self.respond_json(HTTPStatus.BAD_REQUEST, {"message": message})
            return

        encoded_request = json.dumps(request, sort_keys=True, ensure_ascii=False)
        try:
            with sqlite3.connect(self.database, autocommit=False) as database:
                database.execute(
                    """INSERT INTO submissions (id, kind, request, response, created_at)
                       VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING""",
                    (reference, kind, encoded_request, json.dumps(response), datetime.now(timezone.utc).isoformat()),
                )
                saved_kind, saved_request, saved_response = database.execute(
                    "SELECT kind, request, response FROM submissions WHERE id = ?", (reference,)
                ).fetchone()
        except sqlite3.Error:
            self.log_error("Could not save %s submission", kind)
            self.respond_json(HTTPStatus.SERVICE_UNAVAILABLE, {"message": "Data belum tersimpan. Coba lagi sebentar."})
            return
        if saved_kind != kind or saved_request != encoded_request:
            self.respond_json(HTTPStatus.CONFLICT, {"message": "Permintaan berubah. Periksa data dan coba lagi."})
            return
        self.respond_json(HTTPStatus.CREATED, json.loads(saved_response))


def main():
    parser = argparse.ArgumentParser(description="Jalankan pratinjau lokal MR Coffee.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--database", type=Path, default=ROOT / "data" / "mr-coffee.sqlite3")
    args = parser.parse_args()
    args.database.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(args.database) as database:
        database.executescript(SCHEMA)
    handler = partial(CoffeeHandler, database=args.database)
    with ThreadingHTTPServer((args.host, args.port), handler) as server:
        print(f"MR Coffee tersedia di http://{args.host}:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
