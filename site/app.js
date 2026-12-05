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
})();
