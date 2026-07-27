/* Deck-local interactions for the BlueTrade badge brief. */
(function () {
  "use strict";

  function initBadgeColourAudit(root) {
    const specimens = Array.from(
      root.querySelectorAll(".badge-colour-audit__specimen"),
    );
    const nameReadout = root.querySelector("[data-badge-audit-name]");
    const valueReadout = root.querySelector("[data-badge-audit-values]");
    const countReadout = root.querySelector("[data-badge-audit-count]");

    if (!specimens.length || !nameReadout || !valueReadout || !countReadout) {
      return;
    }

    const inspected = new Set();

    function inspect(specimen) {
      const name = specimen.dataset.badgeName;
      const fill = specimen.dataset.badgeFill;
      const text = specimen.dataset.badgeText;
      if (!name || !fill || !text) return;

      inspected.add(specimen);
      specimen.classList.add("is-inspected");
      nameReadout.textContent = name;
      valueReadout.textContent = `fill: ${fill} · text: ${text}`;

      const noun = inspected.size === 1 ? "badge" : "badges";
      countReadout.textContent = `${inspected.size} ${noun} inspected · 0 sharing a source`;
    }

    specimens.forEach((specimen) => {
      specimen.addEventListener("focus", () => inspect(specimen));
      specimen.addEventListener("click", () => inspect(specimen));
    });

    root.dataset.mounted = "true";
  }

  function initVariantMultiplier(root) {
    const axisButtons = Array.from(
      root.querySelectorAll("[data-variant-axis]"),
    );
    const countReadout = root.querySelector("[data-variant-count]");
    const costReadout = root.querySelector("[data-variant-cost]");
    const grid = root.querySelector("[data-variant-grid]");

    if (
      axisButtons.length !== 2 ||
      !countReadout ||
      !costReadout ||
      !grid
    ) {
      return;
    }

    const meanings = ["positive", "negative", "neutral", "no data"];

    function isAxisOn(name) {
      const button = axisButtons.find(
        (item) => item.dataset.variantAxis === name,
      );
      return button?.getAttribute("aria-pressed") === "true";
    }

    function render() {
      const sizes = isAxisOn("size") ? ["default", "small"] : ["default"];
      const emphases = isAxisOn("emphasis")
        ? ["subtle", "solid"]
        : ["subtle"];
      const combinations = [];

      meanings.forEach((meaning) => {
        sizes.forEach((size) => {
          emphases.forEach((emphasis) => {
            combinations.push({ meaning, size, emphasis });
          });
        });
      });

      const variantCount = combinations.length;
      const colourCount = variantCount * 2;
      countReadout.textContent = `${variantCount} variants`;
      costReadout.textContent = `${variantCount} variants · ${colourCount} colour values · every one typed by hand`;

      grid.replaceChildren(
        ...combinations.map(({ meaning, size, emphasis }) => {
          const cell = document.createElement("span");
          const details = [
            meaning,
            size === "small" ? "small" : "",
            emphasis === "solid" ? "solid" : "",
          ].filter(Boolean);

          cell.className = "variant-multiplier__cell";
          cell.classList.toggle("is-small", size === "small");
          cell.classList.toggle("is-solid", emphasis === "solid");
          cell.textContent = details.join(" · ");
          cell.title = details.join(" · ");
          return cell;
        }),
      );

      grid.setAttribute(
        "aria-label",
        `${variantCount} resulting badge variants`,
      );
    }

    axisButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const isOn = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", String(!isOn));
        button.classList.toggle("is-on", !isOn);
        render();
      });
    });

    render();
    root.dataset.mounted = "true";
  }

  document.addEventListener("DOMContentLoaded", () => {
    document
      .querySelectorAll("[data-badge-colour-audit]")
      .forEach(initBadgeColourAudit);
    document
      .querySelectorAll("[data-variant-multiplier]")
      .forEach(initVariantMultiplier);
  });
})();
