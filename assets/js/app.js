/* SteadyMint — Client-side navigation, live search, category filter & calculator */
document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initArticleGrids();
  initBudgetCalculator();
});

function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (!toggle || !navLinks) return;

  toggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function createArticleCard(article) {
  return `
    <article class="article-card">
      <div class="card-media">
        <a href="${article.url}" aria-label="${article.title}">
          <img src="${article.image}" alt="${article.title}" loading="lazy"
               onerror="this.style.display='none'">
        </a>
        <span class="card-badge">${article.categoryLabel}</span>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span>${article.date}</span>
          <span>&bull;</span>
          <span class="read-time">${article.readTime}</span>
        </div>
        <h3 class="card-title">
          <a href="${article.url}">${article.title}</a>
        </h3>
        <p class="card-excerpt">${article.excerpt}</p>
        <a class="card-link" href="${article.url}">Read guide &rarr;</a>
      </div>
    </article>
  `;
}

function initArticleGrids() {
  const articles = window.STEADYMINT_ARTICLES || [];
  if (!articles.length) return;

  // Featured grid on homepage
  const featuredContainer = document.getElementById("featured-grid");
  if (featuredContainer) {
    const featured = articles.filter((a) => a.featured).slice(0, 3);
    featuredContainer.innerHTML = featured.map(createArticleCard).join("");
  }

  // Main library grid (homepage or category page)
  const libraryGrid = document.getElementById("articles-grid");
  if (!libraryGrid) return;

  const fixedCategory = libraryGrid.dataset.category || "all";
  const searchInput = document.getElementById("article-search");
  const countLabel = document.getElementById("results-count");
  const pills = document.querySelectorAll(".filter-pills .pill");

  let activeCategory = fixedCategory;

  function render() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filtered = articles.filter((a) => {
      const matchCat = activeCategory === "all" || a.category === activeCategory;
      const matchText =
        !query ||
        a.title.toLowerCase().includes(query) ||
        a.excerpt.toLowerCase().includes(query) ||
        a.categoryLabel.toLowerCase().includes(query);
      return matchCat && matchText;
    });

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} ${
        filtered.length === 1 ? "guide" : "guides"
      }`;
    }

    if (filtered.length === 0) {
      libraryGrid.innerHTML = `
        <div class="empty-state">
          <h3>No matching guides found</h3>
          <p>Try a different keyword or select another category.</p>
        </div>`;
    } else {
      libraryGrid.innerHTML = filtered.map(createArticleCard).join("");
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", render);
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategory = pill.dataset.filter || "all";
      render();
    });
  });

  render();
}

function initBudgetCalculator() {
  const incomeInput = document.getElementById("calc-income");
  const needsPctInput = document.getElementById("calc-needs-pct");
  const wantsPctInput = document.getElementById("calc-wants-pct");
  const savingsPctInput = document.getElementById("calc-savings-pct");
  const monthsInput = document.getElementById("calc-months");

  if (!incomeInput) return;

  const outNeeds = document.getElementById("out-needs");
  const outWants = document.getElementById("out-wants");
  const outSavings = document.getElementById("out-savings");
  const outProjected = document.getElementById("out-projected");
  const outWarning = document.getElementById("calc-warning");
  const barNeeds = document.getElementById("bar-needs");
  const barWants = document.getElementById("bar-wants");
  const barSavings = document.getElementById("bar-savings");

  const fmt = (num) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(num);

  function update() {
    const income = Math.max(0, parseFloat(incomeInput.value) || 0);
    const nPct = Math.max(0, parseFloat(needsPctInput.value) || 0);
    const wPct = Math.max(0, parseFloat(wantsPctInput.value) || 0);
    const sPct = Math.max(0, parseFloat(savingsPctInput.value) || 0);
    const months = Math.max(1, parseInt(monthsInput.value, 10) || 12);

    const totalPct = nPct + wPct + sPct;
    if (outWarning) {
      outWarning.style.display = totalPct === 100 ? "none" : "block";
      outWarning.textContent = `Percentages currently total ${totalPct}%. Adjust to equal 100% for a balanced budget.`;
    }

    const needsVal = income * (nPct / 100);
    const wantsVal = income * (wPct / 100);
    const savingsVal = income * (sPct / 100);

    outNeeds.textContent = fmt(needsVal);
    outWants.textContent = fmt(wantsVal);
    outSavings.textContent = fmt(savingsVal);
    outProjected.textContent = fmt(savingsVal * months);

    const denom = totalPct > 0 ? totalPct : 100;
    barNeeds.style.width = `${(nPct / denom) * 100}%`;
    barWants.style.width = `${(wPct / denom) * 100}%`;
    barSavings.style.width = `${(sPct / denom) * 100}%`;
  }

  [incomeInput, needsPctInput, wantsPctInput, savingsPctInput, monthsInput].forEach(
    (el) => el.addEventListener("input", update)
  );
  update();
}