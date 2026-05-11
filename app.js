let cases = [];
let currentPage = 1;
let activeCategory = "mesem";
const pageSize = 8;
const $ = (selector) => document.querySelector(selector);

const categoryCopy = {
  mesem: {
    title: "MESEM Kayıtları",
    text: "Bu bölümde, kamuya açık kaynaklarda MESEM, mesleki eğitim merkezi, çıraklık, staj veya mesleki eğitim ilişkisi belirtilen çocuk ölümleri gösterilir."
  },
  child_worker: {
    title: "Çocuk İşçi Kayıtları",
    text: "Bu bölümde, 18 yaşından küçük olup çalışırken yaşamını yitirdiği haberleştirilen; ancak MESEM bağlantısı açık biçimde doğrulanmamış ya da MESEM dışı görünen kayıtlar gösterilir. Bazı kayıtlar, tekil olay ayrıntıları güçlendirilmek üzere kaynak takibinde tutulur."
  }
};

function formatDate(value) {
  if (!value) return "Tarih belirtilmedi";
  const [year, month, day] = String(value).split("-");
  const months = {
    "01": "Ocak", "02": "Şubat", "03": "Mart", "04": "Nisan", "05": "Mayıs", "06": "Haziran",
    "07": "Temmuz", "08": "Ağustos", "09": "Eylül", "10": "Ekim", "11": "Kasım", "12": "Aralık"
  };
  if (!month) return year;
  if (day) return `${Number(day)} ${months[month] || month} ${year}`;
  return `${months[month] || month} ${year}`;
}

function ageLabel(item) {
  if (item.ageDisplay) return item.ageDisplay;
  if (item.age === null || item.age === undefined || item.age === "") return "Yaş bilgisi araştırılıyor";
  return `${item.age} yaş`;
}

function statusClass(status) {
  if (status === "Kontrol gerekli") return "review";
  if (status === "Aday kayıt" || status === "Güçlü aday") return "candidate";
  if (status === "MESEM dışı / doğrulanmadı") return "child";
  return "";
}

function caseCategory(item) {
  return item.category || "mesem";
}

function renderStats() {
  const mesem = cases.filter(item => caseCategory(item) === "mesem");
  const childWorker = cases.filter(item => caseCategory(item) === "child_worker");
  const strong = mesem.filter(item => item.status === "Kesin / güçlü").length;
  const ages = cases.map(item => Number(item.age)).filter(Boolean);
  $("#stat-mesem").textContent = mesem.length;
  $("#stat-child-worker").textContent = childWorker.length;
  $("#stat-strong").textContent = strong;
  $("#stat-youngest").textContent = ages.length ? Math.min(...ages) : "-";
  $("#tab-count-mesem").textContent = mesem.length;
  $("#tab-count-child-worker").textContent = childWorker.length;
}

function caseCard(item) {
  return `
    <button class="case-card" type="button" data-id="${item.id}">
      <div class="case-top">
        <div>
          <div class="case-name">${item.name}</div>
          <div class="case-meta">${ageLabel(item)} · ${item.city} · ${formatDate(item.date)} · ${item.sector}</div>
        </div>
        <span class="badge ${statusClass(item.status)}">${item.status}</span>
      </div>
      <p class="case-summary">${item.shortSummary}</p>
      <div class="case-note">${item.note}</div>
      <div class="case-open">Detayı ve kaynakları aç →</div>
    </button>
  `;
}

function getFilteredCases() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const status = $("#statusFilter").value;
  return cases.filter(item => {
    const haystack = `${item.name} ${item.city} ${item.sector} ${item.status} ${item.shortSummary} ${item.note}`.toLowerCase();
    const matchesCategory = caseCategory(item) === activeCategory;
    const matchesQuery = haystack.includes(query);
    const matchesStatus = status === "all" || item.status === status;
    return matchesCategory && matchesQuery && matchesStatus;
  });
}

function renderCategoryIntro() {
  const copy = categoryCopy[activeCategory];
  $("#categoryIntro").innerHTML = `<strong>${copy.title}</strong><span>${copy.text}</span>`;
}

