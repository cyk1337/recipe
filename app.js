(() => {
  const all = (s) => [...document.querySelectorAll(s)];
  const read = (key) => {
    try {
      return localStorage.getItem("weekend-table:" + key);
    } catch {
      return null;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem("weekend-table:" + key, value);
    } catch {}
  };
  function setView(view) {
    all("[data-image-view]").forEach((el) => {
      el.dataset.imageView = view;
    });
    all("[data-view]").forEach((el) =>
      el.setAttribute("aria-pressed", String(el.dataset.view === view)),
    );
    write("image-view", view);
  }
  all(".dish-photo").forEach((img) => {
    const fail = () => {
      img.closest(".dish-image").classList.add("photo-failed");
    };
    img.addEventListener("error", fail);
    if (img.complete && !img.naturalWidth) fail();
  });
  setView(read("image-view") === "art" ? "art" : "photo");
  all("[data-view]").forEach((button) =>
    button.addEventListener("click", () => setView(button.dataset.view)),
  );
  all("[data-matrix]").forEach((button) =>
    button.addEventListener("click", () => {
      all("[data-matrix]").forEach((el) =>
        el.setAttribute("aria-pressed", String(el === button)),
      );
      all("[data-table]").forEach((el) => {
        el.hidden = el.dataset.table !== button.dataset.matrix;
      });
    }),
  );
  const format = (value) => Number(value.toFixed(2)).toString();
  function scale(value) {
    const people = Number(value);
    if (![1, 2, 3, 4].includes(people)) return;
    all("[data-servings]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.servings) === people),
      );
    });
    all("[data-amount]").forEach((el) => {
      el.textContent =
        format((Number(el.dataset.amount) * people) / 2) +
        " " +
        el.dataset.unit;
    });
    all("[data-step-base-note]").forEach((el) => {
      el.textContent =
        people === 2
          ? "步骤按两人基准展示；时间是观察窗口，完成标准才是下一步的依据。"
          : `清单已换算为 ${people} 人；步骤中的克数仍为两人基准，请按比例分配用量，增加份量时分批做。尺寸与熟度标准不变。`;
    });
    all("[data-scale-note]").forEach((el) => {
      el.textContent = `按 ${people} 人计算；搭配分析使用两人配方。`;
    });
  }
  all("[data-servings]").forEach((button) =>
    button.addEventListener("click", () => scale(button.dataset.servings)),
  );
  const checkboxes = all("[data-check]");
  function progress() {
    all("[data-progress]").forEach((el) => {
      el.textContent = String(
        checkboxes.filter((input) => input.checked).length,
      );
    });
  }
  checkboxes.forEach((input) => {
    input.checked = read(input.dataset.check) === "yes";
    input.addEventListener("change", () => {
      write(input.dataset.check, input.checked ? "yes" : "no");
      progress();
    });
  });
  progress();
  all("[data-reset-checks]").forEach((el) =>
    el.addEventListener("click", () => {
      checkboxes.forEach((input) => {
        input.checked = false;
        write(input.dataset.check, "no");
      });
      progress();
    }),
  );
  all("[data-copy-list]").forEach((button) =>
    button.addEventListener("click", async () => {
      const people =
        document.querySelector('[data-servings][aria-pressed="true"]')?.dataset
          .servings || "2";
      const text =
        `周末上桌 · ${people} 人采购清单\n` +
        all(".shopping-groups .check-row")
          .map(
            (row) =>
              `${row.querySelector("input").checked ? "✓" : "□"} ${row.querySelector("span").textContent.replace("建议搭配", "（建议搭配）")} ${row.querySelector("b").textContent}`,
          )
          .join("\n");
      const status = document.querySelector("[data-copy-status]");
      try {
        await Promise.race([
          navigator.clipboard.writeText(text),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Clipboard unavailable")), 1500),
          ),
        ]);
        status.textContent = "清单已复制，可以粘贴到备忘录。";
      } catch {
        status.textContent =
          "暂时无法自动复制，可选择下方文字手动复制：\n" + text;
      }
    }),
  );
  all("[data-print]").forEach((el) =>
    el.addEventListener("click", () => window.print()),
  );
  all("[data-sop-id]").forEach((root) => {
    const checks = [...root.querySelectorAll("[data-step-check]")];
    const progress = root.querySelector("[data-sop-progress]");
    function updateProgress() {
      progress.textContent = `${checks.filter((c) => c.checked).length} / ${checks.length} 步`;
      checks.forEach((c) =>
        c.closest(".sop-step").classList.toggle("step-is-complete", c.checked),
      );
    }
    checks.forEach((c) => {
      c.checked = read("step:" + c.dataset.stepCheck) === "yes";
      c.addEventListener("change", () => {
        write("step:" + c.dataset.stepCheck, c.checked ? "yes" : "no");
        updateProgress();
      });
    });
    root.querySelector("[data-sop-reset]").addEventListener("click", () => {
      checks.forEach((c) => {
        c.checked = false;
        write("step:" + c.dataset.stepCheck, "no");
      });
      updateProgress();
    });
    updateProgress();
    const dialog = root.querySelector("[data-blueprint-dialog]"),
      image = root.querySelector("[data-blueprint-image]");
    let zoom = 1;
    const redraw = () => {
      image.style.width = `${1600 * zoom}px`;
      root.querySelector("[data-blueprint-percent]").textContent =
        `${Math.round(zoom * 100)}%`;
    };
    root
      .querySelector("[data-blueprint-open]")
      .addEventListener("click", () => {
        zoom = Math.max(0.35, Math.min(1, (innerWidth - 70) / 1600));
        redraw();
        dialog.showModal();
        document.body.classList.add("modal-open");
      });
    root
      .querySelector("[data-blueprint-close]")
      .addEventListener("click", () => dialog.close());
    root.querySelectorAll("[data-blueprint-zoom]").forEach((b) =>
      b.addEventListener("click", () => {
        zoom = Math.max(
          0.25,
          Math.min(2, zoom + (b.dataset.blueprintZoom === "in" ? 0.25 : -0.25)),
        );
        redraw();
      }),
    );
    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      root
        .querySelector("[data-blueprint-open]")
        .focus({ preventScroll: true });
    });
  });
  all("[data-catalog-root]").forEach((root) => {
    const {
      entries,
      axes,
      choices,
      pageSize: defaultPageSize,
    } = JSON.parse(root.querySelector("[data-catalog-data]").textContent);
    const $ = (selector) => root.querySelector(selector);
    const $$ = (selector) => [...root.querySelectorAll(selector)];
    const filterKeys = [
      "foods",
      "style",
      "taste",
      "method",
      "status",
      ...(choices.collection ? ["collection"] : []),
    ];
    let browseDimension = "style";
    const state = {
      kind: "",
      foods: "",
      style: "",
      taste: "",
      method: "",
      status: "",
      collection: "",
      query: "",
      view: "browse",
      axis: "kind",
      page: 1,
      pageSize: String(defaultPageSize),
    };
    const cards = $$("[data-catalog-card]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cardAnimations = new Set();
    let revealObserver = null,
      lastReveal = "";
    function stopReveals() {
      revealObserver?.disconnect();
      cardAnimations.forEach((animation) => animation.cancel());
      cardAnimations.clear();
    }
    function revealCards(visible) {
      const signature =
        state.view + ":" + visible.map((c) => c.dataset.catalogCard).join(",");
      if (signature === lastReveal) return;
      lastReveal = signature;
      stopReveals();
      if (reducedMotion.matches || state.view !== "browse") return;
      function enter(card, index) {
        if (card.hidden || typeof card.animate !== "function") return;
        const animation = card.animate(
          [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 280,
            delay: Math.min(index % 4, 3) * 35,
            easing: "cubic-bezier(.2,.7,.3,1)",
            fill: "backwards",
          },
        );
        cardAnimations.add(animation);
        animation.finished.then(
          () => cardAnimations.delete(animation),
          () => cardAnimations.delete(animation),
        );
      }
      if ("IntersectionObserver" in window) {
        const position = new Map(visible.map((card, index) => [card, index]));
        const observer = new IntersectionObserver(
          (items) => {
            if (revealObserver !== observer) return;
            for (const item of items)
              if (item.isIntersecting) {
                observer.unobserve(item.target);
                if (!reducedMotion.matches)
                  enter(item.target, position.get(item.target));
              }
          },
          { threshold: 0.08, rootMargin: "0px 0px 24px 0px" },
        );
        revealObserver = observer;
        visible.forEach((card) => observer.observe(card));
      } else
        visible.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          if (rect.top < innerHeight && rect.bottom > 0) enter(card, index);
        });
    }
    reducedMotion.addEventListener("change", stopReveals);
    const dialog = $("[data-filter-dialog]");
    const opener = $("[data-filter-open]");
    let draft = {};
    function readURL() {
      const params = new URL(location.href).searchParams;
      state.kind = axes.kind.labels.includes(params.get("kind"))
        ? params.get("kind")
        : "";
      for (const key of filterKeys)
        state[key] = choices[key].values.includes(params.get(key))
          ? params.get(key)
          : "";
      state.query = params.get("q") || "";
      state.view = params.get("view") === "stats" ? "stats" : "browse";
      state.axis = Object.hasOwn(axes, params.get("axis"))
        ? params.get("axis")
        : "kind";
      state.page = Math.max(1, parseInt(params.get("page"), 10) || 1);
      state.pageSize = ["12", "24", "all"].includes(params.get("size"))
        ? params.get("size")
        : String(defaultPageSize);
      $("[data-catalog-search]").value = state.query;
    }
    function saveURL() {
      const url = new URL(location.href);
      for (const key of ["kind", ...filterKeys])
        state[key]
          ? url.searchParams.set(key, state[key])
          : url.searchParams.delete(key);
      state.query
        ? url.searchParams.set("q", state.query)
        : url.searchParams.delete("q");
      state.view === "stats"
        ? url.searchParams.set("view", "stats")
        : url.searchParams.delete("view");
      state.axis !== "kind"
        ? url.searchParams.set("axis", state.axis)
        : url.searchParams.delete("axis");
      state.page > 1
        ? url.searchParams.set("page", state.page)
        : url.searchParams.delete("page");
      state.pageSize !== String(defaultPageSize)
        ? url.searchParams.set("size", state.pageSize)
        : url.searchParams.delete("size");
      history.replaceState(null, "", url);
    }
    function matches(entry, filters = state) {
      if (filters.collection && entry.collection !== filters.collection)
        return false;
      if (filters.kind && entry.kind !== filters.kind) return false;
      if (filters.foods && !entry.foods.includes(filters.foods)) return false;
      if (filters.style && entry.style !== filters.style) return false;
      if (filters.taste && entry.taste !== filters.taste) return false;
      if (filters.method && entry.method !== filters.method) return false;
      if (filters.status === "做过" && !entry.cooked) return false;
      if (filters.status === "本周计划" && !entry.planned) return false;
      const text = [
        entry.title,
        ...entry.ingredients,
        ...entry.foods,
        entry.style,
        entry.method,
        entry.taste,
      ]
        .join(" ")
        .toLocaleLowerCase();
      return filters.query
        .trim()
        .toLocaleLowerCase()
        .split(/\s+/)
        .every((term) => text.includes(term));
    }
    function drawDistribution(filtered) {
      const def = axes[state.axis],
        total = filtered.length;
      const region = $("[data-catalog-distribution]");
      region.replaceChildren();
      $("[data-distribution-title]").textContent = def.title;
      $("[data-distribution-unit]").textContent = def.unit;
      $("[data-distribution-caption]").textContent = def.note;
      $("[data-stats-scope]").textContent = `当前统计 ${total} 道菜谱`;
      $$("[data-catalog-axis]").forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.catalogAxis === state.axis),
        ),
      );
      if (!total) {
        const p = document.createElement("p");
        p.className = "distribution-no-data";
        p.textContent = "当前筛选暂无菜谱";
        region.append(p);
        return;
      }
      for (const label of def.labels) {
        const count = filtered.filter((e) =>
          state.axis === "foods"
            ? e.foods.includes(label)
            : e[state.axis] === label,
        ).length;
        const row = document.createElement("div");
        row.className = "distribution-row";
        const name = document.createElement("span");
        name.textContent = label;
        const meter = document.createElement("span");
        meter.className = "catalog-meter";
        meter.setAttribute("role", "img");
        meter.setAttribute(
          "aria-label",
          `${label}：${count} 道，共 ${total} 道`,
        );
        for (let i = 0; i < total; i++) {
          const mark = document.createElement("i");
          mark.className = i < count ? "filled" : "";
          mark.setAttribute("aria-hidden", "true");
          meter.append(mark);
        }
        const value = document.createElement("b");
        value.textContent = String(count);
        const denominator = document.createElement("small");
        denominator.textContent = ` / ${total}`;
        value.append(denominator);
        row.append(name, meter, value);
        region.append(row);
      }
    }
    function drawActiveFilters() {
      const region = $("[data-active-filters]");
      region.replaceChildren();
      const selected = filterKeys.filter((key) => state[key]);
      for (const key of selected) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "active-filter-chip";
        button.textContent = state[key] + " ×";
        button.setAttribute(
          "aria-label",
          `移除${choices[key].label}筛选：${state[key]}`,
        );
        button.addEventListener("click", () => {
          state[key] = "";
          state.page = 1;
          update();
        });
        region.append(button);
      }
      if (selected.length) {
        const reset = document.createElement("button");
        reset.type = "button";
        reset.className = "text-button";
        reset.textContent = "清除";
        reset.addEventListener("click", () => {
          filterKeys.forEach((key) => (state[key] = ""));
          state.page = 1;
          update();
        });
        region.append(reset);
      }
      region.hidden = !selected.length;
      const count = $("[data-filter-count]");
      count.textContent = String(selected.length);
      count.hidden = !selected.length;
    }
    function turnPage(page) {
      state.page = page;
      update();
      $("[data-catalog-result]").scrollIntoView({
        block: "start",
        behavior: "auto",
      });
      $("#catalog-results").focus({ preventScroll: true });
    }
    function update(persist = true) {
      const filtered = entries.filter((e) => matches(e)),
        pageSize =
          state.pageSize === "all"
            ? Math.max(1, filtered.length)
            : Number(state.pageSize),
        pages = Math.max(1, Math.ceil(filtered.length / pageSize));
      state.page = Math.min(state.page, pages);
      const from = (state.page - 1) * pageSize,
        slice = filtered.slice(from, from + pageSize),
        ids = new Set(slice.map((e) => e.id));
      cards.forEach((card) => {
        card.hidden = !ids.has(card.dataset.catalogCard);
      });
      $("[data-catalog-result]").textContent = `${filtered.length} 道菜谱`;
      $("[data-catalog-page-context]").textContent = filtered.length
        ? `${from + 1}–${Math.min(from + pageSize, filtered.length)} / ${filtered.length}`
        : "";
      $("[data-catalog-empty]").hidden = filtered.length > 0;
      $("[data-catalog-pagination]").hidden = pages < 2;
      $("[data-catalog-top-pagination]").hidden = pages < 2;
      $$("[data-catalog-page-size]").forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.catalogPageSize === state.pageSize),
        ),
      );
      $$("[data-catalog-page-jump]").forEach(
        (b) =>
          (b.disabled =
            b.dataset.catalogPageJump === "prev"
              ? state.page <= 1
              : state.page >= pages),
      );
      $("[data-catalog-prev]").disabled = state.page <= 1;
      $("[data-catalog-next]").disabled = state.page >= pages;
      const pageButtons = $("[data-catalog-pages]");
      pageButtons.replaceChildren();
      for (let page = 1; page <= pages; page++) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String(page);
        button.setAttribute("aria-label", `第 ${page} 页`);
        if (page === state.page) button.setAttribute("aria-current", "page");
        button.addEventListener("click", () => turnPage(page));
        pageButtons.append(button);
      }
      $$("[data-catalog-kind]").forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.catalogKind === state.kind),
        ),
      );
      $$("[data-catalog-view]").forEach((button) => {
        const active = button.dataset.catalogView === state.view;
        button.setAttribute("aria-selected", String(active));
        button.tabIndex = active ? 0 : -1;
      });
      $$("[data-catalog-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.catalogPanel !== state.view;
      });
      const choiceRegion = $("[data-browse-choices]");
      choiceRegion.replaceChildren();
      $$("[data-browse-dimension]").forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.browseDimension === browseDimension),
        ),
      );
      for (const value of ["", ...choices[browseDimension].values]) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = value || "全部";
        b.setAttribute(
          "aria-pressed",
          String(state[browseDimension] === value),
        );
        b.addEventListener("click", () => {
          state[browseDimension] = value;
          state.page = 1;
          update();
        });
        choiceRegion.append(b);
      }
      $$("[data-recommendation-collection]").forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.recommendationCollection === state.collection),
        ),
      );
      drawActiveFilters();
      drawDistribution(filtered);
      if (persist) saveURL();
      revealCards(
        slice.map((e) =>
          cards.find((card) => card.dataset.catalogCard === e.id),
        ),
      );
    }
    function updateDraft() {
      $$("[data-filter-option]").forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(
            button.dataset.filterValue === draft[button.dataset.filterOption],
          ),
        ),
      );
      const count = entries.filter((e) =>
        matches(e, { ...state, ...draft }),
      ).length;
      $("[data-filter-apply]").textContent = `查看 ${count} 道菜`;
    }
    function closeDialog() {
      dialog.close();
    }
    opener.addEventListener("click", () => {
      draft = Object.fromEntries(filterKeys.map((key) => [key, state[key]]));
      updateDraft();
      dialog.showModal();
      document.body.classList.add("modal-open");
    });
    $("[data-filter-close]").addEventListener("click", closeDialog);
    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      opener.focus({ preventScroll: true });
    });
    dialog.addEventListener("click", (event) => {
      const bounds = dialog.getBoundingClientRect();
      if (
        event.target === dialog &&
        (event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom)
      )
        closeDialog();
    });
    $$("[data-filter-option]").forEach((button) =>
      button.addEventListener("click", () => {
        draft[button.dataset.filterOption] = button.dataset.filterValue;
        updateDraft();
      }),
    );
    $("[data-filter-clear]").addEventListener("click", () => {
      filterKeys.forEach((key) => (draft[key] = ""));
      updateDraft();
    });
    $("[data-filter-apply]").addEventListener("click", () => {
      Object.assign(state, draft);
      state.page = 1;
      update();
      closeDialog();
    });
    $$("[data-catalog-kind]").forEach((button) =>
      button.addEventListener("click", () => {
        state.kind = button.dataset.catalogKind;
        state.page = 1;
        update();
      }),
    );
    $$("[data-recommendation-collection]").forEach((b) =>
      b.addEventListener("click", () => {
        state.collection = b.dataset.recommendationCollection;
        state.page = 1;
        update();
      }),
    );
    $("[data-catalog-search]").addEventListener("input", (event) => {
      state.query = event.target.value;
      state.page = 1;
      update();
    });
    const tabs = $$("[data-catalog-view]");
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        state.view = tab.dataset.catalogView;
        update();
      });
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft")
          next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].click();
        tabs[next].focus();
      });
    });
    $$("[data-catalog-axis]").forEach((button) =>
      button.addEventListener("click", () => {
        state.axis = button.dataset.catalogAxis;
        update();
      }),
    );
    $$("[data-catalog-page-size]").forEach((button) =>
      button.addEventListener("click", () => {
        state.pageSize = button.dataset.catalogPageSize;
        state.page = 1;
        update();
      }),
    );
    $$("[data-catalog-page-jump]").forEach((button) =>
      button.addEventListener("click", () =>
        turnPage(
          state.page + (button.dataset.catalogPageJump === "next" ? 1 : -1),
        ),
      ),
    );
    $("[data-catalog-prev]").addEventListener("click", () =>
      turnPage(state.page - 1),
    );
    $("[data-catalog-next]").addEventListener("click", () =>
      turnPage(state.page + 1),
    );
    $$("[data-catalog-reset]").forEach((button) =>
      button.addEventListener("click", () => {
        ["kind", ...filterKeys, "query"].forEach((key) => (state[key] = ""));
        state.page = 1;
        $("[data-catalog-search]").value = "";
        update();
      }),
    );
    window.addEventListener("popstate", () => {
      readURL();
      update(false);
    });
    $$("[data-browse-dimension]").forEach((b) =>
      b.addEventListener("click", () => {
        browseDimension = b.dataset.browseDimension;
        update(false);
      }),
    );
    readURL();
    update(false);
  });
  all("[data-page-tabs]").forEach((root) => {
    const tabs = [...root.querySelectorAll("[data-page-tab]")],
      panels = [...root.querySelectorAll("[data-page-panel]")];
    function activate(key, persist = true) {
      tabs.forEach((tab) => {
        const active = tab.dataset.pageTab === key;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach(
        (panel) => (panel.hidden = panel.dataset.pagePanel !== key),
      );
      if (persist) {
        const url = new URL(location.href);
        url.searchParams.set("tab", key);
        history.replaceState(null, "", url);
      }
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab.dataset.pageTab));
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft")
          next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].click();
        tabs[next].focus();
      });
    });
    const initial = new URL(location.href).searchParams.get("tab");
    activate(
      tabs.some((tab) => tab.dataset.pageTab === initial)
        ? initial
        : tabs[0].dataset.pageTab,
      false,
    );
  });
  if (document.body.dataset.home === "true") {
    const aliases = {
      "#archive": "collection/",
      "#undated-history": "collection/",
    };
    const redirect = () => {
      if (aliases[location.hash]) location.replace(aliases[location.hash]);
    };
    window.addEventListener("hashchange", redirect);
    redirect();
  }
})();
