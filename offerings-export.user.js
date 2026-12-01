// ==UserScript==
// @name         ScoutingEvent: Export offerings CSV
// @namespace    merit-badge-event
// @version      1.0
// @description  Adds a button to scoutingevent.com event pages that downloads the block/offerings list as offerings.csv for the Merit Badge Event Planner.
// @match        https://scoutingevent.com/*
// @match        http://scoutingevent.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  // A block line in the event description looks like:
  //   "BLOCK A — Saturday & Sunday, 9:00–11:30 AM: Artificial Intelligence, Bugling, ..."
  //   "MONDAY MORNING — Monday, 8:00 AM: Chess, ..."
  const TIME = String.raw`\d{1,2}:\d{2}(?:\s*[AP]M)?(?:\s*[–—-]\s*\d{1,2}:\d{2})?\s*[AP]M`;
  const BLOCK_RE = new RegExp(
    String.raw`^\s*(.+?)\s+[—–]\s+(.+?),\s*(${TIME})\s*:\s*(.+?)\s*$`,
    "i"
  );

  const clean = (s) => s.replace(/ /g, " ").replace(/\s+/g, " ").trim();

  // Normalize a badge name for comparison: drop "(2026 version)", treat "&" as "and",
  // ignore punctuation and case.
  const norm = (s) =>
    clean(s)
      .replace(/\(\d{4} version\)/i, "")
      .replace(/&/g, " and ")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

  // Looser key for matching description names to catalog entries: also drops every
  // parenthetical, so "Artificial Intelligence" matches "Artificial Intelligence (AI) (2025 version)".
  const key = (s) => norm(s.replace(/\([^)]*\)/g, ""));

  // Catalog rows: title, period (e.g. "Block A") and whether the class is listed as full.
  // Prefer the public class catalog; fall back to any class table on the page.
  function catalogEntries() {
    let titleEls = document.querySelectorAll("#viewClassCatalog .classtitle");
    if (!titleEls.length) titleEls = document.querySelectorAll(".classtitle");
    return [...titleEls].map((el) => {
      const tr = el.closest("tr");
      const cells = tr ? tr.querySelectorAll(":scope > td") : [];
      const period = cells.length ? clean(cells[cells.length - 1].textContent) : "";
      const full =
        /CLASS IS FULL/i.test(tr ? tr.textContent : "") || tr?.dataset.full === "1";
      return { title: el.textContent, period: norm(period), full };
    });
  }

  // "Yes"/"No" if the badge is found in the catalog, "" if not. Prefers the entry in the
  // same block; a class listed in any block counts as full if any matching entry is full.
  function fullStatus(badge, block, entries) {
    const matches = entries.filter((e) => key(e.title) === key(badge));
    if (!matches.length) return "";
    const sameBlock = matches.filter((e) => e.period === norm(block));
    return (sameBlock.length ? sameBlock : matches).some((e) => e.full) ? "Yes" : "No";
  }

  // Split on commas that are not inside parentheses.
  function splitTopLevel(list) {
    const parts = [];
    let depth = 0;
    let cur = "";
    for (const ch of list) {
      if (ch === "(") depth++;
      else if (ch === ")") depth = Math.max(0, depth - 1);
      if (ch === "," && depth === 0) {
        parts.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    parts.push(cur);
    return parts.map(clean).filter(Boolean);
  }

  // Greedily rejoin comma fragments when the joined text matches a catalog title,
  // e.g. "Signs" + "Signals & Codes" -> "Signs, Signals & Codes".
  function splitBadges(list, titles) {
    const frags = splitTopLevel(list);
    const out = [];
    for (let i = 0; i < frags.length; ) {
      let take = 1;
      for (let k = Math.min(5, frags.length - i); k > 1; k--) {
        if (titles.has(norm(frags.slice(i, i + k).join(", ")))) {
          take = k;
          break;
        }
      }
      out.push(frags.slice(i, i + take).join(", "));
      i += take;
    }
    return out;
  }

  function extractRows() {
    const entries = catalogEntries();
    const titles = new Set(entries.map((e) => norm(e.title)));
    const rows = [];
    document.querySelectorAll("p").forEach((p) => {
      const m = clean(p.textContent).match(BLOCK_RE);
      if (!m) return;
      const [, block, days, time, list] = m;
      const t = time.replace(/\s*[–—]\s*/g, "-");
      for (const badge of splitBadges(list, titles)) {
        rows.push([clean(block), clean(days), t, badge, fullStatus(badge, block, entries)]);
      }
    });
    return rows;
  }

  function toCsv(rows) {
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    return [["BLOCK", "DAYS", "TIME", "MERIT BADGE", "FULL"], ...rows]
      .map((r) => r.map(q).join(","))
      .join("\n");
  }

  function download(text, filename) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function addButton() {
    if (!extractRows().length) return; // not an event page with block listings
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Export offerings.csv";
    Object.assign(btn.style, {
      position: "fixed",
      right: "16px",
      bottom: "16px",
      zIndex: 99999,
      padding: "10px 14px",
      font: "bold 14px sans-serif",
      color: "#fff",
      background: "#003f87",
      border: "none",
      borderRadius: "6px",
      boxShadow: "0 2px 6px rgba(0,0,0,.3)",
      cursor: "pointer",
    });
    btn.addEventListener("click", () => {
      const rows = extractRows();
      download(toCsv(rows), "offerings.csv");
      btn.textContent = `Exported ${rows.length} offerings`;
      setTimeout(() => (btn.textContent = "Export offerings.csv"), 3000);
    });
    document.body.appendChild(btn);
  }

  addButton();
})();
