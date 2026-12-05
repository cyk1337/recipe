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
    all("[data-scale]").forEach((el) => {
      el.value = String(people);
    });
    all("[data-amount]").forEach((el) => {
      el.textContent =
        format((Number(el.dataset.amount) * people) / 2) +
        " " +
        el.dataset.unit;
    });
    all("[data-scale-note]").forEach((el) => {
      el.textContent = `按 ${people} 人计算；上方分析固定为两人配方。`;
    });
  }
  all("[data-scale]").forEach((el) =>
    el.addEventListener("change", () => scale(el.value)),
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
      const people = document.querySelector("[data-scale]")?.value || "2";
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
  all("[data-catalog-root]").forEach((root) => {
    const { entries, axes } = JSON.parse(
      root.querySelector("[data-catalog-data]").textContent,
    );
    const state = {
      kind: "",
      foods: "",
      style: "",
      method: "",
      status: "",
      query: "",
    };
    const cards = [...root.querySelectorAll("[data-catalog-card]")];
    const result = root.querySelector("[data-catalog-result]");
    const axisControl = root.querySelector("[data-catalog-axis]");
    const distribution = root.querySelector("[data-catalog-distribution]");
    const matches = (e) => {
      if (state.kind && e.kind !== state.kind) return false;
      if (state.foods && !e.foods.includes(state.foods)) return false;
      if (state.style && e.style !== state.style) return false;
      if (state.method && e.method !== state.method) return false;
      if (state.status === "做过" && !e.cooked) return false;
      if (state.status === "本周计划" && !e.planned) return false;
      const haystack = [
        e.title,
        ...e.ingredients,
        ...e.foods,
        e.style,
        e.method,
        e.taste,
      ]
        .join(" ")
        .toLocaleLowerCase();
      return state.query
        .trim()
        .toLocaleLowerCase()
        .split(/\s+/)
        .every((part) => haystack.includes(part));
    };
    function drawDistribution(visible) {
      const axis = axisControl.value,
        def = axes[axis],
        total = visible.length;
      distribution.replaceChildren();
      if (!total) {
        const empty = document.createElement("p");
        empty.className = "distribution-no-data";
        empty.textContent = "当前筛选暂无菜谱";
        distribution.append(empty);
      } else {
        for (const label of def.labels) {
          const count = visible.filter((e) =>
            axis === "foods" ? e.foods.includes(label) : e[axis] === label,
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
            const cell = document.createElement("i");
            cell.className = i < count ? "filled" : "";
            cell.setAttribute("aria-hidden", "true");
            meter.append(cell);
          }
          const value = document.createElement("b");
          value.textContent = String(count);
          const denominator = document.createElement("small");
          denominator.textContent = ` / ${total}`;
          value.append(denominator);
          row.append(name, meter, value);
          distribution.append(row);
        }
      }
      root.querySelector("[data-distribution-unit]").textContent = def.unit;
      root.querySelector("[data-distribution-caption]").textContent = def.note;
    }
    function update() {
      const visible = entries.filter(matches),
        ids = new Set(visible.map((e) => e.id));
      cards.forEach((card) => {
        card.hidden = !ids.has(card.dataset.catalogCard);
      });
      root.querySelectorAll("[data-catalog-group]").forEach((group) => {
        const count = visible.filter(
          (e) => e.kind === group.dataset.catalogGroup,
        ).length;
        group.hidden = count === 0;
        group.querySelector("[data-group-count]").textContent = `${count} 道`;
      });
      root
        .querySelectorAll("[data-catalog-kind]")
        .forEach((button) =>
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.catalogKind === state.kind),
          ),
        );
      result.textContent =
        visible.length === entries.length
          ? `共 ${visible.length} 道菜 · 按类别整理`
          : `找到 ${visible.length} / ${entries.length} 道菜`;
      root.querySelector("[data-catalog-empty]").hidden = visible.length > 0;
      const filterCount = ["foods", "style", "method", "status"].filter(
        (key) => state[key],
      ).length;
      const filterLabel = root.querySelector("[data-filter-count]");
      if (filterLabel)
        filterLabel.textContent = filterCount ? `已选 ${filterCount} 项` : "";
      drawDistribution(visible);
    }
    root.querySelectorAll("[data-catalog-kind]").forEach((button) =>
      button.addEventListener("click", () => {
        state.kind = button.dataset.catalogKind;
        update();
      }),
    );
    root.querySelectorAll("[data-catalog-filter]").forEach((select) =>
      select.addEventListener("change", () => {
        state[select.dataset.catalogFilter] = select.value;
        update();
      }),
    );
    root
      .querySelector("[data-catalog-search]")
      .addEventListener("input", (event) => {
        state.query = event.target.value;
        update();
      });
    axisControl.addEventListener("change", update);
    root.querySelectorAll("[data-catalog-reset]").forEach((button) =>
      button.addEventListener("click", () => {
        Object.keys(state).forEach((k) => (state[k] = ""));
        root
          .querySelectorAll("[data-catalog-filter]")
          .forEach((select) => (select.value = ""));
        root.querySelector("[data-catalog-search]").value = "";
        update();
      }),
    );
  });
})();
