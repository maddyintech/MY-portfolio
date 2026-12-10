


JS icon
script
// ===================== CONFIG (edit these) =====================
const CONFIG = {
  // Paste live demo links (for example Hugging Face Spaces). Leave "" to keep the button hidden.
  demos: { sns: "", dressing: "" },
  // Paste the exact repository links. Leave "" to link to your GitHub profile instead.
  repos: { sns: "", dressing: "" },
  pyodideBase: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",

  // Contact form: where the message is sent. Pick ONE option:
  //  A) FormSubmit (default, no sign-up): the very first message triggers an activation email
  //     to your inbox. Click the link in it once, after that every message arrives in your mail.
  //  B) Web3Forms: endpoint "https://api.web3forms.com/submit" and extra: { access_key: "YOUR_KEY" }
  //  C) Your own Python API (contact_api.py): endpoint "https://YOUR-SERVICE.onrender.com/contact", extra: {}
  contact: {
    endpoint: "https://api.web3forms.com/submit",
    extra: {
      access_key: "2f258f0c-761e-4c28-bf15-2a729a675195",
      subject: "New message from your portfolio website"
    }
  }
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===================== Theme toggle =====================
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const htmlElement = document.documentElement;

function safeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function safeSet(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } }

const savedTheme = safeGet('portfolio-theme') || 'dark';
htmlElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggleBtn.addEventListener('click', () => {
  const currentTheme = htmlElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  htmlElement.setAttribute('data-theme', newTheme);
  safeSet('portfolio-theme', newTheme);
  updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
  if (theme === 'light') {
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
  } else {
    themeIcon.classList.remove('fa-sun');
    themeIcon.classList.add('fa-moon');
  }
}

// ===================== Mobile menu =====================
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const menuIcon = document.getElementById('menuIcon');

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuIcon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
}
menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// ===================== Time-of-day greeting =====================
function updateGreeting() {
  const hour = new Date().getHours();
  const greetingText = document.getElementById('greetingText');
  if (hour >= 5 && hour < 12) {
    greetingText.textContent = "☀️ Initializing Morning Systems! Welcome to my portfolio";
  } else if (hour >= 12 && hour < 17) {
    greetingText.textContent = "⚡ High-performance afternoon! Welcome to my workspace";
  } else {
    greetingText.textContent = "🌙 Night-mode active & debugging! Welcome to my portfolio";
  }
}
updateGreeting();

// ===================== Navbar letter cycling =====================
const matrixLetter = document.getElementById('matrixLetter');
const madhavName = "MADHAV";
let letterIndex = 0;
if (!prefersReducedMotion) {
  setInterval(() => {
    letterIndex = (letterIndex + 1) % madhavName.length;
    matrixLetter.textContent = madhavName[letterIndex];
  }, 1500);
}

// ===================== Three.js (wrapped so the site still works without WebGL) =====================
function initThree() {
  // Mini rotating hexagon in the navbar
  const navContainer = document.getElementById('navbar-3d-canvas');
  const navScene = new THREE.Scene();
  const navCamera = new THREE.PerspectiveCamera(50, 75 / 44, 0.1, 1000);
  navCamera.position.z = 2.5;

  const navRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  navRenderer.setSize(75, 44);
  navRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  navContainer.appendChild(navRenderer.domElement);

  // Radius, radius, height, 6 segments = hexagon pillar
  const navGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.9, 6);
  const navMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.45 });
  const navMesh = new THREE.Mesh(navGeo, navMat);
  navScene.add(navMesh);

  function animateNav3D() {
    requestAnimationFrame(animateNav3D);
    navMesh.rotation.x += 0.01;
    navMesh.rotation.y += 0.015;
    navRenderer.render(navScene, navCamera);
  }

  // Interactive neural-network background
  const container = document.getElementById('bg-canvas-container');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 3.5;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Fewer points on small screens keeps phones smooth
  const particleCount = window.innerWidth < 768 ? 220 : 400;
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 10;
  }
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.025, color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.15 });
  const lineGeometry = new THREE.BufferGeometry();
  const linePositions = [];
  for (let i = 0; i < particleCount; i++) {
    for (let j = i + 1; j < particleCount; j++) {
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 1.4) {
        linePositions.push(
          positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
          positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
        );
      }
    }
  }
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const neuralMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
  scene.add(neuralMesh);

  let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
  document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) - 0.5;
    mouseY = (event.clientY / window.innerHeight) - 0.5;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;
    particles.rotation.y = elapsedTime * 0.04 + (targetX * 0.8);
    particles.rotation.x = elapsedTime * 0.02 + (targetY * 0.8);
    neuralMesh.rotation.y = particles.rotation.y;
    neuralMesh.rotation.x = particles.rotation.x;
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (prefersReducedMotion) renderer.render(scene, camera);
  });

  if (prefersReducedMotion) {
    // Visitors who asked for less motion get a still picture instead of an animation
    navRenderer.render(navScene, navCamera);
    renderer.render(scene, camera);
  } else {
    animateNav3D();
    animate();
  }
}

