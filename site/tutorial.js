(() => {
  const all = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const pinnedTermCleanup = () => {
    const tip = document.querySelector(".term-popover");
    if (tip) tip.hidden = true;
  };
  all("[data-tutorial-id]").forEach((root) => {
    const data = JSON.parse(
        root.querySelector("[data-tutorial-data]").textContent,
      ),
      tabs = all("[data-tutorial-step]", root),
      lessons = all("[data-tutorial-lesson]", root),
      checks = all("[data-tutorial-check]", root);
    let active = 0;
    const read = (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    };
    const save = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
    };
    function progress() {
      const count = checks.filter((c) => c.checked).length;
      root.querySelector("[data-tutorial-progress]").textContent =
        `${count} / ${data.count} 步完成`;
      tabs.forEach((tab, i) =>
        tab.classList.toggle("station-complete", checks[i].checked),
      );
    }
    checks.forEach((c) => {
      c.checked = read("cooking-step:" + c.dataset.tutorialCheck) === "yes";
      c.addEventListener("change", () => {
        save(
          "cooking-step:" + c.dataset.tutorialCheck,
          c.checked ? "yes" : "no",
        );
        progress();
      });
    });
    progress();
    function activate(index, persist = true) {
      active = Math.max(0, Math.min(data.count - 1, index));
      pinnedTermCleanup();
      tabs.forEach((t, i) => {
        t.setAttribute("aria-selected", String(i === active));
        t.tabIndex = i === active ? 0 : -1;
      });
      lessons.forEach((p, i) => (p.hidden = i !== active));
      const strip = root.querySelector(".circuit-strip");
      const rect = tabs[active].getBoundingClientRect();
      const boundary = strip.getBoundingClientRect();
      if (rect.left < boundary.left || rect.right > boundary.right)
        strip.scrollLeft +=
          rect.left - boundary.left - (strip.clientWidth - rect.width) / 2;
      root.querySelector("[data-tutorial-prev]").disabled = active === 0;
      root.querySelector("[data-tutorial-next]").disabled =
        active === data.count - 1;
      root.querySelector("[data-tutorial-position]").textContent =
        `${active + 1} / ${data.count}`;
      if (persist) {
        const u = new URL(location.href);
        u.searchParams.set("step", String(active + 1));
        history.replaceState(null, "", u);
      }
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(i));
      tab.addEventListener("keydown", (e) => {
        let n;
        if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") n = (i + tabs.length - 1) % tabs.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = tabs.length - 1;
        else return;
        e.preventDefault();
        activate(n);
        tabs[n].focus();
      });
    });
    root.querySelector("[data-tutorial-prev]").addEventListener("click", () => {
      activate(active - 1);
      tabs[active].scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "auto",
      });
      root
        .querySelector(".tutorial-stage")
        .scrollIntoView({ block: "start", behavior: "auto" });
    });
    root.querySelector("[data-tutorial-next]").addEventListener("click", () => {
      activate(active + 1);
      tabs[active].scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "auto",
      });
      root
        .querySelector(".tutorial-stage")
        .scrollIntoView({ block: "start", behavior: "auto" });
    });
    const n = parseInt(new URL(location.href).searchParams.get("step"), 10);
    activate(Number.isFinite(n) ? n - 1 : 0, false);
    window.addEventListener("popstate", () => {
      const step = parseInt(
        new URL(location.href).searchParams.get("step"),
        10,
      );
      activate(Number.isFinite(step) ? step - 1 : 0, false);
    });
  });
  const glossary = document.querySelector("[data-glossary]");
  if (glossary) {
    const terms = JSON.parse(glossary.textContent),
      tip = document.querySelector(".term-popover");
    let pinned = null,
      timer = null;
    const hide = () => {
      tip.hidden = true;
      all(".cooking-term[aria-describedby]").forEach((b) =>
        b.removeAttribute("aria-describedby"),
      );
    };
    const show = (button) => {
      clearTimeout(timer);
      tip.querySelector("[data-term-title]").textContent = button.dataset.term;
      tip.querySelector("[data-term-definition]").textContent =
        terms[button.dataset.term];
      tip.hidden = false;
      button.setAttribute("aria-describedby", tip.id);
      const r = button.getBoundingClientRect(),
        w = Math.min(320, innerWidth - 24);
      tip.style.width = w + "px";
      tip.style.left =
        Math.max(12, Math.min(innerWidth - w - 12, r.left)) + "px";
      const h = tip.getBoundingClientRect().height;
      tip.style.top =
        (r.bottom + h + 12 < innerHeight
          ? r.bottom + 8
          : Math.max(10, r.top - h - 8)) + "px";
    };
    all(".cooking-term").forEach((b) => {
      b.addEventListener("pointerenter", () => {
        if (matchMedia("(hover: hover)").matches) show(b);
      });
      b.addEventListener("pointerleave", () => {
        if (pinned !== b && document.activeElement !== b)
          timer = setTimeout(hide, 120);
      });
      b.addEventListener("focus", () => {
        b.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: "instant",
        });
        show(b);
      });
      b.addEventListener("blur", () => {
        if (pinned !== b) hide();
      });
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (pinned === b) {
          pinned = null;
          hide();
        } else {
          pinned = b;
          show(b);
        }
      });
    });
    tip.addEventListener("pointerenter", () => clearTimeout(timer));
    tip.addEventListener("pointerleave", () => {
      if (!pinned) hide();
    });
    document.addEventListener("click", (e) => {
      if (!tip.contains(e.target)) {
        pinned = null;
        hide();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        pinned = null;
        hide();
      }
    });
    window.addEventListener(
      "scroll",
      () => {
        const focused = document.activeElement;
        if (!tip.hidden && focused?.matches(".cooking-term")) {
          const bounds = focused.getBoundingClientRect();
          if (bounds.bottom > 0 && bounds.top < innerHeight) {
            show(focused);
            return;
          }
        }
        pinned = null;
        hide();
      },
      { passive: true },
    );
  }
  all("[data-nutrition-root]").forEach((root) => {
    const data = JSON.parse(
      root.querySelector("[data-nutrition-data]").textContent,
    );
    let group = "macro",
      key = "energy",
      basis = 1;
    const format = (v, u) =>
      v === null
        ? "—"
        : (u === "kcal" || v >= 100
            ? Math.round(v)
            : Number(v.toFixed(v < 1 ? 2 : 1))
          ).toLocaleString("zh-CN");
    function update() {
      const m = data.metrics.find((x) => x.key === key),
        n = data.nutrients[key];
      all("[data-nutrient]", root).forEach((b) => {
        b.hidden = b.dataset.nutrientGroup !== group;
        b.setAttribute("aria-pressed", String(b.dataset.nutrient === key));
      });
      all("[data-nutrition-group]", root).forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.nutritionGroup === group),
        ),
      );
      all("[data-nutrition-basis]", root).forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(Number(b.dataset.nutritionBasis) === basis),
        ),
      );
      root.querySelector("[data-nutrient-label]").textContent = m.label;
      root.querySelector("[data-nutrient-total]").textContent = format(
        n.total === null ? null : n.total * basis,
        m.unit,
      );
      root.querySelector("[data-nutrient-unit]").textContent = m.unit;
      root.querySelector("[data-nutrient-status]").textContent = n.complete
        ? "已匹配原料估算"
        : "已匹配部分小计";
      const region = root.querySelector("[data-nutrient-contributors]");
      region.replaceChildren();
      const max = n.contributors[0]?.value || 1;
      for (const c of n.contributors) {
        const row = document.createElement("div");
        row.className = "nutrient-contributor";
        const name = document.createElement("span");
        name.textContent = c.name;
        const track = document.createElement("div"),
          bar = document.createElement("i");
        bar.style.width = (c.value / max) * 100 + "%";
        track.append(bar);
        const value = document.createElement("b");
        value.textContent = format(c.value * basis, m.unit) + " " + m.unit;
        row.append(name, track, value);
        region.append(row);
      }
      if (!n.contributors.length) {
        const p = document.createElement("p");
        p.textContent = "已匹配条目未显示此营养素贡献；缺项仍需补充。";
        region.append(p);
      }
      root.querySelector("[data-nutrient-note]").textContent =
        (group === "vitamin"
          ? "维生素为有机化合物，原料含量未校正加热、焯水和保存损失。"
          : group === "mineral"
            ? "矿物质按元素质量统计；钠要结合盐、酱料和加工食品，未匹配的不能当零。"
            : "这是原料投入估算，添加油按全量计入，不等于实际吃下的能量。") +
        " 同一营养素内比较来源贡献，不是达标率。" +
        (n.missing.length ? " 该项还缺：" + n.missing.join("、") + "。" : "");
    }
    all("[data-nutrition-group]", root).forEach((b) =>
      b.addEventListener("click", () => {
        group = b.dataset.nutritionGroup;
        key = data.metrics.find((m) => m.group === group).key;
        update();
      }),
    );
    all("[data-nutrient]", root).forEach((b) =>
      b.addEventListener("click", () => {
        key = b.dataset.nutrient;
        update();
      }),
    );
    all("[data-nutrition-basis]", root).forEach((b) =>
      b.addEventListener("click", () => {
        basis = Number(b.dataset.nutritionBasis);
        update();
      }),
    );
  });
  const weekly = document.querySelector("[data-weekly-nav]");
  if (weekly) {
    const sections = ["menu", "balance", "nutrition", "shopping"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const links = all("[data-weekly-nav] a");
    const update = () => {
      let current = sections[0]?.id;
      for (const s of sections)
        if (s.getBoundingClientRect().top < 180) current = s.id;
      links.forEach((a) =>
        a.setAttribute(
          "aria-current",
          a.hash === "#" + current ? "location" : "false",
        ),
      );
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }
})();
