const STATUSES = ["available", "simulated", "unverified", "brick-risk"];
const STATUS_ZH = {
  available: "真机可用",
  simulated: "仅仿真",
  unverified: "未验证",
  "brick-risk": "变砖风险",
};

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
  return {
    usable,
    total,
    label: `${usable}/${total} 项为真机 available`,
  };
}

function formatStamp(iso, tzLabel) {
  const m = String(iso).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (m) return `${m[1]} ${m[2]} ${tzLabel}`;
  return `${iso}（${tzLabel}）`;
}

function oneLine(text) {
  const s = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  return s.split(/[。；]/)[0] || s;
}

function projectStatus(p) {
  if (p.tier === "safety") return "brick-risk";
  return p.status || "available";
}

function renderBar(counts) {
  const segs = barPercents(counts)
    .filter(({ n }) => n > 0)
    .map(({ k, pct, n }) => {
      const label = pct >= 20 ? `<em>${n} ${k}</em>` : "";
      return `<span class="${k}" style="width:${pct}%" title="${k} ${n}">${label}</span>`;
    })
    .join("");
  const keys = STATUSES.map(
    (k) =>
      `<span class="key ${k}"><i></i>${k} ${counts[k]} · ${STATUS_ZH[k]}</span>`
  ).join("");
  return `<div class="stack">
    <div class="bar" role="img" aria-label="按状态分段的诚实进度">${segs}</div>
    <div class="bar-key">${keys}</div>
  </div>`;
}

function renderLegend(legend) {
  return legend
    .map(
      (item) =>
        `<span class="chip" title="${item.label}：${item.hint}"><span class="dot ${item.id}"></span><span class="lg-full">${item.label}</span><span class="lg-short">${item.id}</span></span>`
    )
    .join("");
}

function hasBar(cam) {
  return cam.evidence === true && Array.isArray(cam.tracks) && cam.tracks.length > 0;
}

const FAMILY_LABEL = {
  "pmca-ilc": "PMCA 可换镜头",
  "pmca-compact": "PMCA 紧凑机",
  "post-pmca": "无 PMCA Alpha",
};

function relatedList(cam) {
  const items = cam.related || [];
  if (!items.length) return "";
  return `<ul class="related">${items
    .map(
      (r) => `<li>
        <span class="status-chip ${r.status || "unverified"}">${r.status || "unverified"}</span>
        <a href="${r.url}">${r.name}</a>
        <span class="related-fact">${oneLine(r.fact)}</span>
      </li>`
    )
    .join("")}</ul>`;
}

function evidenceCard(cam) {
  const counts = countTracks(cam.tracks);
  const h = honestHeadline(counts);
  const pills = cam.tracks
    .map((t) => `<li class="${t.status}" title="${t.note}">${t.label}</li>`)
    .join("");
  return `<article class="camera" id="${cam.id}" data-family="${cam.family || ""}" data-bar="1">
    <div class="camera-head">
      <div>
        <h3>${cam.name}</h3>
        <p class="spec">${cam.code} · ${cam.firmware} · ${cam.soc}<br>${cam.os}</p>
      </div>
      <div class="score"><b>${h.usable} <span>/ ${h.total}</span></b>真机 available</div>
    </div>
    ${renderBar(counts)}
    <p class="summary">${cam.summary}</p>
    <ul class="track-pills">${pills}</ul>
  </article>`;
}

function catalogCard(cam) {
  const omk =
    cam.omkamera === "tested"
      ? `<span class="tag tested">OM-Kamera 作者实测</span>`
      : cam.omkamera === "should-work"
        ? `<span class="tag claimed">OM-Kamera should work</span>`
        : `<span class="tag none">无 PMCA 名单</span>`;
  return `<article class="camera catalog" id="${cam.id}" data-family="${cam.family || ""}" data-bar="0">
    <div class="camera-head">
      <div>
        <h3>${cam.name}</h3>
        <p class="spec">${cam.code}<br>${cam.os}</p>
      </div>
      ${omk}
    </div>
    <p class="no-bar">${cam.noBarReason || "没有公开真机能力账本，不画进度条。"}</p>
    <p class="summary">${cam.summary}</p>
    ${relatedList(cam)}
  </article>`;
}

function renderCameras(data) {
  const evidenced = data.cameras.filter(hasBar);
  const catalog = data.cameras.filter((c) => !hasBar(c));
  const overall = countTracks(evidenced.flatMap((c) => c.tracks));
  const head = honestHeadline(overall);

  const index = `<div class="cam-index" aria-label="机身目录">
    ${data.cameras
      .map((c) => {
        const kind = hasBar(c) ? "has-bar" : "no-bar-link";
        return `<a class="${kind}" href="#${c.id}">${c.name}</a>`;
      })
      .join("")}
  </div>`;

  const filters = `<div class="filters" role="toolbar" aria-label="按平台筛选机身">
    <button type="button" data-cam-filter="all" aria-pressed="true">全部 ${data.cameras.length}</button>
    <button type="button" data-cam-filter="bar" aria-pressed="false">有进度条 ${evidenced.length}</button>
    <button type="button" data-cam-filter="pmca-ilc" aria-pressed="false">${FAMILY_LABEL["pmca-ilc"]}</button>
    <button type="button" data-cam-filter="pmca-compact" aria-pressed="false">${FAMILY_LABEL["pmca-compact"]}</button>
    <button type="button" data-cam-filter="post-pmca" aria-pressed="false">${FAMILY_LABEL["post-pmca"]}</button>
  </div>`;

  const overallHtml = `
    <div class="overall">
      <div class="overall-head">
        <div>
          <p class="kicker">Overall</p>
          <h3>有证据机身合计（${evidenced.length} 台）</h3>
        </div>
        <div class="score"><b>${head.usable} <span>/ ${head.total}</span></b>真机 available</div>
      </div>
      ${renderBar(overall)}
    </div>
  `;

  const groups = [
    ["有进度条", evidenced.map(evidenceCard).join(""), "camera-grid"],
    [FAMILY_LABEL["pmca-ilc"], catalog.filter((c) => c.family === "pmca-ilc").map(catalogCard).join(""), "catalog-grid"],
    [FAMILY_LABEL["pmca-compact"], catalog.filter((c) => c.family === "pmca-compact").map(catalogCard).join(""), "catalog-grid"],
    [FAMILY_LABEL["post-pmca"], catalog.filter((c) => c.family === "post-pmca").map(catalogCard).join(""), "catalog-grid"],
  ]
    .filter(([, html]) => html)
    .map(
      ([title, html, cls]) =>
        `<div class="cam-group"><h3 class="group-title">${title}</h3><div class="${cls}">${html}</div></div>`
    )
    .join("");

  return `${filters}${index}${overallHtml}${groups}
    <p class="aside">${data.otherBodiesNote}</p>`;
}