try {
  if (window.THREE) initThree();
} catch (err) {
  console.warn('3D graphics are unavailable on this device:', err);
}

// ===================== Project links from CONFIG =====================
document.querySelectorAll('[data-repo]').forEach((a) => {
  const url = CONFIG.repos[a.dataset.repo];
  if (url) a.href = url;
});
document.querySelectorAll('[data-demo]').forEach((a) => {
  const url = CONFIG.demos[a.dataset.demo];
  if (url) { a.href = url; a.hidden = false; }
});

// Hide "Verify Credential" buttons that still have the placeholder "#" link
document.querySelectorAll('.certificate-link[href="#"]').forEach((a) => { a.hidden = true; });

// ===================== Contact form (sends without leaving the page) =====================
(function () {
  const form = document.getElementById('contactForm');
  const nameEl = document.getElementById('cfName');
  const emailEl = document.getElementById('cfEmail');
  const msgEl = document.getElementById('cfMessage');
  const honeyEl = document.getElementById('cfHoney');
  const sendBtn = document.getElementById('cfSend');
  const statusEl = document.getElementById('cfStatus');
  const countEl = document.getElementById('cfCount');
  const sendLabel = sendBtn.innerHTML;
  let lastSent = 0;

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'form-status' + (kind ? ' ' + kind : '');
  }
  function markInvalid(el, bad) { el.setAttribute('aria-invalid', bad ? 'true' : 'false'); }

  msgEl.addEventListener('input', () => { countEl.textContent = msgEl.value.length + ' / 2000'; });
  [nameEl, emailEl, msgEl].forEach((el) => el.addEventListener('input', () => markInvalid(el, false)));

  if (!CONFIG.contact || !CONFIG.contact.endpoint) {
    sendBtn.disabled = true;
    setStatus('The contact form is not set up yet. Please use the Send Email button below.', 'err');
    return;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const message = msgEl.value.trim();

    // 1) Validate
    const problems = [];
    if (name.length < 2) problems.push([nameEl, 'Please enter your name.']);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) problems.push([emailEl, 'Please enter a valid email address.']);
    if (message.length < 10) problems.push([msgEl, 'Please write a message (at least 10 characters).']);
    [nameEl, emailEl, msgEl].forEach((el) => markInvalid(el, false));
    if (problems.length) {
      problems.forEach(([el]) => markInvalid(el, true));
      setStatus(problems[0][1], 'err');
      problems[0][0].focus();
      return;
    }

    // 2) Spam trap: bots fill the hidden field. Pretend success, send nothing.
    if (honeyEl.value) { form.reset(); setStatus('Thank you! Your message has been sent.', 'ok'); return; }

    // 3) Simple throttle against double clicks
    if (Date.now() - lastSent < 15000) { setStatus('Please wait a few seconds before sending another message.', 'err'); return; }

    // 4) Send
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
    setStatus('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const payload = Object.assign({}, CONFIG.contact.extra || {}, { name: name, email: email, message: message });
      const res = await fetch(CONFIG.contact.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      let data = null;
      try { data = await res.json(); } catch (err) { /* response was not JSON */ }
      const rejected = data && (data.success === false || data.success === 'false' || data.ok === false);
      if (!res.ok || rejected) {
        console.error('Contact form: the mail service answered with status', res.status, data);
        throw new Error('Send failed with status ' + res.status);
      }

      lastSent = Date.now();
      form.reset();
      countEl.textContent = '0 / 2000';
      setStatus('Thank you, ' + name + '! Your message has been sent. I will reply to ' + email + '.', 'ok');
    } catch (err) {
      console.error('Contact form failed:', err);
      setStatus('Sorry, the message could not be sent right now. Your text is still here. Please try again, or use the Send Email button below.', 'err');
    } finally {
      clearTimeout(timer);
      sendBtn.disabled = false;
      sendBtn.innerHTML = sendLabel;
    }
  });
})();

