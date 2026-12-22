// Bars and intervals carry their numbers in data-* attributes; the CSP forbids inline styles.
{
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const LOW = -1, HIGH = 0.5;
  const at = (v) => ((v - LOW) / (HIGH - LOW)) * 100 + "%";
  const span = (a, b) => ((b - a) / (HIGH - LOW)) * 100 + "%";
  const sign = (v, d) => (v > 0 ? "+" : v < 0 ? "\u2212" : "") + Math.abs(v).toFixed(d);
  const REPORT = "https://github.com/Vijayesvar/prune/blob/main/case-studies/results/0.5/";
  const VERDICT = {
    improves: ["Better without it", "cut"], safe_to_cut: ["Safe to cut", "cut"], keep: ["Keep", "keep"],
    insufficient: ["Not enough evidence", "open"], not_removable: ["Can\u2019t be removed", "void"], never_ran: ["Never ran", "void"],
  };

  for (const n of document.querySelectorAll("[data-w]")) n.style.width = n.dataset.w + "%";
  for (const n of document.querySelectorAll("[data-x]")) n.style.left = n.dataset.x + "%";

  // Header rule appears once the page has scrolled.
  const bar = $(".bar");
  const stuck = () => bar.classList.toggle("stuck", scrollY > 8);
  addEventListener("scroll", stuck, { passive: true }); stuck();
  const menu = $(".menu");
  if (menu) {
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
    addEventListener("keydown", (e) => { if (e.key === "Escape") menu.open = false; });
  }

  // Copy buttons
  for (const b of document.querySelectorAll("[data-copy]")) {
    b.addEventListener("click", async () => {
      const code = document.getElementById(b.dataset.copy);
      let done = true;
      try { await navigator.clipboard.writeText(code.textContent.trim()); }
      catch { done = false; getSelection().selectAllChildren(code); }
      b.textContent = done ? "Copied" : "Press Ctrl+C";
      setTimeout(() => { b.textContent = "Copy"; }, 1800);
    });
  }

  // The bench
  const bench = $("#bench");
  if (bench && window.AUDITS) {
    const tabs = $(".tabs", bench), picks = $(".picks", bench), team = $(".team", bench);
    let audit, choice;

    const why = (a, c) => {
      if (c.verdict === "improves") return `The team answers more questions right without the ${c.label.toLowerCase()}. Even the low end of the range is a gain.`;
      if (c.verdict === "safe_to_cut") return `Any loss is within the 5-point margin at the low end of the range, across ${c.tasks} tasks${c.ids.length > 1 ? ", with both agents gone at once" : ""}.`;
      if (c.verdict === "keep") return `Quality falls sharply without it. The loss was clear after ${c.tasks} tasks, so Prune stopped testing and saved the rest of the budget.`;
      if (c.verdict === "insufficient") return "It looks harmless, but the low end of the range just misses the 5-point margin. Prune says so instead of guessing.";
      if (c.verdict === "never_ran") return `It made no call in ${a.runs} runs of the full team. Found from the runs Prune already had, so testing it cost nothing.`;
      return a.id === "langgraph_supervisor" ? "Every request enters through it. Without it there is no team to test." : "It is marked as protected: it is the agent that answers.";
    };

    const choices = (a) => {
      const list = a.agents.map((g) => ({ ...g, ids: [g.id], label: g.name }));
      if (a.cut && a.cut.ids.length > 1) {
        list.unshift({ ...a.cut, label: a.agents.filter((g) => a.cut.ids.includes(g.id)).map((g) => g.name).join(" + ") });
      }
      return list;
    };

    const show = (c) => {
      choice = c;
      for (const b of picks.children) { const on = b.choice === c; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }
      for (const s of team.children) s.classList.toggle("out", c.ids.includes(s.dataset.id));
      const cost = c.cost == null ? 0 : c.cost;
      $(".after i", bench).style.width = (c.verdict === "not_removable" ? 0 : 100 + cost) + "%";
      const after = audit.costPer1000 * (1 + cost / 100);
      $("#b-after", bench).textContent = c.verdict === "not_removable" ? "not tested" : "$" + after.toFixed(2);
      $("#b-without", bench).textContent = "Without " + (c.ids.length > 1 ? "both" : c.label);
      const sc = $(".scale", bench); sc.classList.toggle("none", !c.q);
      if (c.q) {
        $(".iv", sc).style.left = at(c.q[1]); $(".iv", sc).style.width = span(c.q[1], c.q[2]); $(".pt", sc).style.left = at(c.q[0]);
      }
      $(".verdict", bench).textContent = VERDICT[c.verdict][0];
      $(".why", bench).textContent = why(audit, c);
      $("#b-cost", bench).textContent = c.cost == null ? (c.verdict === "never_ran" ? "0%" : "\u2013") : sign(c.cost, 1) + "%";
      $("#b-q", bench).textContent = c.q ? sign(c.q[0], 3) : "\u2013";
      $("#b-range", bench).textContent = c.q ? sign(c.q[1], 3) + " to " + sign(c.q[2], 3) : "not tested";
      $("#b-tasks", bench).textContent = c.tasks || "\u2013";
    };

    const open = (a) => {
      audit = a;
      for (const b of tabs.children) { const on = b.audit === a; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; }
      $("#b-full", bench).textContent = "$" + a.costPer1000.toFixed(2);
      $("#b-report", bench).href = REPORT + a.id + "/report.md";
      const list = choices(a);
      team.replaceChildren(...a.agents.map((g) => {
        const s = el("div", "seg" + (g.share === 0 ? " zero" : g.share < 0.09 ? " tiny" : ""));
        s.dataset.id = g.id; s.style.flex = `${Math.max(g.share, 0.0001)} 1 ${g.share === 0 ? "92px" : "0px"}`;
        s.append(el("span", "", g.name), el("span", "n", Math.round(g.share * 100) + "%"));
        s.title = `${g.name}: ${(g.share * 100).toFixed(1)}% of the cost`;
        s.addEventListener("click", () => show(list.find((c) => c.ids.length === 1 && c.ids[0] === g.id)));
        return s;
      }));
      picks.replaceChildren(...list.map((c) => {
        const b = el("button", "", c.label); b.type = "button"; b.setAttribute("role", "radio"); b.choice = c;
        b.addEventListener("click", () => show(c)); return b;
      }));
      const best = list.find((c) => a.cut && c.ids.join() === a.cut.ids.join()) || list.find((c) => c.verdict === "never_ran") || list[0];
      show(best);
    };

    const arrows = (box, pick) => box.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const all = [...box.children], n = all[(all.indexOf(document.activeElement) + d + all.length) % all.length];
      n.focus(); pick(n);
    });
    tabs.replaceChildren(...window.AUDITS.map((a) => {
      const b = el("button", "", a.name); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "rig"); b.audit = a;
      b.addEventListener("click", () => open(a)); return b;
    }));
    arrows(tabs, (n) => open(n.audit)); arrows(picks, (n) => show(n.choice));
    for (const n of bench.querySelectorAll("[data-at]")) n.style.left = at(+n.dataset.at);
    $(".ok", bench).style.width = span(-0.05, HIGH);
    open(window.AUDITS[0]);
  }

  // Forest plot of every agent in the four audits
  const forest = $("#forest");
  if (forest && window.AUDITS) {
    for (const n of document.querySelectorAll(".forest .ax span")) n.style.left = at(+n.dataset.at);
    for (const a of window.AUDITS) {
      const g = el("tr", "grp"), gd = el("td", "", a.name); gd.colSpan = 4; g.append(gd); forest.append(g);
      for (const f of a.agents) {
        const [label, kind] = VERDICT[f.verdict], tr = el("tr", kind), plot = el("td", "plot"), v = el("td");
        if (f.q) {
          const p = el("div", "p"), band = el("div", "band-ok"), z = el("div", "z"), iv = el("div", "iv"), pt = el("div", "pt");
          band.style.left = at(-0.05); band.style.width = span(-0.05, HIGH); z.style.left = at(0);
          iv.style.left = at(f.q[1]); iv.style.width = span(f.q[1], f.q[2]); pt.style.left = at(f.q[0]);
          p.title = `${sign(f.q[0], 3)}, range ${sign(f.q[1], 3)} to ${sign(f.q[2], 3)}, ${f.tasks} tasks`;
          p.append(band, z, iv, pt); plot.append(p);
          p.setAttribute("role", "img"); p.setAttribute("aria-label", "Quality change " + p.title);
        } else plot.append(el("div", "none", f.verdict === "never_ran" ? "No call in " + a.runs + " runs, so nothing to test" : "Protected or the entry point, so not tested"));
        v.append(el("span", "v " + kind, label));
        tr.append(el("td", "", f.name), plot, el("td", "n", f.cost == null ? "\u2013" : sign(f.cost, 1) + "%"), v);
        forest.append(tr);
      }
    }
  }
}
