const STATUSES = ["available", "simulated", "unverified", "brick-risk"];

const $ = (sel, root = document) => root.querySelector(sel);

function countTracks(tracks) {
  const counts = { available: 0, simulated: 0, unverified: 0, "brick-risk": 0 };
  for (const t of tracks) counts[t.status] += 1;
  return counts;
}

function barPercents(counts) {
  const total = STATUSES.reduce((n, k) => n + counts[k], 0) || 1;
  return STATUSES.map((k) => ({ k, pct: (counts[k] / total) * 100, n: counts[k] }));
}

function honestHeadline(counts) {
  const usable = counts.available;
  const total = STATUSES.reduce((n, k) => n + counts[k], 0);
  const risk = counts["brick-risk"];
  const sim = counts.simulated;
  const unk = counts.unverified;
  return {
    usable,
    total,
    label: `${usable}/${total} 项为真机 available`,
    detail: `simulated ${sim} · unverified ${unk} · brick-risk ${risk}`,
  };
}

function chip(status) {
  return `<span class="chip"><span class="dot ${status}"></span>${status}</span>`;
}

function renderBar(counts) {
  return `<div class="bar" role="img" aria-label="按状态分段的诚实进度">${barPercents(counts)
    .map(({ k, pct }) => `<span class="${k}" style="width:${pct}%"></span>`)
    .join("")}</div>`;
}

function renderLegend(legend) {
  return legend
    .map(
      (item) =>
        `<span class="chip" title="${item.hint}"><span class="dot ${item.id}"></span>${item.label}</span>`
    )
    .join("");
}

function renderCameras(data) {
  const allTracks = data.cameras.flatMap((c) => c.tracks);
  const overall = countTracks(allTracks);
  const head = honestHeadline(overall);
  const overallHtml = `
    <div class="overall">
      <div class="overall-head">
        <div>
          <p class="kicker">Overall</p>
          <h3>三款有证据的机身合计</h3>
        </div>
        <div class="score"><b>${head.usable}</b> / ${head.total}<br>${head.label}</div>
      </div>
      ${renderBar(overall)}
      <p class="bar-caption">${head.detail}。绿色只代表真机 available，蓝色是仿真，灰是未验证，红是变砖风险。</p>
    </div>
  `;

  const cards = data.cameras
    .map((cam) => {
      const counts = countTracks(cam.tracks);
      const h = honestHeadline(counts);
      const tracks = cam.tracks
        .map(
          (t) => `<li>
            <div class="status-label ${t.status}">${t.status}</div>
            <div>
              <strong>${t.label}</strong>
              <p class="note">${t.note}</p>
            </div>
          </li>`
        )
        .join("");
      return `<article class="camera" id="${cam.id}">
        <div class="camera-head">
          <div>
            <h3>${cam.name}</h3>
            <p class="spec">${cam.code} · ${cam.firmware} · ${cam.soc}<br>${cam.os}</p>
          </div>
          <div class="score"><b>${h.usable}</b> / ${h.total}<br>真机 available</div>
        </div>
        ${renderBar(counts)}
        <p class="bar-caption">${h.detail}</p>
        <p class="summary">${cam.summary}</p>
        <ul class="tracks">${tracks}</ul>
      </article>`;
    })
    .join("");

  return `${overallHtml}<div class="camera-grid">${cards}</div>
    <p class="aside">${data.otherBodiesNote}</p>`;
}

function projectCard(p, extraClass = "") {
  const bodies = (p.bodies || [])
    .map((b) => `<span class="chip">${b}</span>`)
    .join("");
  return `<article class="card ${extraClass}" data-body="${(p.bodies || []).join(" ")}">
    <div class="card-top">
      <h3><a href="${p.url}">${p.name}</a></h3>
      <div class="date">${p.date}</div>
    </div>
    <div class="license">${p.repo} · ${p.license}${p.stars != null ? " · ★" + p.stars : ""}</div>
    <div class="badge-row">${chip(p.tier === "safety" ? "brick-risk" : "available")}${bodies}
      <span class="chip">${p.verification}</span>
    </div>
    <p class="works"><strong>实际能做什么：</strong>${p.works}</p>
    <p class="risk"><strong>风险 / 边界：</strong>${p.risk}</p>
  </article>`;
}

function renderProjects(data) {
  const list = data.projects.map((p) => projectCard(p)).join("");
  const safety = data.safety.map((p) => projectCard(p, "safety")).join("");
  const tools = data.toolchain
    .map(
      (t) => `<p class="aside"><a href="${t.url}">${t.name}</a> · ${t.license} · ${t.date}<br>${t.note}</p>`
    )
    .join("");
  return `<div class="filters" role="toolbar" aria-label="按机身筛选">
      <button type="button" data-filter="all" aria-pressed="true">全部好用项目</button>
      <button type="button" data-filter="a7r2">α7R II</button>
      <button type="button" data-filter="a7r3">α7R III</button>
      <button type="button" data-filter="a7r3a">α7R IIIA</button>
    </div>
    <div class="cards" id="project-cards">${list}</div>
    <h3 style="margin:28px 0 10px">救砖 / 安全（不是功能）</h3>
    <div class="cards">${safety}</div>
    ${tools}`;
}

function renderNews(news) {
  return `<div class="news">${news
    .map(
      (n) => `<article>
        <time datetime="${n.date}">${n.date}</time>
        <div>
          <div class="status-label ${n.status}">${n.status} · ${n.body}</div>
          <h3><a href="${n.url}">${n.title}</a></h3>
          <p>${n.text}</p>
        </div>
      </article>`
    )
    .join("")}</div>`;
}

function bindFilters() {
  const bar = $(".filters");
  if (!bar) return;
  bar.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-filter]");
    if (!btn) return;
    const key = btn.dataset.filter;
    bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    document.querySelectorAll("#project-cards .card").forEach((card) => {
      const bodies = card.getAttribute("data-body") || "";
      card.hidden = key !== "all" && !bodies.split(" ").includes(key);
    });
  });
}

async function main() {
  const res = await fetch("data/tracker.json");
  if (!res.ok) throw new Error("无法读取 data/tracker.json");
  const data = await res.json();
  $("#updated").textContent = `${data.updatedAt}（${data.timezoneLabel} / ${data.timezone}）`;
  $("#disclaimer").textContent = data.disclaimer;
  $("#legend").innerHTML = renderLegend(data.legend);
  $("#cameras").innerHTML = renderCameras(data);
  $("#projects").innerHTML = renderProjects(data);
  $("#news-list").innerHTML = renderNews(data.news);
  bindFilters();
  document.body.dataset.ready = "1";
}

main().catch((err) => {
  $("#cameras").innerHTML = `<p class="error">${err.message}</p>`;
});
