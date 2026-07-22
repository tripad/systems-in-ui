/* Deck-local interaction for slide 4: Anatomy of an atom. */
(function () {
  "use strict";

  function initAtomAnatomy(root) {
    const toggle = root.querySelector("[data-atom-toggle]");
    const tags = root.querySelector("[data-atom-tags]");
    const tagButtons = Array.from(root.querySelectorAll("[data-foundation-tag]"));
    const readout = root.querySelector("[data-atom-readout]");
    const swatches = root.querySelector("[data-atom-swatches]");
    const paddingInput = root.querySelector("[data-atom-padding]");
    const paddingOutput = root.querySelector("[data-atom-padding-output]");
    const radiusInput = root.querySelector("[data-atom-radius]");
    const radiusOutput = root.querySelector("[data-atom-radius-output]");
    const caption = root.querySelector("[data-atom-caption]");

    if (
      !toggle ||
      !tags ||
      !readout ||
      !swatches ||
      !paddingInput ||
      !paddingOutput ||
      !radiusInput ||
      !radiusOutput ||
      !caption
    ) {
      return;
    }

    function clearFoundation() {
      delete root.dataset.activeFoundation;
      swatches.hidden = true;
      readout.textContent =
        toggle.getAttribute("aria-pressed") === "true"
          ? "Focus a foundation to inspect it."
          : "Four foundations are hiding inside this atom.";
    }

    function showFoundation(tag) {
      const foundation = tag.dataset.foundationTag;
      if (!foundation) return;

      root.dataset.activeFoundation = foundation;
      readout.textContent = tag.dataset.readout || foundation;
      swatches.hidden = foundation !== "color";
    }

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-pressed") === "true";
      toggle.setAttribute("aria-pressed", String(!isOpen));
      toggle.textContent = isOpen ? "Open it up" : "Close";
      tags.hidden = isOpen;
      clearFoundation();
    });

    tagButtons.forEach((tag) => {
      tag.addEventListener("pointerenter", () => showFoundation(tag));
      tag.addEventListener("pointerleave", clearFoundation);
      tag.addEventListener("focus", () => showFoundation(tag));
      tag.addEventListener("blur", clearFoundation);
      tag.addEventListener("click", () => showFoundation(tag));
    });

    function updateFoundationValues() {
      const padding = paddingInput.value;
      const radius = radiusInput.value;

      root.style.setProperty("--atom-padding", `${padding}px`);
      root.style.setProperty("--atom-radius", `${radius}px`);
      paddingOutput.value = `${padding}px`;
      radiusOutput.value = `${radius}px`;
      caption.textContent = `Still a button. Still an atom. You just changed a foundation. Padding ${padding}px · Radius ${radius}px.`;
      caption.hidden = false;
    }

    paddingInput.addEventListener("input", updateFoundationValues);
    radiusInput.addEventListener("input", updateFoundationValues);
  }

  function initAnatomyMap(root) {
    const scanButton = root.querySelector("[data-anatomy-scan]");
    const placeButton = root.querySelector("[data-anatomy-place]");
    const result = root.querySelector("[data-anatomy-result]");
    const caption = root.querySelector("[data-anatomy-caption]");
    const missingTiles = Array.from(root.querySelectorAll("[data-anatomy-missing]"));

    if (
      !scanButton ||
      !placeButton ||
      !result ||
      !caption ||
      missingTiles.length !== 2
    ) {
      return;
    }

    let scanTimer = null;
    const scanDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 20
      : 1050;

    scanButton.addEventListener("click", () => {
      if (scanTimer) window.clearTimeout(scanTimer);

      root.classList.remove("is-scanning");
      void root.offsetWidth;
      root.classList.add("is-scanning");
      scanButton.disabled = true;
      result.hidden = true;

      scanTimer = window.setTimeout(() => {
        root.classList.remove("is-scanning");
        scanButton.disabled = false;
        scanButton.textContent = "Search again";
        result.hidden = false;
        placeButton.hidden = false;
        scanTimer = null;
      }, scanDelay);
    });

    placeButton.addEventListener("click", () => {
      const isPlaced = placeButton.getAttribute("aria-pressed") === "true";
      placeButton.setAttribute("aria-pressed", String(!isPlaced));
      missingTiles.forEach((tile) => {
        tile.hidden = isPlaced;
      });
      caption.hidden = isPlaced;
    });
  }

  function initPerceptionCheck(root) {
    const centerButton = root.querySelector("[data-perception-center]");
    const opticalButton = root.querySelector("[data-perception-optical]");
    const status = root.querySelector("[data-perception-status]");
    const caption = root.querySelector("[data-perception-caption]");

    if (!centerButton || !opticalButton || !status || !caption) return;

    centerButton.addEventListener("click", () => {
      const isShown = centerButton.getAttribute("aria-pressed") === "true";
      centerButton.setAttribute("aria-pressed", String(!isShown));
      centerButton.textContent = isShown ? "Show the true center" : "Hide the true center";
      root.classList.toggle("is-center-shown", !isShown);
    });

    opticalButton.addEventListener("click", () => {
      const isOptical = opticalButton.getAttribute("aria-pressed") === "true";
      opticalButton.setAttribute("aria-pressed", String(!isOptical));
      root.classList.toggle("is-optical", !isOptical);
      status.textContent = isOptical ? "Mathematically centered." : "Optically centered.";
      caption.hidden = isOptical;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-atom-anatomy]").forEach(initAtomAnatomy);
    document.querySelectorAll("[data-anatomy-map]").forEach(initAnatomyMap);
    document.querySelectorAll("[data-perception-check]").forEach(initPerceptionCheck);
  });
})();