function implCard(p) {
  const status = projectStatus(p);
  const extra = p.tier === "safety" ? "safety" : "";
  return `<article class="card ${extra}">
    <div class="card-top">
      <span class="status-chip ${status}">${status}</span>
      <span class="license">${p.license || ""}</span>
    </div>
    <h3><a href="${p.url}">${p.name}</a></h3>
    <p class="fact">${oneLine(p.works)}</p>
    <div class="card-foot">
      <a class="gh" href="${p.url}">GitHub →</a>
      <span class="license">${p.repo}</span>
    </div>
  </article>`;
}

function bindCamFilters() {
  const bar = $(".filters");
  if (!bar) return;
  bar.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-cam-filter]");
    if (!btn) return;
    const key = btn.dataset.camFilter;
    bar.querySelectorAll("button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btn))
    );
    document.querySelectorAll("#cameras .camera").forEach((card) => {
      const family = card.getAttribute("data-family") || "";
      const has = card.getAttribute("data-bar") === "1";
      let show = true;
      if (key === "bar") show = has;
      else if (key !== "all") show = family === key;
      card.hidden = !show;
    });
    document.querySelectorAll("#cameras .cam-group").forEach((g) => {
      const visible = [...g.querySelectorAll(".camera")].some((c) => !c.hidden);
      g.hidden = !visible;
    });
  });
}

function renderProjects(data) {
  const groups = data.cameras
    .map((cam) => {
      const items = data.projects.filter((p) => (p.bodies || []).includes(cam.id));
      const safety = (data.safety || []).filter((p) =>
        (p.bodies || []).includes(cam.id)
      );
      if (!items.length && !safety.length) return "";
      const cards = [...items, ...safety].map(implCard).join("");
      const n = items.length + safety.length;
      return `<div class="impl-group" id="impl-${cam.id}">
        <h3>${cam.name} 实现 <span>${n} 项</span></h3>
        <div class="cards">${cards}</div>
      </div>`;
    })
    .join("");

  const tools = (data.toolchain || [])
    .map(
      (t) =>
        `<p class="aside"><a href="${t.url}">${t.name}</a> · ${t.license} · ${t.date}<br>${t.note}</p>`
    )
    .join("");

  return `${groups}${tools}`;
}

function renderNews(news) {
  return `<div class="news">${news
    .map(
      (n) => `<article>
        <time datetime="${n.date}">${n.date}</time>
        <div class="status-chip ${n.status}">${n.status}</div>
        <h3><a href="${n.url}">${n.title}</a></h3>
        <p>${n.text}</p>
      </article>`
    )
    .join("")}</div>`;
}

function renderChangelog(news) {
  return `<div class="log">${news
    .map(
      (n) => `<article>
        <time datetime="${n.date}">${n.date}</time>
        <span class="status-chip ${n.status}">${n.status}</span>
        <div>
          <a class="title" href="${n.url}">${n.title}</a>
          <div class="body-tag">${n.body}</div>
        </div>
      </article>`
    )
    .join("")}</div>`;
}

function markActiveNav() {
  const links = [...document.querySelectorAll("nav.toc a")];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach((a) => {
        a.toggleAttribute("aria-current", a.getAttribute("href") === `#${visible.target.id}`);
      });
    },
    { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.25, 0.5] }
  );
  sections.forEach((el) => io.observe(el));
}

async function main() {
  const res = await fetch("data/tracker.json");
  if (!res.ok) throw new Error("无法读取 data/tracker.json");
  const data = await res.json();
  $("#updated").textContent = formatStamp(data.updatedAt, data.timezoneLabel);
  $("#disclaimer").textContent = data.disclaimer;
  const evidenced = data.cameras.filter(hasBar).length;
  $("#body-count").textContent = `${data.cameras.length} 台 · 其中 ${evidenced} 台有条`;
  $("#legend").innerHTML = renderLegend(data.legend);
  $("#cameras").innerHTML = renderCameras(data);
  $("#projects").innerHTML = renderProjects(data);
  $("#news-list").innerHTML = renderNews(data.news);
  $("#changelog-list").innerHTML = renderChangelog(data.news);
  bindCamFilters();
  markActiveNav();
  document.body.dataset.ready = "1";
}

main().catch((err) => {
  $("#cameras").innerHTML = `<p class="error">${err.message}</p>`;
});
