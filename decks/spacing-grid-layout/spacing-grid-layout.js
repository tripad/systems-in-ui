/* Deck-local interactions for Space, Grid & Layout. */
(function () {
  "use strict";

  function initSpacingMess(root) {
    const buttons = Array.from(root.querySelectorAll("[data-spacing-mess-mode]"));
    const readout = root.querySelector("[data-spacing-mess-readout]");
    if (buttons.length !== 2 || !readout) return;

    function activate(mode) {
      const isSystem = mode === "system";
      root.dataset.mode = isSystem ? "system" : "adhoc";
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.spacingMessMode === root.dataset.mode),
        );
      });
      readout.textContent = isSystem
        ? "One spacing grammar: every relationship resolves to 1×, 2×, or 3×8."
        : "Inspector: four relationships, four unrelated values.";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button.dataset.spacingMessMode));
    });

    activate("adhoc");
  }

  function initSpacingProximity(root) {
    const buttons = Array.from(
      root.querySelectorAll("[data-spacing-proximity-mode]"),
    );
    const inside = root.querySelector("[data-spacing-proximity-inside]");
    const between = root.querySelector("[data-spacing-proximity-between]");
    if (buttons.length !== 2 || !inside || !between) return;

    function activate(mode) {
      const isGrouped = mode === "grouped";
      root.dataset.mode = isGrouped ? "grouped" : "even";
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.spacingProximityMode === root.dataset.mode),
        );
      });
      inside.textContent = isGrouped ? "4px" : "12px";
      between.textContent = isGrouped ? "24px" : "12px";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () =>
        activate(button.dataset.spacingProximityMode),
      );
    });

    activate("even");
  }

  function initEightSnap(root) {
    const gridToggle = root.querySelector("[data-eight-grid-toggle]");
    const snapToggle = root.querySelector("[data-eight-snap-toggle]");
    const stage = root.querySelector("[data-eight-stage]");
    const caption = root.querySelector("[data-eight-caption]");
    const gapReadout = root.querySelector("[data-eight-gap-readout]");
    const iconReadout = root.querySelector("[data-eight-icon-readout]");
    const targetReadout = root.querySelector("[data-eight-target-readout]");
    const cardReadout = root.querySelector("[data-eight-card-readout]");

    if (
      !gridToggle ||
      !snapToggle ||
      !stage ||
      !caption ||
      !gapReadout ||
      !iconReadout ||
      !targetReadout ||
      !cardReadout
    ) {
      return;
    }

    function setGrid(isVisible) {
      gridToggle.setAttribute("aria-pressed", String(isVisible));
      stage.classList.toggle("is-grid-visible", isVisible);
    }

    function setSnap(isSnapped) {
      snapToggle.setAttribute("aria-pressed", String(isSnapped));
      root.dataset.snapped = String(isSnapped);
      caption.hidden = !isSnapped;

      gapReadout.textContent = isSnapped ? "Gap 16 = 2×8" : "Gap 13px";
      iconReadout.textContent = isSnapped ? "Icon 24 = 3×8" : "Icon 21px";
      targetReadout.textContent = isSnapped
        ? "Target 48 = 6×8"
        : "Target 43px";
      cardReadout.textContent = isSnapped ? "Card 80 = 10×8" : "Card 75px";
    }

    gridToggle.addEventListener("click", () => {
      setGrid(gridToggle.getAttribute("aria-pressed") !== "true");
    });

    snapToggle.addEventListener("click", () => {
      setSnap(snapToggle.getAttribute("aria-pressed") !== "true");
    });

    setGrid(true);
    setSnap(false);
  }

  function initHalfStep(root) {
    const buttons = Array.from(root.querySelectorAll("[data-half-step-mode]"));
    const inset = root.querySelector("[data-half-step-inset]");
    const gap = root.querySelector("[data-half-step-gap]");
    const insetOverlay = root.querySelector("[data-half-step-inset-overlay]");
    const gapOverlay = root.querySelector("[data-half-step-gap-overlay]");
    const status = root.querySelector("[data-half-step-status]");

    if (
      buttons.length !== 2 ||
      !inset ||
      !gap ||
      !insetOverlay ||
      !gapOverlay ||
      !status
    ) {
      return;
    }

    function activate(mode) {
      const allowsHalfStep = mode === "four";
      root.dataset.mode = allowsHalfStep ? "four" : "eight";
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.halfStepMode === root.dataset.mode),
        );
      });

      const value = allowsHalfStep ? "4px" : "8px";
      inset.textContent = value;
      gap.textContent = value;
      insetOverlay.textContent = value;
      gapOverlay.textContent = value;
      status.textContent = allowsHalfStep ? "Half-step · still on-grid" : "Base step · extra air";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button.dataset.halfStepMode));
    });

    activate("eight");
  }

  function initInsideBetween(root) {
    const buttons = Array.from(root.querySelectorAll("[data-inside-toggle]"));
    const readout = root.querySelector("[data-inside-readout]");
    if (buttons.length !== 3 || !readout) return;

    const labels = {
      padding: "Padding: the 24px interior holding the card together.",
      margin: "Margin: the 24px space pushed outside the card.",
      gap: "Gap: the 8px, 16px, and 24px relationships between siblings.",
    };

    function setPreview(type) {
      if (type) {
        root.dataset.preview = type;
        readout.textContent = labels[type];
      } else {
        delete root.dataset.preview;
        const selected = buttons
          .filter((button) => button.getAttribute("aria-pressed") === "true")
          .map((button) => button.dataset.insideToggle);
        readout.textContent = selected.length
          ? `${selected.map((typeName) => labels[typeName].split(":")[0]).join(" + ")} selected.`
          : "Hover, focus, or select a label to trace that space through the component.";
      }
    }

    buttons.forEach((button) => {
      const type = button.dataset.insideToggle;
      button.addEventListener("click", () => {
        const isActive = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(isActive));
        root.classList.toggle(`is-${type}-active`, isActive);
        readout.textContent = isActive ? labels[type] : `${labels[type].split(":")[0]} hidden.`;
      });
      button.addEventListener("pointerenter", () => setPreview(type));
      button.addEventListener("pointerleave", () => setPreview(""));
      button.addEventListener("focus", () => setPreview(type));
      button.addEventListener("blur", () => setPreview(""));
    });
  }

  function initOpticalSpacing(root) {
    const buttons = Array.from(root.querySelectorAll("[data-optical-mode]"));
    const gapOverlay = root.querySelector("[data-optical-gap-overlay]");
    const ruler = root.querySelector("[data-optical-ruler]");
    if (buttons.length !== 2 || !gapOverlay || !ruler) return;

    function activate(mode) {
      const isNudged = mode === "nudged";
      root.dataset.mode = isNudged ? "nudged" : "equal";
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.opticalMode === root.dataset.mode),
        );
      });
      gapOverlay.textContent = isNudged ? "6px" : "8px";
      ruler.textContent = isNudged
        ? "Optical correction · 6px"
        : "Exact scale value · 8px";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button.dataset.opticalMode));
    });

    activate("equal");
  }

  function initGridIntro(root) {
    const toggle = root.querySelector("[data-grid-intro-toggle]");
    const readout = root.querySelector("[data-grid-intro-readout]");
    if (!toggle || !readout) return;

    function setGrid(isVisible) {
      toggle.setAttribute("aria-pressed", String(isVisible));
      root.dataset.gridVisible = String(isVisible);
      readout.textContent = isVisible
        ? "Header 12 · Sidebar 3 · Main 6 · Panel 3. Every edge lands on a column."
        : "The structure is already there. Reveal the shared boundaries.";
    }

    toggle.addEventListener("click", () => {
      setGrid(toggle.getAttribute("aria-pressed") !== "true");
    });

    setGrid(false);
  }

  function initColumnGrid(root) {
    const layerButtons = Array.from(root.querySelectorAll("[data-column-layer]"));
    const countButtons = Array.from(root.querySelectorAll("[data-column-count]"));
    const splitButtons = Array.from(root.querySelectorAll("[data-column-split]"));
    const tracks = Array.from(root.querySelectorAll(".column-grid__tracks > span"));
    const blocks = Array.from(root.querySelectorAll(".column-grid__blocks > article"));
    const status = root.querySelector("[data-column-status]");

    if (
      layerButtons.length !== 3 ||
      countButtons.length !== 3 ||
      splitButtons.length !== 3 ||
      tracks.length !== 16 ||
      blocks.length !== 4 ||
      !status
    ) {
      return;
    }

    let columnCount = 12;
    let splitCount = 2;

    function setPreview(layer) {
      if (layer) root.dataset.preview = layer;
      else delete root.dataset.preview;
    }

    function setLayer(button) {
      const layer = button.dataset.columnLayer;
      const isActive = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(isActive));
      root.classList.toggle(`is-${layer}-active`, isActive);
    }

    function renderGrid() {
      root.style.setProperty("--column-grid-count", String(columnCount));
      tracks.forEach((track, index) => {
        track.hidden = index >= columnCount;
      });

      const baseSpan = Math.floor(columnCount / splitCount);
      const remainder = columnCount % splitCount;
      const spans = Array(splitCount).fill(baseSpan);
      for (let index = 0; index < remainder; index += 1) {
        spans[splitCount - 1 - index] += 1;
      }

      blocks.forEach((block, index) => {
        const isVisible = index < splitCount;
        block.hidden = !isVisible;
        if (!isVisible) return;
        block.style.gridColumn = `span ${spans[index]}`;
        const value = block.querySelector("strong");
        if (value) value.textContent = String(spans[index]);
      });

      const dividesCleanly = remainder === 0;
      root.classList.toggle("is-invalid", !dividesCleanly);
      const equation = `${columnCount} ÷ ${splitCount}`;
      const distribution = spans.join(" + ");
      status.innerHTML = dividesCleanly
        ? `<code>${equation}</code> → <strong>${distribution}</strong>. Every block lands on a whole column.`
        : `<code>${equation}</code> → <strong>${distribution}</strong>. Doesn't divide cleanly.`;
    }

    layerButtons.forEach((button) => {
      const layer = button.dataset.columnLayer;
      root.classList.add(`is-${layer}-active`);
      button.addEventListener("click", () => setLayer(button));
      button.addEventListener("pointerenter", () => setPreview(layer));
      button.addEventListener("pointerleave", () => setPreview(""));
      button.addEventListener("focus", () => setPreview(layer));
      button.addEventListener("blur", () => setPreview(""));
    });

    countButtons.forEach((button) => {
      button.addEventListener("click", () => {
        columnCount = Number(button.dataset.columnCount);
        countButtons.forEach((candidate) => {
          candidate.setAttribute(
            "aria-pressed",
            String(candidate === button),
          );
        });
        renderGrid();
      });
    });

    splitButtons.forEach((button) => {
      button.addEventListener("click", () => {
        splitCount = Number(button.dataset.columnSplit);
        splitButtons.forEach((candidate) => {
          candidate.setAttribute(
            "aria-pressed",
            String(candidate === button),
          );
        });
        renderGrid();
      });
    });

    renderGrid();
  }

  function initRatios(root) {
    const buttons = Array.from(root.querySelectorAll("[data-ratios-mode]"));
    const annotation = root.querySelector("[data-ratios-annotation]");
    if (buttons.length !== 2 || !annotation) return;

    function activate(mode) {
      const isReality = mode === "reality";
      root.dataset.mode = isReality ? "reality" : "myth";
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.ratiosMode === root.dataset.mode),
        );
      });
      annotation.textContent = isReality
        ? "12 columns · actual alignment"
        : "φ · 1.618 · hidden magic?";
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button.dataset.ratiosMode));
    });

    activate("myth");
  }

  function initNestedGrids(root) {
    const buttons = Array.from(root.querySelectorAll("[data-nested-layer]"));
    const value = root.querySelector("[data-nested-value]");
    const description = root.querySelector("[data-nested-description]");
    if (buttons.length !== 3 || !value || !description) return;

    const layers = {
      page: {
        value: "Page gutter 24px = 3×8",
        description: "Outer regions share twelve column boundaries.",
      },
      card: {
        value: "Card padding 16px = 2×8",
        description: "The stat tile uses a denser internal spacing grid.",
      },
      table: {
        value: "Table rhythm 8px / 4px = 1×8 / ½×8",
        description: "Rows and columns compress without leaving the shared scale.",
      },
    };

    function activate(layer) {
      root.dataset.layer = layer;
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.nestedLayer === layer),
        );
      });
      value.textContent = layers[layer].value;
      description.textContent = layers[layer].description;
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button.dataset.nestedLayer));
    });

    activate("page");
  }

  function initResponsiveGrid(root) {
    const slider = root.querySelector("[data-responsive-width]");
    const readout = root.querySelector("[data-responsive-readout]");
    const toggle = root.querySelector("[data-responsive-grid-toggle]");
    const frame = root.querySelector("[data-responsive-frame]");
    const columns = Array.from(root.querySelectorAll("[data-responsive-columns] > span"));
    if (!slider || !readout || !toggle || !frame || columns.length !== 12) return;

    function setGrid(isVisible) {
      toggle.setAttribute("aria-pressed", String(isVisible));
      root.classList.toggle("is-grid-visible", isVisible);
    }

    function updateWidth() {
      const width = Number(slider.value);
      let breakpoint = "narrow";
      let label = "Compact";
      let columnCount = 4;

      if (width >= 1200) {
        breakpoint = "wide";
        label = "Desktop";
        columnCount = 12;
      } else if (width >= 768) {
        breakpoint = "medium";
        label = "Tablet";
        columnCount = 8;
      }

      const frameWidth = 42 + ((width - 480) / 800) * 58;
      frame.style.width = `${frameWidth}%`;
      frame.dataset.breakpoint = breakpoint;
      root.style.setProperty("--responsive-column-count", String(columnCount));
      columns.forEach((column, index) => {
        column.hidden = index >= columnCount;
      });
      readout.innerHTML = `<code>${width}px</code> · ${label} · ${columnCount} columns`;
      frame.setAttribute(
        "aria-label",
        `${label} logistics dashboard at ${width} pixels with ${columnCount} columns`,
      );
    }

    slider.addEventListener("input", updateWidth);
    toggle.addEventListener("click", () => {
      setGrid(toggle.getAttribute("aria-pressed") !== "true");
    });

    setGrid(true);
    updateWidth();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-spacing-mess]").forEach(initSpacingMess);
    document
      .querySelectorAll("[data-spacing-proximity]")
      .forEach(initSpacingProximity);
    document.querySelectorAll("[data-eight-snap]").forEach(initEightSnap);
    document.querySelectorAll("[data-half-step]").forEach(initHalfStep);
    document.querySelectorAll("[data-inside-between]").forEach(initInsideBetween);
    document.querySelectorAll("[data-optical-spacing]").forEach(initOpticalSpacing);
    document.querySelectorAll("[data-grid-intro]").forEach(initGridIntro);
    document.querySelectorAll("[data-column-grid]").forEach(initColumnGrid);
    document.querySelectorAll("[data-ratios]").forEach(initRatios);
    document.querySelectorAll("[data-nested-grids]").forEach(initNestedGrids);
    document.querySelectorAll("[data-responsive-grid]").forEach(initResponsiveGrid);
  });
})();