function renderTabs() {
  document.querySelectorAll(".tab-btn").forEach(button => {
    const isActive = button.dataset.category === activeCategory;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", isActive ? "true" : "false");
  });
}

function renderPagination(totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (currentPage > totalPages) currentPage = totalPages;

  if (totalItems <= pageSize) {
    $("#pagination").innerHTML = "";
    return;
  }

  let buttons = `
    <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Önceki</button>
  `;

  for (let page = 1; page <= totalPages; page += 1) {
    const isEdge = page === 1 || page === totalPages;
    const isNear = Math.abs(page - currentPage) <= 1;
    if (isEdge || isNear) {
      buttons += `<button type="button" class="page-btn ${page === currentPage ? "active" : ""}" data-page="${page}" aria-current="${page === currentPage ? "page" : "false"}">${page}</button>`;
    } else if (page === currentPage - 2 || page === currentPage + 2) {
      buttons += `<span class="page-ellipsis">…</span>`;
    }
  }

  buttons += `
    <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Sonraki</button>
  `;

  $("#pagination").innerHTML = buttons;
  document.querySelectorAll(".page-btn").forEach(button => {
    button.addEventListener("click", () => {
      const nextPage = Number(button.dataset.page);
      if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
      currentPage = nextPage;
      renderCases();
      document.querySelector("#vakalar").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderCases() {
  renderTabs();
  renderCategoryIntro();
  const filtered = getFilteredCases();
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (currentPage > totalPages) currentPage = totalPages;

  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = filtered.slice(startIndex, startIndex + pageSize);
  const firstShown = filtered.length ? startIndex + 1 : 0;
  const lastShown = Math.min(startIndex + pageSize, filtered.length);

  $("#resultSummary").textContent = filtered.length
    ? `${filtered.length} kayıt içinden ${firstShown}-${lastShown} arası gösteriliyor.`
    : "Arama veya filtreye uyan kayıt bulunamadı.";

  $("#casesList").innerHTML = pageItems.length ? pageItems.map(caseCard).join("") : "Kayıt bulunamadı.";
  document.querySelectorAll(".case-card").forEach(card => {
    card.addEventListener("click", () => openModal(card.dataset.id));
  });
  renderPagination(filtered.length);
}

function resetAndRenderCases() {
  currentPage = 1;
  renderCases();
}

function setCategory(category) {
  activeCategory = category;
  currentPage = 1;
  renderCases();
}

function openModal(id) {
  const item = cases.find(entry => String(entry.id) === String(id));
  if (!item) return;
  $("#modalStatus").textContent = item.status;
  $("#modalStatus").className = `badge ${statusClass(item.status)}`;
  $("#modalTitle").textContent = item.name;
  $("#modalMeta").textContent = `${ageLabel(item)} · ${item.city} · ${formatDate(item.date)} · ${item.sector}`;
  $("#modalBody").innerHTML = item.detail.map(paragraph => `<p>${paragraph}</p>`).join("");
  $("#modalCaution").textContent = item.note;
  $("#modalSources").innerHTML = item.sources.map((source, index) => `<a target="_blank" rel="noreferrer" href="${source.url}">${source.label || `Kaynak ${index + 1}`}</a>`).join("");
  $("#caseModal").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("#caseModal").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.addEventListener("click", event => {
  if (event.target.dataset.close === "true") closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

async function init() {
  try {
    const response = await fetch("cases.json", { cache: "no-store" });
    if (!response.ok) throw new Error("cases.json okunamadı");
    cases = await response.json();
    cases.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    renderStats();
    renderCases();
    $("#searchInput").addEventListener("input", resetAndRenderCases);
    $("#statusFilter").addEventListener("change", resetAndRenderCases);
    document.querySelectorAll(".tab-btn").forEach(button => {
      button.addEventListener("click", () => setCategory(button.dataset.category));
    });
  } catch (error) {
    console.error(error);
    $("#casesList").textContent = "Veri yüklenemedi. cases.json dosyasını kontrol edin.";
  }
}

init();
