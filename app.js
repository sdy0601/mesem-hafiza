let cases = [];
const $ = (selector) => document.querySelector(selector);

function formatDate(value) {
  if (!value) return "Tarih belirtilmedi";
  const [year, month, day] = value.split("-");
  const months = {
    "01": "Ocak", "02": "Şubat", "03": "Mart", "04": "Nisan", "05": "Mayıs", "06": "Haziran",
    "07": "Temmuz", "08": "Ağustos", "09": "Eylül", "10": "Ekim", "11": "Kasım", "12": "Aralık"
  };
  if (day) return `${Number(day)} ${months[month] || month} ${year}`;
  return `${months[month] || month} ${year}`;
}

function statusClass(status) {
  if (status === "Kontrol gerekli") return "review";
  if (status === "Aday kayıt") return "candidate";
  return "";
}

function renderStats() {
  const total = cases.length;
  const strong = cases.filter(item => item.status === "Kesin / güçlü").length;
  const review = cases.filter(item => item.status !== "Kesin / güçlü").length;
  const ages = cases.map(item => Number(item.age)).filter(Boolean);
  $("#stat-total").textContent = total;
  $("#stat-strong").textContent = strong;
  $("#stat-review").textContent = review;
  $("#stat-youngest").textContent = ages.length ? Math.min(...ages) : "-";
}

function caseCard(item) {
  return `
    <button class="case-card" type="button" data-id="${item.id}">
      <div class="case-top">
        <div>
          <div class="case-name">${item.name}</div>
          <div class="case-meta">${item.age} yaş · ${item.city} · ${formatDate(item.date)} · ${item.sector}</div>
        </div>
        <span class="badge ${statusClass(item.status)}">${item.status}</span>
      </div>
      <p class="case-summary">${item.shortSummary}</p>
      <div class="case-note">${item.note}</div>
      <div class="case-open">Detayı ve kaynakları aç →</div>
    </button>
  `;
}

function renderCases() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const status = $("#statusFilter").value;
  const filtered = cases.filter(item => {
    const haystack = `${item.name} ${item.city} ${item.sector} ${item.status} ${item.shortSummary} ${item.note}`.toLowerCase();
    const matchesQuery = haystack.includes(query);
    const matchesStatus = status === "all" || item.status === status;
    return matchesQuery && matchesStatus;
  });
  $("#casesList").innerHTML = filtered.length ? filtered.map(caseCard).join("") : "Kayıt bulunamadı.";
  document.querySelectorAll(".case-card").forEach(card => {
    card.addEventListener("click", () => openModal(card.dataset.id));
  });
}

function openModal(id) {
  const item = cases.find(entry => String(entry.id) === String(id));
  if (!item) return;
  $("#modalStatus").textContent = item.status;
  $("#modalStatus").className = `badge ${statusClass(item.status)}`;
  $("#modalTitle").textContent = item.name;
  $("#modalMeta").textContent = `${item.age} yaş · ${item.city} · ${formatDate(item.date)} · ${item.sector}`;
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
    $("#searchInput").addEventListener("input", renderCases);
    $("#statusFilter").addEventListener("change", renderCases);
  } catch (error) {
    console.error(error);
    $("#casesList").textContent = "Veri yüklenemedi. cases.json dosyasını kontrol edin.";
  }
}

init();
