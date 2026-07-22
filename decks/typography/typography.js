/* Deck-local interactions for Typography. */
(function () {
  "use strict";

  function setPressed(buttons, activeButton) {
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button === activeButton));
    });
  }

  function initTypeMess(root) {
    const buttons = Array.from(root.querySelectorAll("[data-type-mess-mode]"));
    const readout = root.querySelector("[data-type-mess-readout]");
    if (buttons.length !== 2 || !readout) return;

    function activate(button) {
      const mode = button.dataset.typeMessMode;
      if (mode !== "adhoc" && mode !== "scaled") return;

      root.dataset.mode = mode;
      setPressed(buttons, button);
      readout.textContent =
        mode === "scaled"
          ? "5 steps · 13 · 16 · 20 · 25 · 31px — every change has a job."
          : "8 sizes · 14 · 15 · 16 · 18 · 19 · 21 · 26px… compete for attention.";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button));
    });

    activate(buttons[0]);
  }

  function initTypeScale(root) {
    const container = root.closest(".typo-scale-story") || root;
    const plot = root.querySelector("[data-type-scale-plot]");
    const readout = root.querySelector("[data-type-scale-readout]");
    const equation = container.querySelector("[data-type-scale-equation]");
    const baseButtons = Array.from(
      container.querySelectorAll("[data-type-scale-base]"),
    );
    const ratioButtons = Array.from(
      container.querySelectorAll("[data-type-scale-ratio]"),
    );

    if (
      !plot ||
      !readout ||
      !equation ||
      baseButtons.length !== 3 ||
      ratioButtons.length !== 4
    ) {
      return;
    }

    const stepNames = ["Body", "H4", "H3", "H2", "H1", "Display"];
    let base = 16;
    let ratio = 1.25;

    function formatValue(value) {
      const rounded = Math.round(value * 10) / 10;
      return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    }

    function render() {
      const values = stepNames.map((_, index) => base * ratio ** index);
      const samples = document.createElement("div");
      samples.className = "type-scale__samples";
      const labels = document.createElement("div");
      labels.className = "type-scale__labels";

      values.forEach((value, index) => {
        const step = document.createElement("div");
        step.className = "type-scale__step";
        step.dataset.factor = index === 0 ? "base" : `× ${ratio}`;

        const sample = document.createElement("span");
        sample.className = "type-scale__sample";
        sample.style.fontSize = `${value}px`;
        sample.setAttribute("aria-hidden", "true");
        sample.textContent = "A";

        const label = document.createElement("span");
        label.className = "type-scale__label";

        const name = document.createElement("strong");
        name.textContent = stepNames[index];

        const size = document.createElement("code");
        size.textContent = `${formatValue(value)}px`;

        label.append(name, size);
        step.append(sample);
        samples.append(step);
        labels.append(label);
      });

      plot.replaceChildren(samples, labels);
      const valueText = values.map((value) => formatValue(value)).join(" → ");
      plot.setAttribute(
        "aria-label",
        `Six-step type scale from ${formatValue(base)} pixels using ratio ${ratio}: ${valueText} pixels.`,
      );
      equation.value = `${formatValue(base)}px × ${ratio} = ${formatValue(values[1])}px`;
      readout.textContent = `Base ${formatValue(base)}px · ratio ${ratio} · ${valueText}px`;
    }

    baseButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const nextBase = Number(button.dataset.typeScaleBase);
        if (!Number.isFinite(nextBase)) return;
        base = nextBase;
        setPressed(baseButtons, button);
        render();
      });
    });

    ratioButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const nextRatio = Number(button.dataset.typeScaleRatio);
        if (!Number.isFinite(nextRatio)) return;
        ratio = nextRatio;
        setPressed(ratioButtons, button);
        render();
      });
    });

    render();
  }

  function initTypeWeight(root) {
    const buttons = Array.from(root.querySelectorAll("[data-type-weight-mode]"));
    const heading = root.querySelector("[data-type-weight-heading]");
    const body = root.querySelector("[data-type-weight-body]");
    const height = root.querySelector("[data-type-weight-height]");
    const readout = root.querySelector("[data-type-weight-readout]");

    if (
      buttons.length !== 2 ||
      !heading ||
      !body ||
      !height ||
      !readout
    ) {
      return;
    }

    function activate(button) {
      const mode = button.dataset.typeWeightMode;
      if (mode !== "size" && mode !== "weight") return;

      const separatesByWeight = mode === "weight";
      root.dataset.mode = mode;
      setPressed(buttons, button);
      heading.textContent = separatesByWeight ? "16px · 600" : "30px · 400";
      body.textContent = "16px · 400";
      height.textContent = separatesByWeight ? "More compact" : "More vertical space";
      readout.textContent = separatesByWeight
        ? "Weight creates hierarchy while both lines stay on the same 16px step."
        : "Size creates hierarchy by making the heading physically larger.";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button));
    });

    activate(buttons[0]);
  }

  function initLineHeight(root) {
    const slider = root.querySelector("[data-line-height-slider]");
    const sample = root.querySelector(".line-height__sample");
    const readout = root.querySelector("[data-line-height-readout]");
    const status = root.querySelector("[data-line-height-status]");
    const interval = root.querySelector("[data-line-height-interval]");
    if (!slider || !sample || !readout || !status || !interval) return;

    const baseSize = 16;

    function update() {
      const ratio = Number(slider.value);
      const pixels = ratio * baseSize;
      const isWhole = Number.isInteger(pixels);
      const pixelLabel = isWhole ? String(pixels) : pixels.toFixed(1);
      const gridMultiple = pixels / 8;
      const isOnGrid = Math.abs(gridMultiple - Math.round(gridMultiple)) < 0.001;

      sample.style.setProperty("--line-height-px", `${pixels}px`);
      readout.value = `${ratio.toFixed(1)} × ${baseSize} = ${pixelLabel}px`;
      interval.textContent = `${pixelLabel}px`;
      status.classList.toggle("is-on-grid", isOnGrid);
      status.textContent = isOnGrid
        ? `On the 8px grid · ${Math.round(gridMultiple)} × 8`
        : `Between grid lines · ${pixelLabel}px`;
    }

    slider.addEventListener("input", update);
    update();
  }

  function initMeasure(root) {
    const slider = root.querySelector("[data-measure-slider]");
    const column = root.querySelector("[data-measure-column]");
    const paragraph = column?.querySelector("p");
    const readout = root.querySelector("[data-measure-readout]");
    if (!slider || !column || !paragraph || !readout) return;

    function measureCharactersPerLine() {
      const styles = window.getComputedStyle(paragraph);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) return 66;

      context.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`;
      const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      const averageCharacter = context.measureText(alphabet).width / alphabet.length;
      const columnStyles = window.getComputedStyle(column);
      const inlinePadding =
        Number.parseFloat(columnStyles.paddingLeft || "0") +
        Number.parseFloat(columnStyles.paddingRight || "0");
      return Math.round((column.clientWidth - inlinePadding) / averageCharacter);
    }

    function update() {
      root.style.setProperty("--measure-width", `${slider.value}px`);
      window.requestAnimationFrame(() => {
        const characters = measureCharactersPerLine();
        const zone = characters < 45 ? "short" : characters > 75 ? "long" : "readable";
        const quality = zone === "readable"
          ? characters >= 62 && characters <= 70
            ? "ideal"
            : "readable"
          : zone === "short"
            ? "too short"
            : "too long";

        root.dataset.zone = zone;
        readout.value = `${characters} characters per line · ${quality}`;
      });
    }

    slider.addEventListener("input", update);
    window.addEventListener("resize", update);
    update();
  }

  function initBaselineRhythm(root) {
    const container = root.closest(".typo-rhythm-story") || root;
    const buttons = Array.from(container.querySelectorAll("[data-rhythm-mode]"));
    const caption = root.querySelector("[data-rhythm-caption]");
    if (buttons.length !== 2 || !caption) return;

    function activate(button) {
      const mode = button.dataset.rhythmMode;
      if (mode !== "on" && mode !== "off") return;

      root.dataset.mode = mode;
      setPressed(buttons, button);
      caption.textContent = mode === "on"
        ? "On the grid, text and boxes share the same lines. That's rhythm."
        : "Off the grid, arbitrary intervals make every element float.";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button));
    });

    activate(buttons[0]);
  }

  function initTypeOptical(root) {
    const presetButtons = Array.from(root.querySelectorAll("[data-optical-preset]"));
    const displaySlider = root.querySelector("[data-display-tracking]");
    const captionSlider = root.querySelector("[data-caption-tracking]");
    const displayWord = root.querySelector("[data-display-word]");
    const captionWord = root.querySelector("[data-caption-word]");
    const displayOutput = root.querySelector("[data-display-tracking-output]");
    const captionOutput = root.querySelector("[data-caption-tracking-output]");

    if (
      presetButtons.length !== 2 ||
      !displaySlider ||
      !captionSlider ||
      !displayWord ||
      !captionWord ||
      !displayOutput ||
      !captionOutput
    ) {
      return;
    }

    function formatTracking(value) {
      if (Math.abs(value) < 0.001) return "0em";
      return `${value > 0 ? "+" : ""}${value.toFixed(2)}em`;
    }

    function render(preset) {
      const displayTracking = Number(displaySlider.value);
      const captionTracking = Number(captionSlider.value);

      root.dataset.preset = preset;
      displayWord.style.letterSpacing = `${displayTracking}em`;
      captionWord.style.letterSpacing = `${captionTracking}em`;
      captionWord.style.fontWeight = captionTracking >= 0.04 ? "500" : "400";
      displayOutput.value = formatTracking(displayTracking);
      captionOutput.value = formatTracking(captionTracking);
    }

    function setCustom() {
      presetButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
      render("custom");
    }

    presetButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const preset = button.dataset.opticalPreset;
        const isTuned = preset === "tuned";
        displaySlider.value = isTuned ? "-0.04" : "0";
        captionSlider.value = isTuned ? "0.08" : "0";
        setPressed(presetButtons, button);
        render(isTuned ? "tuned" : "default");
      });
    });

    displaySlider.addEventListener("input", setCustom);
    captionSlider.addEventListener("input", setCustom);
    render("default");
  }

  function initTypeApplied(root) {
    const scaleToggle = root.querySelector("[data-type-applied-scale]");
    const numberButtons = Array.from(
      root.querySelectorAll("[data-type-applied-numbers]"),
    );
    const readout = root.querySelector("[data-type-applied-readout]");
    if (!scaleToggle || numberButtons.length !== 2 || !readout) return;

    scaleToggle.addEventListener("click", () => {
      const isShown = scaleToggle.getAttribute("aria-pressed") === "true";
      scaleToggle.setAttribute("aria-pressed", String(!isShown));
      scaleToggle.textContent = isShown ? "Show type scale" : "Hide type scale";
      root.dataset.showScale = String(!isShown);
    });

    function activateNumbers(button) {
      const mode = button.dataset.typeAppliedNumbers;
      if (mode !== "tabular" && mode !== "proportional") return;

      root.dataset.numberMode = mode;
      setPressed(numberButtons, button);
      readout.textContent = mode === "tabular"
        ? "Tabular figures: every digit locks to the same guide, so columns align."
        : "Proportional figures: the guides expose uneven digit widths and visual drift.";
    }

    numberButtons.forEach((button) => {
      button.addEventListener("click", () => activateNumbers(button));
    });

    activateNumbers(numberButtons[1]);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-type-mess]").forEach(initTypeMess);
    document.querySelectorAll("[data-type-scale]").forEach(initTypeScale);
    document.querySelectorAll("[data-type-weight]").forEach(initTypeWeight);
    document.querySelectorAll("[data-line-height]").forEach(initLineHeight);
    document.querySelectorAll("[data-measure]").forEach(initMeasure);
    document.querySelectorAll("[data-baseline-rhythm]").forEach(initBaselineRhythm);
    document.querySelectorAll("[data-type-optical]").forEach(initTypeOptical);
    document.querySelectorAll("[data-type-applied]").forEach(initTypeApplied);
  });
})();
