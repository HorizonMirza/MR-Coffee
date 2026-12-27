# MR Coffee

**Live:** [horizonmirza.github.io/MR-Coffee](https://horizonmirza.github.io/MR-Coffee/)

![MR Coffee homepage](documentation/screenshots/homepage.jpg)

The live website is a preview. Checkout and the contact form work when the app runs [locally or with Docker](documentation/DEPLOYMENT.md).

## Tech Stack

| Layer | Tools |
|---|---|
| **Frontend** | HTML, CSS, JavaScript |
| **Backend** | Python 3.12 standard library, SQLite |
| **Design** | Figma |
| **Deployment** | GitHub Pages (Website) & Docker (Full App) |

## Project Structure

```text
MR-Coffee/
├── .github/workflows/                      # GitHub Pages & Docker package publishing
├── CSS/style.css                           # Website styles
├── HTML/                                   # Home, Menu, Rewards & About pages
├── img/
│   ├── mr-coffee-icon.png                  # Browser tab icon
│   └── webp/                               # Hero, menu, promo & founder images
├── js/
│   ├── app.js                              # Cart storage & form requests
│   ├── catalog.json                        # Menu items & prices
│   └── script.js                           # Page interactions
├── documentation/
│   ├── screenshots/                        # Image shown in this README
│   ├── DEPLOYMENT.md                       # Local, Docker & GitHub Pages guide
│   ├── Dokumen HCI Mirza 2802394153.docx   # HCI project document (Bahasa Indonesia)
│   └── figma.fig                           # Figma design file
├── server.py                               # Local server, orders & contact messages
├── Dockerfile                              # Container image
├── LICENSE                                 # Copyright & terms of use
└── README.md                               # Project overview
```

© Muhammad Mirza Wirya. [All rights reserved](LICENSE).
