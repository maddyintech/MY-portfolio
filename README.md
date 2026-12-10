# Madhavatwork | Portfolio Website

A single-page personal portfolio for **Madhav Kumar** (AI/ML Engineer, Data Analyst and Python Developer), with interactive Python demos that run entirely in the browser.

**Live site:** add your GitHub Pages link here, for example `https://maddyintech.github.io/<repo-name>/`

## Highlights

- **SNS Analytics Dashboard:** paste stock-market headlines and get sentiment per headline, the companies and tickers mentioned, topics and an overall market mood (Bullish, Bearish or Neutral). The analysis is written in Python and runs in the visitor's browser through [Pyodide](https://pyodide.org). It uses a finance word-list with phrase, negation and intensifier rules. It is a transparent rule-based method, not a trained ML model, and it is not investment advice.
- **Python Playground:** write and run Python code (including Pandas) directly on the page, with no server.
- **Latest from GitHub:** a Python script and a scheduled GitHub Action refresh `data/repos.json` every week, and the site shows my newest repositories from it.
- **Live AI/ML headlines** from the Hacker News and dev.to public APIs.
- **3D neural-network background** and animated logo built with Three.js.
- **Dark and light themes** (remembered between visits), responsive layout, and support for the reduced-motion setting.
- **Contact form** delivered to email through Web3Forms.

## Sections

About, Resume, Experience, Education, Skills, Projects, Python Playground, Certificates, Extras, Services and Contact.

## Tech stack

| Area | Tools |
| --- | --- |
| Front end | HTML5, CSS3, JavaScript (ES6+) |
| 3D graphics | Three.js |
| Python in the browser | Pyodide (CPython compiled to WebAssembly) |
| Automation | Python (standard library only), GitHub Actions |
| Hosting | GitHub Pages (static) |

## Project structure

```
.
├── index.html                      # page markup
├── css/
│   └── style.css                   # all styles
├── js/
│   └── main.js                     # all behaviour (3D scene, theme, playground, dashboard, forms)
├── data/
│   └── repos.json                  # generated weekly by the script below
├── scripts/
│   └── update_data.py              # fetches my public repositories from the GitHub API
└── .github/workflows/
    └── update-data.yml             # weekly schedule that runs the script and commits the result
```

## Run it locally

The site is static, so any simple server works:

```bash
python -m http.server 8000
# open http://localhost:8000
```

Open it through a server rather than by double-clicking `index.html`, because the page loads `data/repos.json` with `fetch`.

To refresh the GitHub data by hand:

```bash
python scripts/update_data.py
```

## Deploy on GitHub Pages

1. Push these files to a repository.
2. In **Settings, Pages**, choose the `main` branch and the `/ (root)` folder.
3. In **Settings, Actions, General**, set workflow permissions to **Read and write**, so the weekly job can commit `data/repos.json`.
4. Open the **Actions** tab, choose **Update GitHub repos data** and press **Run workflow** once to fill in the data.

## Configuration

Settings live in the `CONFIG` object at the top of `js/main.js`:

- `demos` and `repos`: links for the project cards (an empty value hides the live-demo button).
- `contact`: the form endpoint. The Web3Forms access key is meant to be public, but restrict it to this site's domain in the Web3Forms dashboard.

## Author

**Madhav Kumar**: [GitHub](https://github.com/maddyintech) · [LinkedIn](https://www.linkedin.com/in/madhav-kumar-ab4bb6384)
