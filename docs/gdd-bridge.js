/* Auto Battle GDD & Rules Data Integration Bridge
 * Connects docs/rules/*.json catalogs, docs/*.md design documents, PQStory (story-mode.js),
 * and PQ5E (dnd5e-campaign.js) into the browser game & interactive workspace.
 */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const RULE_FILES = [
    ["profiles", "Rules Profiles (SRD 5.2.1 / 5.1)"],
    ["abilities", "Abilities & d20 Checks"],
    ["character-options", "12 Classes, 36 Subclasses & Races"],
    ["combat", "Combat Formulas, Schools & Caps"],
    ["spells", "Spellbook & 16 Magic Schools"],
    ["items", "Fortress Relics, Affixes & PvE/PvP Gear"],
    ["creatures", "30 Creatures & Elite Affixes"],
    ["encounters", "Boss Mechanics & Archboss Events"],
    ["feats-talents", "Trait Nodes & Talent Trees"],
    ["conditions", "16 Status Effects & CC DR"],
    ["progression", "1-720 Progression, Ranks & 30 Titles"],
    ["loot-crafting", "14 Professions, Tempering & Masterworking"],
    ["quests-world", "90 Dungeons, 100 Fortress Floors & Raids"]
  ];

  const GDD_DOCS = [
    ["90_DUNGEON_DIRECTORY.md", "90 Dungeon Directory (270 Bosses)"],
    ["FLOATING_FORTRESS_CAMPAIGN.md", "Floating Fortress 100-Floor Climb"],
    ["FORTRESS_SYSTEMS_COMPLETE.md", "Floating Fortress Systems Complete"],
    ["ENDGAME_DUNGEONS_RAIDS.md", "Endgame Dungeons, Raids & World Events"],
    ["BESTIARY_BOSSES_ARCHBOSSES.md", "Bestiary, Bosses & Archboss Events"],
    ["CHARACTER_DEVELOPMENT_SYSTEMS.md", "Character Development & Army Systems"],
    ["PROFESSIONS_TEMPERING_MASTERWORKING.md", "Professions, Tempering & Masterworking"],
    ["RANKS_AND_TITLES.md", "Ranks & 30 Collectible Titles"],
    ["STAT_FRAMEWORK.md", "Layered MMORPG Stat Framework"],
    ["MASTER_STATS_FRAMEWORK_INTEGRATION.md", "Master Stats Integration"],
    ["5e-framework.md", "Fifth-Edition Rules & Story Mode"],
    ["RULES_DATA_CATALOG.md", "Rules Data Catalogues Spec"],
    ["ARPG_MMRPG_SYSTEMS.md", "ARPG / MMORPG Domain Systems"],
    ["RPG_MMO.md", "RPG/MMORPG Module Architecture"],
    ["RPG_MMO_ROADMAP.md", "RPG/MMORPG Roadmap & Menu Spec"],
    ["RPG_CONTENT.md", "RPG Content Families"],
    ["RPG_BACKEND.md", "RPG Backend Boundaries"],
    ["MMO_SERVER.md", "MMO Server Architecture"],
    ["DATABASE_AND_OPERATIONS.md", "Database & Operations"],
    ["CLIENT_API.md", "Client REST API Guide"],
    ["gui-api.md", "Browser GUI API (PQGUI)"],
    ["ARCHITECTURE.md", "System Architecture"],
    ["UML.md", "System UML Diagrams"],
    ["DEVELOPMENT.md", "Development & Testing Guide"]
  ];

  const loadedRules = {};
  let activeRuleKey = "quests-world";
  let activeDocFile = "90_DUNGEON_DIRECTORY.md";
  let gddTab = "rules";
  let gddFilter = "";
  const docCache = {};

  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inCode = false, inList = false, codeBuf = [];
    const closeList = () => { if (inList) { out.push("</ul>"); inList = false; } };
    const inline = s => esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    for (const raw of lines) {
      if (raw.trim().startsWith("```")) {
        closeList();
        if (!inCode) { inCode = true; codeBuf = []; }
        else { out.push("<pre class=\"gdd-pre\"><code>" + esc(codeBuf.join("\n")) + "</code></pre>"); inCode = false; }
        continue;
      }
      if (inCode) { codeBuf.push(raw); continue; }
      const line = raw.trimEnd();
      if (!line.trim()) { closeList(); continue; }
      const hMatch = /^(#{1,4})\s+(.+)$/.exec(line);
      if (hMatch) {
        closeList();
        const lvl = Math.min(4, hMatch[1].length + 1);
        out.push(`<h${lvl}>${inline(hMatch[2])}</h${lvl}>`);
        continue;
      }
      if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        if (!inList) { out.push("<ul>"); inList = true; }
        out.push("<li>" + inline(line.replace(/^[-*]\s+|\d+\.\s+/, "")) + "</li>");
        continue;
      }
      if (/^>\s+/.test(line)) {
        closeList();
        out.push("<blockquote>" + inline(line.replace(/^>\s+/, "")) + "</blockquote>");
        continue;
      }
      if (/^\|/.test(line)) {
        closeList();
        if (/^\|\s*[-:]+/.test(line)) continue;
        const cells = line.split("|").slice(1, -1).map(c => `<span>${inline(c.trim())}</span>`).join("");
        out.push(`<div class="gdd-table-row">${cells}</div>`);
        continue;
      }
      closeList();
      out.push("<p>" + inline(line) + "</p>");
    }
    closeList();
    return out.join("");
  }

  function hydrateWorkspaceRecords() {
    const ui = window.AutoBattleUI;
    if (!ui || typeof ui.getRecords !== "function") return;
    const mergeSeed = (pageId, items) => {
      if (!Array.isArray(items) || !items.length) return;
      if (typeof ui.seedRecords === "function") return ui.seedRecords(pageId, items);
      const existing = ui.getRecords(pageId) || [];
      const seen = new Set(existing.map(x => x.id));
      for (const item of items) {
        if (!item?.id || seen.has(item.id)) continue;
        seen.add(item.id);
        ui.addRecord(pageId, item);
      }
    };

    const qw = loadedRules["quests-world"];
    if (qw) {
      mergeSeed("dungeons", (qw.dungeons || []).map(d => ({
        id: d.id,
        name: `${d.number}. ${d.name} (${d.region})`,
        tier: d.tier,
        level: d.level,
        party: d.party,
        bosses: (d.bosses || []).map(b => b.name).join(", "),
        status: d.status
      })));
      mergeSeed("raids", (qw.raids || []).map(r => ({
        id: r.id,
        name: r.name,
        difficulty: r.difficulty,
        bosses: r.bosses,
        wings: (r.wings || []).join(" · "),
        status: r.status
      })));
      mergeSeed("fortress", (qw.fortressFloors || []).map(f => ({
        id: f.id,
        name: f.name,
        floor: f.floor,
        chapter: f.chapter,
        guardian: f.guardian,
        hazard: f.hazard,
        status: f.status
      })));
      mergeSeed("worldtiers", qw.worldTiers || []);
      mergeSeed("reputation", (qw.factions || []).map(f => ({
        id: f.id,
        name: f.name,
        standing: f.standing,
        renown: f.renown,
        points: f.points,
        reward: f.reward
      })));
    }

    const lc = loadedRules["loot-crafting"];
    if (lc) {
      mergeSeed("professions", (lc.professions || []).map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        skill: 1,
        specialization: p.specialization,
        status: p.category === "Secondary" ? "Active" : "Novice"
      })));
    }

    const prog = loadedRules["progression"];
    if (prog) {
      mergeSeed("progression", (prog.bands || []).map(b => ({
        id: "band-" + b.band,
        name: `Band ${b.band}: ${b.name}`,
        level: b.maxLevel,
        xp: b.xpThreshold,
        reward: `Levels ${b.minLevel}–${b.maxLevel} · +5 Stat / +1 Talent per level`,
        status: b.band === 1 ? "Available" : "Locked"
      })));
      mergeSeed("ranks", (prog.titles || []).slice(0, 15).map(t => ({
        id: t.id,
        name: t.name,
        track: t.category,
        rank: 1,
        points: 100,
        status: t.status
      })));
    }

    const crt = loadedRules["creatures"];
    if (crt) {
      mergeSeed("lore", (crt.creatures || []).map(c => ({
        id: "lore-" + c.id,
        name: c.name,
        category: "Creature",
        region: c.habitat,
        discovery: `${c.family} · ${c.role} · Drops ${c.drops}`,
        status: c.minLevel <= 24 ? "Discovered" : "Hidden"
      })));
    }

    const items = loadedRules["items"];
    if (items && window.PQMMO) {
      window.PQMMO.RELIC_WEAPONS = items.relicWeapons || [];
      window.PQMMO.WEAPON_FAMILIES = items.weaponFamilies || [];
      window.PQMMO.AFFIXES = items.affixes || [];
    }

    const cond = loadedRules["conditions"];
    if (cond) {
      mergeSeed("effects", (cond.conditions || []).map(c => ({
        id: "eff-" + c.id,
        name: c.name,
        type: c.type,
        duration: c.duration,
        potency: c.maxStacks,
        counter: `${c.dispelType} dispel · ${c.effect}`
      })));
    }

    const enc = loadedRules["encounters"];
    if (enc) {
      mergeSeed("bosses", (enc.archbossEvents || []).map(b => ({
        id: b.id,
        name: b.name,
        region: b.region,
        rank: b.rank,
        level: b.level,
        status: b.status
      })));
    }

    const sp = loadedRules["spells"];
    if (sp) {
      mergeSeed("spellbook", (sp.spells || []).map(s => ({
        id: "sp-" + s.id,
        name: s.name,
        school: s.school,
        form: s.form,
        resource: s.resource,
        cost: s.cost,
        cooldown: s.cooldown,
        status: s.level === 0 ? "Equipped" : "Known"
      })));
    }
  }

  function renderRuleCatalogPreview(key) {
    const data = loadedRules[key];
    if (!data) return '<div class="ab-empty">Loading rule catalog…</div>';
    const q = gddFilter.trim().toLowerCase();
    const arrayKey = Object.keys(data).find(k => Array.isArray(data[k]) && data[k].length && typeof data[k][0] === "object");
    const rows = arrayKey ? data[arrayKey].filter(r => !q || JSON.stringify(r).toLowerCase().includes(q)) : [];
    const headerMeta = `<div class="ab-hero-summary-pills" style="margin-bottom:10px">
      <span class="ab-hero-stat-pill">Catalog <strong>${esc(data.catalog_id || key)}</strong></span>
      <span class="ab-hero-stat-pill">Profile <strong>${esc(data.rulesProfile || "srd-5.2.1")}</strong></span>
      <span class="ab-hero-stat-pill">Records <strong>${rows.length}</strong></span>
      <a class="button" href="rules/${esc(key)}.json" target="_blank" rel="noopener">Open JSON ↗</a>
    </div>`;

    if (!rows.length) {
      return headerMeta + '<pre class="gdd-pre"><code>' + esc(JSON.stringify(data, null, 2).slice(0, 6000)) + '</code></pre>';
    }
    const cards = rows.slice(0, 120).map(r => {
      const rarClass = r.rarity ? " rarity-" + esc(String(r.rarity).toLowerCase()) : "";
      const title = r.name || r.title || r.id || "Entry";
      const entries = Object.entries(r).filter(([k]) => !["id", "name", "title"].includes(k)).slice(0, 6);
      const summary = entries.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(Array.isArray(v) ? v.map(x => x?.name || x).join(", ") : typeof v === "object" && v !== null ? JSON.stringify(v) : v)}</b></div>`).join("");
      return `<article class="ab-inv-card rarity-common${rarClass}" style="cursor:default">
        <div class="ab-inv-card-top"><strong>${esc(title)}</strong>${r.rarity || r.tier || r.category || r.school ? `<span class="ab-rarity-tag">${esc(r.rarity || r.tier || r.category || r.school)}</span>` : ""}</div>
        <div class="ab-derived-bar">${summary}</div>
      </article>`;
    }).join("");
    const trunc = rows.length > 120 ? `<p class="small">Showing first 120 of ${rows.length} matching records. Refine your search to filter further.</p>` : "";
    return headerMeta + `<div class="ab-inv-grid">${cards}</div>` + trunc;
  }

  async function openMarkdownDoc(filename) {
    activeDocFile = filename;
    const host = $("gddContentBody");
    if (!host) return;
    if (!docCache[filename]) {
      host.innerHTML = '<div class="ab-empty">Loading design document…</div>';
      try {
        const res = await fetch(filename);
        if (!res.ok) throw new Error("HTTP " + res.status);
        docCache[filename] = await res.text();
      } catch (err) {
        host.innerHTML = `<div class="ab-empty">Could not load ${esc(filename)}: ${esc(err.message)}</div>`;
        return;
      }
    }
    host.innerHTML = `<div class="ab-hero-head"><div><h3 style="margin:0;border:0">${esc(filename)}</h3><span class="small">Markdown Game Design Document</span></div><a class="button" href="${esc(filename)}" target="_blank" rel="noopener">Raw Markdown ↗</a></div><article class="gdd-doc-body">${renderMarkdown(docCache[filename])}</article>`;
  }

  function renderGddLibraryPage() {
    const page = $("page-gdd-library");
    if (!page) return;
    const switcher = gddTab === "rules"
      ? RULE_FILES.map(([k, label]) => `<button type="button" data-gdd-rule="${esc(k)}" class="${activeRuleKey === k ? "ab-btn-primary" : ""}">${esc(label)}</button>`).join("")
      : GDD_DOCS.map(([f, label]) => `<button type="button" data-gdd-doc="${esc(f)}" class="${activeDocFile === f ? "ab-btn-primary" : ""}">${esc(label)}</button>`).join("");

    page.innerHTML = `
      <div class="ab-hero-head">
        <div>
          <h2 style="margin:0;border:0;padding:0">GDD, Lore &amp; Rules Library</h2>
          <span class="small">All 13 machine-readable rules/*.json catalogs &amp; 24 Markdown Game Design Documents</span>
        </div>
        <div class="ab-tabs" role="tablist">
          <button type="button" data-gdd-tab="rules" class="${gddTab === "rules" ? "active" : ""}">Rules Catalogs (${RULE_FILES.length})</button>
          <button type="button" data-gdd-tab="docs" class="${gddTab === "docs" ? "active" : ""}">Design Docs &amp; GDDs (${GDD_DOCS.length})</button>
        </div>
      </div>
      <div class="ab-inv-toolbar" style="margin-bottom:10px">
        <span class="small">${gddTab === "rules" ? "Select a catalog to inspect dungeons, classes, fortress floors, professions, spells & relics." : "Select any Markdown specification or GDD to read it formatted in-game."}</span>
        ${gddTab === "rules" ? `<input id="gddSearchInput" type="search" placeholder="Filter records..." value="${esc(gddFilter)}" style="max-width:260px">` : ""}
      </div>
      <div class="gdd-library-layout">
        <aside class="gdd-library-sidebar">${switcher}</aside>
        <section class="ab-hero-panel" id="gddContentBody">${gddTab === "rules" ? renderRuleCatalogPreview(activeRuleKey) : '<div class="ab-empty">Loading document…</div>'}</section>
      </div>
    `;

    $("gddSearchInput")?.addEventListener("input", e => {
      const pos = e.target.selectionStart;
      gddFilter = e.target.value;
      const body = $("gddContentBody");
      if (body && gddTab === "rules") body.innerHTML = renderRuleCatalogPreview(activeRuleKey);
      const inp = $("gddSearchInput");
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    if (gddTab === "docs") openMarkdownDoc(activeDocFile);
  }

  function installNavigation() {
    const main = document.querySelector(".maincol");
    const logDock = $("adventureLogDock");
    if (main && !$("page-gdd-library")) {
      const sec = document.createElement("section");
      sec.className = "box page";
      sec.id = "page-gdd-library";
      sec.hidden = true;
      main.insertBefore(sec, logDock || null);
    }

    const nav = $("nav");
    if (!nav) return;
    let group = nav.querySelector('[data-gui-group="rules5e"]');
    if (!group) {
      group = document.createElement("details");
      group.className = "navgroup";
      group.dataset.guiGroup = "rules5e";
      group.innerHTML = `<summary><span class="nav-summary-label">12. Rules, Story &amp; GDD</span><span class="nav-count" aria-label="3 pages">3</span></summary><div class="nav"><button type="button" data-page="rules5e">5E Rules &amp; Bestiary</button><button type="button" data-page="story">12-Act Campaign</button><button type="button" data-page="gdd-library">GDD &amp; Rules Library</button></div>`;
      nav.append(group);
    } else if (!group.querySelector('[data-page="gdd-library"]')) {
      const navDiv = group.querySelector(".nav");
      if (navDiv) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.page = "gdd-library";
        btn.textContent = "GDD & Rules Library";
        navDiv.append(btn);
      }
      const cnt = group.querySelector(".nav-count");
      if (cnt) cnt.textContent = String(group.querySelectorAll("button").length);
    }
  }

  document.addEventListener("click", e => {
    const pageBtn = e.target.closest('button[data-page="gdd-library"]');
    if (pageBtn) {
      const banner = document.querySelector(".ab-page-banner");
      if (banner) banner.hidden = false;
      document.querySelectorAll(".page").forEach(el => { el.hidden = el.id !== "page-gdd-library"; });
      document.querySelectorAll("#nav button").forEach(b => {
        const active = b === pageBtn;
        b.classList.toggle("active", active);
        if (active) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
      if ($("pageTitle")) $("pageTitle").textContent = "GDD & Rules Library";
      if ($("pageDesc")) $("pageDesc").textContent = "Interactive Markdown design library and 13 rules/*.json catalogs.";
      renderGddLibraryPage();
      window.dispatchEvent(new CustomEvent("autobattle:page", { detail: { page: "gdd-library" } }));
      return;
    }
    const tabBtn = e.target.closest("[data-gdd-tab]");
    if (tabBtn) { gddTab = tabBtn.dataset.gddTab; renderGddLibraryPage(); return; }
    const ruleBtn = e.target.closest("[data-gdd-rule]");
    if (ruleBtn) { activeRuleKey = ruleBtn.dataset.gddRule; gddTab = "rules"; renderGddLibraryPage(); return; }
    const docBtn = e.target.closest("[data-gdd-doc]");
    if (docBtn) { activeDocFile = docBtn.dataset.gddDoc; gddTab = "docs"; renderGddLibraryPage(); }
  });

  async function boot() {
    installNavigation();
    await Promise.allSettled(
      RULE_FILES.map(async ([k]) => {
        try {
          const res = await fetch(`rules/${k}.json`);
          if (res.ok) loadedRules[k] = await res.json();
        } catch {}
      })
    );
    hydrateWorkspaceRecords();
    if (!$("page-gdd-library")?.hidden) renderGddLibraryPage();
    window.AutoBattleGDD = {
      rules: loadedRules,
      ruleCatalogs: RULE_FILES,
      docs: GDD_DOCS,
      openDoc: filename => { gddTab = "docs"; activeDocFile = filename; document.querySelector('button[data-page="gdd-library"]')?.click(); },
      openCatalog: key => { gddTab = "rules"; activeRuleKey = key; document.querySelector('button[data-page="gdd-library"]')?.click(); }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