// ===================== Python playground (Pyodide, loaded only on first Run) =====================
const PY_EXAMPLES = {
  "sentiment": "# Simple word-list sentiment demo (not a trained ML model)\ntext = \"Markets rally as strong earnings boost investor confidence\"\n\npositive = {\"rally\", \"strong\", \"boost\", \"gain\", \"growth\", \"profit\", \"surge\", \"confidence\", \"beat\"}\nnegative = {\"fall\", \"drop\", \"loss\", \"weak\", \"crash\", \"decline\", \"fear\", \"miss\", \"cut\"}\n\nwords = [w.strip(\".,!?\").lower() for w in text.split()]\nscore = sum(w in positive for w in words) - sum(w in negative for w in words)\nlabel = \"Positive\" if score > 0 else \"Negative\" if score < 0 else \"Neutral\"\n\nprint(\"Words    :\", len(words))\nprint(\"Score    :\", score)\nprint(\"Sentiment:\", label)\n",
  "words": "# Word frequency with collections.Counter\nfrom collections import Counter\n\ntext = \"data cleaning comes first then analysis then models then reports and then more data\"\ncounts = Counter(text.split())\n\nfor word, n in counts.most_common(5):\n    print(f\"{word:<10} {'#' * n} ({n})\")\n",
  "stats": "# Quick statistics with the standard library\nimport statistics as st\n\nscores = [72, 85, 90, 66, 78, 95, 88]\n\nprint(\"Count :\", len(scores))\nprint(\"Mean  :\", round(st.mean(scores), 2))\nprint(\"Median:\", st.median(scores))\nprint(\"Stdev :\", round(st.stdev(scores), 2))\nprint(\"Range :\", min(scores), \"to\", max(scores))\n",
  "pandas": "# Pandas example (the first run downloads extra packages, so it is slower)\nimport pandas as pd\n\ndf = pd.DataFrame({\n    \"sentiment\": [\"Positive\", \"Negative\", \"Neutral\", \"Positive\", \"Positive\", \"Negative\"],\n    \"score\": [0.8, -0.6, 0.0, 0.5, 0.9, -0.3],\n})\n\nprint(df.groupby(\"sentiment\")[\"score\"].agg([\"count\", \"mean\"]).round(2))\n"
};

const pyCode = document.getElementById('pyCode');
const pyOut = document.getElementById('pyOut');
const pyRun = document.getElementById('pyRun');
const pyReset = document.getElementById('pyReset');
const pyExample = document.getElementById('pyExample');
const pyStatus = document.getElementById('pyStatus');
let pyPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not download Python. Check your internet connection and try again.'));
    document.head.appendChild(s);
  });
}

function getPyodide() {
  if (!pyPromise) {
    pyPromise = loadScript(CONFIG.pyodideBase + 'pyodide.js')
      .then(() => loadPyodide({ indexURL: CONFIG.pyodideBase }))
      .catch((err) => { pyPromise = null; throw err; });
  }
  return pyPromise;
}

function showExample() {
  pyCode.value = PY_EXAMPLES[pyExample.value];
  pyOut.textContent = 'Press Run to see the output.';
}
pyExample.addEventListener('change', showExample);
pyReset.addEventListener('click', showExample);
showExample();

// Tab key inserts spaces instead of leaving the editor (Esc then Tab moves focus on)
let pyTabTrap = true;
pyCode.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { pyTabTrap = false; return; }
  if (e.key === 'Tab' && pyTabTrap && !e.shiftKey) {
    e.preventDefault();
    const start = pyCode.selectionStart;
    pyCode.setRangeText('    ', start, pyCode.selectionEnd, 'end');
  } else if (e.key !== 'Shift') {
    pyTabTrap = true;
  }
});

