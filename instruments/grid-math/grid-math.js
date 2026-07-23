(function () {
  "use strict";

  const WIDTH_MIN = 320;
  const WIDTH_MAX = 1920;
  const OPTIONS = {
    cols: [4, 8, 12, 16],
    gutter: [8, 16, 24, 32],
    margin: [16, 24, 32, 48],
  };
  const PRESETS = {
    "laneview-1440": { width: 1200, cols: 12, gutter: 24, margin: 24 },
    "laneview-1024": { width: 960, cols: 8, gutter: 24, margin: 24 },
    "laneview-768": { width: 768, cols: 8, gutter: 24, margin: 24 },
  };

  function validOption(name, value, fallback) {
    return OPTIONS[name].includes(value) ? value : fallback;
  }

  function initGridMath(root) {
    const frame = root.querySelector("[data-inst-frame]");
    const demo = root.querySelector("[data-inst-demo]");
    const widthInput = root.querySelector("[data-inst-grid-math-width]");
    const result = root.querySelector("[data-inst-grid-math-result]");
    const status = root.querySelector("[data-inst-grid-math-status]");
    const warning = root.querySelector("[data-inst-grid-math-warning]");
    const equation = root.querySelector("[data-inst-grid-math-equation]");
    const gapNote = root.querySelector("[data-inst-grid-math-gap-note]");
    const columns = root.querySelector("[data-inst-grid-math-columns]");
    const renderMeta = root.querySelector("[data-inst-grid-math-render-meta]");
    const choiceButtons = Array.from(
      root.querySelectorAll("[data-inst-grid-math-choice]"),
    );
    const presetButtons = Array.from(
      root.querySelectorAll("[data-inst-grid-math-preset]"),
    );
    const brokenToggle = root.querySelector('[data-inst-toggle="broken"]');
    const params = new URLSearchParams(window.location.search);

    if (
      !frame ||
      !demo ||
      !widthInput ||
      !result ||
      !status ||
      !warning ||
      !equation ||
      !gapNote ||
      !columns ||
      !renderMeta
    ) {
      return;
    }

    const state = {
      width: 1200,
      cols: validOption(
        "cols",
        Number.parseInt(params.get("cols"), 10),
        12,
      ),
      gutter: validOption(
        "gutter",
        Number.parseInt(params.get("gutter"), 10),
        24,
      ),
      margin: validOption(
        "margin",
        Number.parseInt(params.get("margin"), 10),
        24,
      ),
    };

    function nearestCleanWidth(width, cols, occupied) {
      const nearestColumn = Math.round((width - occupied) / cols);
      const minimumColumn = Math.max(
        1,
        Math.ceil((WIDTH_MIN - occupied) / cols),
      );
      const maximumColumn = Math.max(
        minimumColumn,
        Math.floor((WIDTH_MAX - occupied) / cols),
      );
      const column = Math.min(
        Math.max(nearestColumn, minimumColumn),
        maximumColumn,
      );
      return occupied + column * cols;
    }

    function setChoiceState(name, value) {
      choiceButtons.forEach((button) => {
        if (button.dataset.instGridMathChoice !== name) return;
        const buttonValue = Number.parseInt(
          button.dataset.instGridMathValue,
          10,
        );
        button.setAttribute("aria-pressed", String(buttonValue === value));
      });
    }

    function updateColumns(count) {
      Array.from(columns.children).forEach((column, index) => {
        column.hidden = index >= count;
      });
    }

    function render() {
      const broken = root.dataset.instBroken === "true";
      const gapCount = broken ? state.cols : state.cols - 1;
      const occupied = 2 * state.margin + gapCount * state.gutter;
      const available = state.width - occupied;
      const columnWidth = available / state.cols;
      const isValid = columnWidth > 0;
      const isWhole =
        isValid && Math.abs(columnWidth - Math.round(columnWidth)) < 0.000001;
      const substituted = `(${state.width} − 2×${state.margin} − (${state.cols}−${broken ? 0 : 1})×${state.gutter}) ÷ ${state.cols}`;

      demo.style.setProperty("--inst-grid-math-cols", String(state.cols));
      demo.style.setProperty("--inst-grid-math-gutter", `${state.gutter}px`);
      demo.style.setProperty("--inst-grid-math-margin", `${state.margin}px`);
      root.dataset.instGridMathFractional = String(isValid && !isWhole);
      root.dataset.instGridMathInvalid = String(!isValid);

      widthInput.value = String(state.width);
      setChoiceState("cols", state.cols);
      setChoiceState("gutter", state.gutter);
      setChoiceState("margin", state.margin);
      updateColumns(state.cols);

      const termValues = {
        container: String(state.width),
        margin: `2×${state.margin}`,
        "gap-count": broken
          ? `(${state.cols})`
          : `(${state.cols}−1)`,
        gutter: String(state.gutter),
        cols: String(state.cols),
      };

      Object.entries(termValues).forEach(([name, value]) => {
        const target = root.querySelector(
          `[data-inst-grid-math-term-value="${name}"]`,
        );
        if (target) target.textContent = value;
      });

      equation.setAttribute("aria-label", substituted);
      gapNote.textContent = broken
        ? `Broken: ${state.cols} columns were given ${state.cols} gutters.`
        : `${state.cols} columns make ${state.cols - 1} gutters.`;
      renderMeta.textContent =
        `${state.width} container · ${state.margin} margin · ` +
        `${state.cols} columns · ${state.gutter} gutter`;

      if (!isValid) {
        result.value = "—";
        result.textContent = "—";
        status.textContent = "No column space remains.";
        warning.hidden = false;
        warning.textContent =
          `Margins and gutters consume ${occupied}px, which is not less than ` +
          `the ${state.width}px container. Increase the container or reduce ` +
          "the grid settings.";
        return;
      }

      const formatted = isWhole
        ? String(Math.round(columnWidth))
        : columnWidth.toFixed(3);
      result.value = formatted;
      result.textContent = formatted;

      if (broken) {
        status.textContent = "Broken twin: one gutter too many.";
      } else if (isWhole) {
        status.textContent = "Whole-pixel fit.";
      } else {
        status.textContent = "Fractional column.";
      }

      if (!isWhole) {
        const correctOccupied =
          2 * state.margin + (state.cols - 1) * state.gutter;
        const nearest = nearestCleanWidth(
          state.width,
          state.cols,
          broken ? occupied : correctOccupied,
        );
        warning.hidden = false;
        warning.textContent =
          `Fractional result: ${columnWidth.toFixed(3)}px. The container ` +
          "width does not divide cleanly given these values. " +
          `Nearest clean container width: ${nearest}px.`;
      } else if (broken) {
        warning.hidden = false;
        warning.textContent =
          `This twin subtracts ${state.cols} gutters instead of ` +
          `${state.cols - 1}. The displayed result is deliberately wrong.`;
      } else {
        warning.hidden = true;
        warning.textContent = "";
      }
    }

    function setFrameWidth(width) {
      const safeWidth = Math.min(
        Math.max(Math.round(width), WIDTH_MIN),
        WIDTH_MAX,
      );
      state.width = safeWidth;
      frame.style.width = `${safeWidth}px`;
      render();
    }

    choiceButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const name = button.dataset.instGridMathChoice;
        const value = Number.parseInt(button.dataset.instGridMathValue, 10);
        if (!OPTIONS[name]?.includes(value)) return;
        state[name] = value;
        render();
      });
    });

    presetButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const preset = PRESETS[button.dataset.instGridMathPreset];
        if (!preset) return;
        Object.assign(state, preset);
        setFrameWidth(preset.width);
        render();
      });
    });

    widthInput.addEventListener("input", () => {
      const value = Number.parseInt(widthInput.value, 10);
      if (!Number.isFinite(value)) return;
      setFrameWidth(value);
    });

    if (brokenToggle) {
      brokenToggle.addEventListener("click", () => {
        window.requestAnimationFrame(render);
      });
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      state.width = Math.min(
        Math.max(Math.round(entry.contentRect.width), WIDTH_MIN),
        WIDTH_MAX,
      );
      render();
    });
    resizeObserver.observe(frame);

    frame.addEventListener("inst:widthchange", (event) => {
      const width = Number.parseInt(event.detail?.width, 10);
      if (!Number.isFinite(width)) return;
      state.width = Math.min(Math.max(width, WIDTH_MIN), WIDTH_MAX);
      render();
    });

    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-inst-root]").forEach(initGridMath);
  });
})();