pyRun.addEventListener('click', async () => {
  pyRun.disabled = true;
  pyOut.textContent = '';
  try {
    const firstRun = !pyPromise;
    pyStatus.textContent = firstRun ? 'Loading Python (first run only)…' : 'Running…';
    const py = await getPyodide();

    let out = '';
    py.setStdout({ batched: (msg) => { out += msg + '\n'; } });
    py.setStderr({ batched: (msg) => { out += msg + '\n'; } });

    pyStatus.textContent = 'Checking imports…';
    await py.loadPackagesFromImports(pyCode.value);

    pyStatus.textContent = 'Running…';
    const scope = py.globals.get('dict')();   // fresh variables for every run
    try {
      await py.runPythonAsync(pyCode.value, { globals: scope });
    } finally {
      scope.destroy();
    }
    pyOut.textContent = out || '(no output: use print() to show results)';
    pyStatus.textContent = 'Done';
  } catch (err) {
    const lines = String((err && err.message) || err).trim().split('\n');
    pyOut.textContent = lines.slice(-6).join('\n');
    pyStatus.textContent = 'Error';
  } finally {
    pyRun.disabled = false;
  }
});

// ===================== SNS Analytics Dashboard (Pyodide, standard library only) =====================
const SNS_PY = String.raw`
import json, re
from collections import Counter

def forms(words):
    out = set()
    for w in words.split():
        out.add(w)
        if w.endswith("e"):
            out.update([w + "s", w + "d", w[:-1] + "ing"])
        elif w.endswith("y") and len(w) > 3:
            out.update([w[:-1] + "ies", w[:-1] + "ied", w + "ing"])
        else:
            out.update([w + "s", w + "es", w + "ed", w + "ing"])
    return out

def lex(tiers):
    d = {}
    for weight, words in tiers:
        for f in forms(words):
            d.setdefault(f, weight)
    return d

POS = lex([
  (3.0, "soar skyrocket surge boom bullish breakthrough blockbuster stellar spectacular"),
  (2.0, "rally rise jump climb gain profit beat outperform upgrade growth expand recover rebound boost strong robust win succeed approve dividend buyback optimism optimistic confident upbeat thrive lift advance"),
  (1.0, "improve steady stable resilient support positive opportunity benefit accelerate cheer ease recovery strength expansion approval profitable success successful confidence"),
])
NEG = lex([
  (3.0, "crash plunge plummet collapse bankrupt bankruptcy fraud scandal default bearish meltdown tumble"),
  (2.0, "fall drop decline slump sink slide lose loss weak miss downgrade lawsuit probe investigate investigation fine penalty recession layoff slash warn fear worry volatile tariff shutdown halt crisis debt risk pressure slowdown shortage weakness concern concerns losses"),
  (1.0, "dip uncertain uncertainty challenge struggle delay cautious caution hike slow inflation sluggish"),
])
PHRASES = {
  ("all","time","high"):3.0, ("record","high"):2.5, ("record","profit"):3.0, ("record","revenue"):2.5, ("record","profits"):3.0,
  ("beat","estimates"):2.5, ("beats","estimates"):2.5, ("beat","expectations"):2.5, ("beats","expectations"):2.5,
  ("tops","estimates"):2.5, ("top","estimates"):2.5, ("topped","estimates"):2.5,
  ("rate","cut"):1.5, ("rate","cuts"):1.5, ("raises","guidance"):2.0, ("raised","guidance"):2.0, ("raise","guidance"):2.0,
  ("strong","earnings"):2.5, ("upbeat","outlook"):2.5, ("share","buyback"):2.0, ("buy","rating"):2.0, ("raises","dividend"):2.0,
  ("price","target","raised"):2.0,
  ("miss","estimates"):-2.5, ("misses","estimates"):-2.5, ("missed","estimates"):-2.5,
  ("miss","expectations"):-2.5, ("misses","expectations"):-2.5, ("missed","expectations"):-2.5,
  ("rate","hike"):-1.5, ("rate","hikes"):-1.5, ("profit","warning"):-3.0, ("job","cuts"):-2.5, ("sell","off"):-2.5,
  ("cuts","guidance"):-2.5, ("cut","guidance"):-2.5, ("lowers","guidance"):-2.5, ("lowered","guidance"):-2.5,
  ("sell","rating"):-2.0, ("record","low"):-3.0, ("all","time","low"):-3.0, ("price","target","cut"):-2.0,
  ("trade","war"):-2.5, ("default","risk"):-3.0, ("margin","call"):-2.0, ("short","seller"):-1.5, ("short","sellers"):-1.5,
}
NEGATORS = {"not","no","never","without","cant","cannot","dont","doesnt","didnt","isnt","wasnt","wont","arent","neither","nor","fails","failed"}
BREAKERS = {"but","however","while","though","although","as","and"}
BOOST = {"very":1.5,"extremely":2.0,"sharply":1.5,"steeply":1.5,"heavily":1.5,"significantly":1.5,"hugely":1.5,
         "slightly":0.5,"marginally":0.5,"modestly":0.6,"somewhat":0.7}
STOP = set("a an the and or but if of to in on at by for with from as is are was were be been it its this that these those i you he she we they my your our their me him her us them there here than then so too very can will just also have has had do does did not no after over into amid says said say new year week day more most than up out about against between during while across per via".split())
GENERIC = set("stock stocks share shares market markets company companies report reports reported investors investor trading traders trade".split())

COMPANIES = {
  "apple":"AAPL","microsoft":"MSFT","google":"GOOGL","alphabet":"GOOGL","amazon":"AMZN","tesla":"TSLA","nvidia":"NVDA",
  "meta":"META","facebook":"META","netflix":"NFLX","intel":"INTC","amd":"AMD","oracle":"ORCL","ibm":"IBM","boeing":"BA",
  "jpmorgan":"JPM","goldman sachs":"GS","walmart":"WMT","disney":"DIS","coca-cola":"KO","pfizer":"PFE","exxon":"XOM",
  "reliance":"RELIANCE","tcs":"TCS","infosys":"INFY","wipro":"WIPRO","hdfc":"HDFC","icici":"ICICI","sbi":"SBI",
  "adani":"ADANI","tata motors":"TATAMOTORS","tata steel":"TATASTEEL","bharti airtel":"AIRTEL","zomato":"ZOMATO","paytm":"PAYTM",
  "bitcoin":"BTC","ethereum":"ETH","nifty":"NIFTY","sensex":"SENSEX","s&p 500":"S&P500","dow jones":"DOW","dow":"DOW","nasdaq":"NASDAQ",
  "nikkei":"NIKKEI","ftse":"FTSE",
}
TOPICS = {
  "Earnings": "earnings revenue profit profits quarter quarterly results guidance eps sales dividend",
  "Rates & Inflation": "inflation rate rates fed rbi cpi interest yield yields",
  "M&A & Deals": "merger acquisition acquire acquires takeover buyout stake deal",
  "Regulation & Legal": "sec lawsuit probe regulator regulation ban fine antitrust court investigation sebi",
  "Crypto": "bitcoin ethereum crypto",
  "Commodities": "oil crude gold silver opec",
  "Jobs": "layoffs layoff jobs hiring",
  "Macro & Trade": "tariff tariffs gdp recession trade economy",
}
TOKEN = re.compile(r"[A-Za-z']+")
CASHTAG = re.compile(r"\$([A-Z]{1,5})\b")
EXCH = re.compile(r"\b(?:NASDAQ|NYSE|NSE|BSE)\s*:\s*([A-Z&\-]{1,12})")

def label_of(score):
    return "Positive" if score > 0.15 else "Negative" if score < -0.15 else "Neutral"

def score_line(text):
    toks = [(m.start(), m.end(), m.group().lower().replace("'", "")) for m in TOKEN.finditer(text)]
    words = [t[2] for t in toks]
    vals = [0.0] * len(words)
    signs = [0] * len(words)
    i = 0
    while i < len(words):
        hit = None
        for n in (3, 2):
            key = tuple(words[i:i+n])
            if len(key) == n and key in PHRASES:
                hit = (n, PHRASES[key]); break
        if not hit:
            v = POS.get(words[i]) or -NEG.get(words[i], 0)
            if v:
                hit = (1, v)
        if hit:
            n, v = hit
            j = i - 1
            if j >= 0 and words[j] in BOOST:
                v *= BOOST[words[j]]
            k = i - 1
            while k >= 0 and k >= i - 3 and words[k] not in BREAKERS:
                if words[k] in NEGATORS:
                    v = -0.8 * v; break
                k -= 1
            vals[i] = v
            for q in range(i, i + n):
                signs[q] = 1 if v > 0 else -1
            i += n
        else:
            i += 1
    total = sum(vals)
    score = total / ((total * total + 4) ** 0.5)
    segs, last = [], 0
    for idx, (s, e, w) in enumerate(toks):
        sg = signs[idx]
        if sg == 0:
            continue
        gap = text[last:s]
        if segs and segs[-1][1] == sg and last > 0 and re.fullmatch(r"[\s\-]*", gap):
            segs[-1][0] += gap + text[s:e]
        else:
            if s > last: segs.append([gap, 0])
            segs.append([text[s:e], sg])
        last = e
    if last < len(text): segs.append([text[last:], 0])
    return score, segs, words

def find_tickers(text, words):
    found = []
    low = " " + text.lower() + " "
    for t in CASHTAG.findall(text) + EXCH.findall(text):
        found.append(t)
    for name, sym in COMPANIES.items():
        if re.search(r"(?<![a-z0-9])" + re.escape(name) + r"(?![a-z0-9])", low):
            found.append(sym)
    seen, out = set(), []
    for t in found:
        if t not in seen:
            seen.add(t); out.append(t)
    return out

def sns_analyze(text):
    lines = [l.strip() for l in text.replace("\r", "").split("\n") if l.strip()]
    if len(lines) == 1 and len(lines[0]) > 250:
        lines = [s.strip() for s in re.split(r"(?<=[.!?])\s+", lines[0]) if s.strip()]
    lines = [l[:300] for l in lines[:40]]
    items, kw = [], Counter()
    tick_scores, topic_scores = {}, {}
    for line in lines:
        score, segs, words = score_line(line)
        tickers = find_tickers(line, words)
        wset = set(words)
        topics = [t for t, ws in TOPICS.items() if wset & set(ws.split())]
        for w in words:
            if w not in STOP and w not in GENERIC and len(w) > 2:
                kw[w] += 1
        for t in tickers: tick_scores.setdefault(t, []).append(score)
        for t in topics: topic_scores.setdefault(t, []).append(score)
        items.append({"text": line, "score": round(score, 2), "label": label_of(score),
                      "segments": segs, "tickers": tickers, "topics": topics})
    n = len(items)
    mean = sum(i["score"] for i in items) / n if n else 0.0
    counts = Counter(i["label"] for i in items)
    mood = "Bullish" if mean > 0.1 else "Bearish" if mean < -0.1 else "Neutral / Mixed"
    def agg(d):
        return sorted(([k, len(v), round(sum(v) / len(v), 2)] for k, v in d.items()), key=lambda x: (-x[1], x[0]))
    return json.dumps({
        "mood": mood, "mean": round(mean, 2), "total": n,
        "pos": counts.get("Positive", 0), "neu": counts.get("Neutral", 0), "neg": counts.get("Negative", 0),
        "tickers": agg(tick_scores)[:12], "topics": agg(topic_scores),
        "keywords": kw.most_common(10), "items": items})
`;

(function () {
  const $ = (id) => document.getElementById(id);
  const box = $('snsText'), runBtn = $('snsRun'), status = $('snsStatus'), result = $('snsResult');
  if (!box || !runBtn) return;
  $('snsCode').textContent = SNS_PY.trim();
  const SAMPLE = [
    'Nvidia surges to record high as AI chip demand beats expectations',
    'Tesla shares tumble after weak deliveries and profit warning',
    'Sensex jumps 800 points as banks rally on strong quarterly earnings',
    'Reliance announces share buyback and raises dividend',
    'Infosys cuts revenue guidance, shares slide in early trade',
    'Fed holds rates steady, markets stay cautious ahead of inflation data',
    'Bitcoin plunges as regulators launch probe into major crypto exchange',
    'Apple faces antitrust lawsuit but analysts remain confident on growth',
    'Oil prices dip as demand outlook weakens; Nifty ends flat',
    'Amazon announces job cuts as retail slowdown pressures margins',
    'Microsoft upgrade lifts investor optimism, stock hits all-time high',
    'Adani shares crash amid fraud allegations and debt concerns'
  ].join('\n');
  $('snsSample').addEventListener('click', () => { box.value = SAMPLE; box.focus(); });
  $('snsClear').addEventListener('click', () => { box.value = ''; result.classList.remove('show'); status.textContent = 'Cleared'; box.focus(); });
  box.value = SAMPLE;
  let defined = false;
  const sign = (v) => (v > 0 ? '+' : '') + v.toFixed(2);
  const cls = (v) => v > 0.15 ? 'pos' : v < -0.15 ? 'neg' : 'neu';
  function chip(parent, text, extra, kind) {
    const el = document.createElement('span');
    el.className = 'sns-chip' + (kind ? ' c-' + kind : '');
    el.appendChild(document.createTextNode(text));
    if (extra) { const e = document.createElement('em'); e.className = kind ? 'sns-' + kind : ''; e.textContent = extra; el.appendChild(e); }
    parent.appendChild(el);
  }

  runBtn.addEventListener('click', async () => {
    const text = box.value.trim();
    if (!text) { status.textContent = 'Please paste some stock news first.'; box.focus(); return; }
    runBtn.disabled = true;
    try {
      status.textContent = !pyPromise ? 'Loading Python (first run only)…' : 'Analyzing…';
      const py = await getPyodide();
      if (!defined) { py.runPython(SNS_PY); defined = true; }
      const fn = py.globals.get('sns_analyze');
      let r;
      try { r = JSON.parse(fn(text)); } finally { fn.destroy(); }

      const mood = $('snsMood');
      mood.textContent = r.mood;
      mood.className = 'sns-mood-label sns-' + (r.mood === 'Bullish' ? 'pos' : r.mood === 'Bearish' ? 'neg' : 'neu');
      $('snsAvg').textContent = 'Average ' + sign(r.mean);
      $('snsDot').style.left = ((Math.max(-1, Math.min(1, r.mean)) + 1) / 2 * 100).toFixed(1) + '%';
      $('snsTotal').textContent = r.total;
      $('snsPos').textContent = r.pos; $('snsNeu').textContent = r.neu; $('snsNeg').textContent = r.neg;
      const bars = $('snsDist').children, t = Math.max(1, r.total);
      bars[0].style.width = (r.pos / t * 100) + '%';
      bars[1].style.width = (r.neu / t * 100) + '%';
      bars[2].style.width = (r.neg / t * 100) + '%';

      const tk = $('snsTickers'); tk.textContent = '';
      if (!r.tickers.length) tk.textContent = 'None recognized.';
      r.tickers.forEach(([s, n, avg]) => chip(tk, s + (n > 1 ? ' ×' + n : ''), sign(avg), cls(avg)));
      const tp = $('snsTopics'); tp.textContent = '';
      if (!r.topics.length) tp.textContent = 'None recognized.';
      r.topics.forEach(([s, n, avg]) => chip(tp, s + (n > 1 ? ' ×' + n : ''), sign(avg), cls(avg)));
      const kw = $('snsKw'); kw.textContent = '';
      if (!r.keywords.length) kw.textContent = 'No keywords found.';
      r.keywords.forEach(([w, n]) => chip(kw, w, '×' + n, ''));

      const list = $('snsList'); list.textContent = '';
      r.items.forEach((it) => {
        const c = cls(it.score);
        const row = document.createElement('div'); row.className = 'sns-row r-' + c;
        const top = document.createElement('div'); top.className = 'sns-rowtop';
        const lab = document.createElement('span'); lab.className = 'sns-' + c; lab.textContent = it.label;
        const sc = document.createElement('span'); sc.className = 'sns-' + c; sc.textContent = sign(it.score);
        top.append(lab, sc);
        const txt = document.createElement('div'); txt.className = 'sns-rowtxt';
        it.segments.forEach(([s, v]) => {
          if (!v) { txt.appendChild(document.createTextNode(s)); return; }
          const w = document.createElement('span'); w.className = v > 0 ? 'w-pos' : 'w-neg'; w.textContent = s; txt.appendChild(w);
        });
        row.append(top, txt);
        if (it.tickers.length || it.topics.length) {
          const meta = document.createElement('div'); meta.className = 'sns-rowmeta';
          it.tickers.forEach((s) => { const g = document.createElement('span'); g.className = 'tag'; g.textContent = s; meta.appendChild(g); });
          it.topics.forEach((s) => { const g = document.createElement('span'); g.className = 'tag'; g.textContent = s; meta.appendChild(g); });
          row.appendChild(meta);
        }
        list.appendChild(row);
      });
      result.classList.add('show');
      status.textContent = 'Done: ' + r.total + ' headline' + (r.total === 1 ? '' : 's') + ' analyzed';
    } catch (err) {
      status.textContent = 'Error: ' + String((err && err.message) || err).split('\n').slice(-1)[0];
    } finally {
      runBtn.disabled = false;
    }
  });
})();

// ===================== Random AI/ML headline (fresh on every visit) =====================
(async function () {
  const chip = document.getElementById('newsChip');
  const titleEl = document.getElementById('newsTitle');
  const metaEl = document.getElementById('newsMeta');
  if (!chip || !titleEl || !metaEl) return;
  const CACHE_KEY = 'ai_news_cache_v1', LAST_KEY = 'ai_news_last_v1', MAX_AGE_MS = 60 * 60 * 1000;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };
  async function getJson(url) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 7000);
    try {
      const res = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  const okUrl = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);

  // Source 1: Hacker News (via Algolia), stories from the last 7 days about AI / ML.
  async function fromHackerNews() {
    const since = Math.floor(Date.now() / 1000) - 7 * 24 * 3600;
    const queries = ['artificial intelligence', 'machine learning', 'LLM', 'neural network'];
    const lists = await Promise.allSettled(queries.map((q) => getJson(
      'https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=25&query=' + encodeURIComponent(q) +
      '&numericFilters=' + encodeURIComponent('created_at_i>' + since + ',points>40'))));
    const seen = new Set(), items = [];
    lists.forEach((r) => {
      if (r.status !== 'fulfilled' || !r.value || !Array.isArray(r.value.hits)) return;
      r.value.hits.forEach((h) => {
        if (!h || !h.title || seen.has(h.objectID)) return;
        seen.add(h.objectID);
        const url = okUrl(h.url) ? h.url : 'https://news.ycombinator.com/item?id=' + encodeURIComponent(h.objectID);
        items.push({ title: String(h.title), url, source: 'Hacker News', time: (h.created_at_i || 0) * 1000 });
      });
    });
    return items;
  }
  // Source 2 (backup): DEV Community articles tagged machinelearning.
  async function fromDev() {
    const data = await getJson('https://dev.to/api/articles?tag=machinelearning&top=7&per_page=30');
    return (Array.isArray(data) ? data : []).filter((a) => a && a.title && okUrl(a.url)).map((a) => ({
      title: String(a.title), url: a.url, source: 'DEV', time: Date.parse(a.published_at) || 0 }));
  }

  async function loadItems() {
    try {
      const cached = JSON.parse(store.get(CACHE_KEY) || 'null');
      if (cached && Array.isArray(cached.items) && cached.items.length && Date.now() - cached.at < MAX_AGE_MS) return cached.items;
    } catch (e) { /* ignore a broken cache */ }
    let items = [];
    try { items = await fromHackerNews(); } catch (e) { console.warn('News: Hacker News failed', e); }
    if (items.length < 3) {
      try { items = items.concat(await fromDev()); } catch (e) { console.warn('News: DEV failed', e); }
    }
    if (items.length) store.set(CACHE_KEY, JSON.stringify({ at: Date.now(), items }));
    return items;
  }
  function ago(ms) {
    if (!ms) return '';
    const h = Math.max(1, Math.round((Date.now() - ms) / 3600000));
    return h < 24 ? h + 'h ago' : Math.round(h / 24) + 'd ago';
  }

  try {
    const items = await loadItems();
    if (!items.length) return;                       // nothing found: the chip simply stays hidden
    const last = store.get(LAST_KEY);
    const pool = items.length > 1 ? items.filter((i) => i.title !== last) : items;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    store.set(LAST_KEY, pick.title);
    titleEl.textContent = pick.title.length > 120 ? pick.title.slice(0, 117) + '...' : pick.title;
    metaEl.textContent = pick.source + (pick.time ? ' · ' + ago(pick.time) : '');
    chip.href = pick.url;
    chip.setAttribute('aria-label', 'AI news: ' + pick.title + ' (opens in a new tab)');
    chip.hidden = false;
  } catch (err) {
    console.warn('News chip failed:', err);
  }
})();
Processed and analysed in code
