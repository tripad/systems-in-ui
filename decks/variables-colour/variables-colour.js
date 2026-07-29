/* Deck-local interaction for slide 8: primitive-to-semantic alias map. */
(function () {
  "use strict";

  function initColourMap(root) {
    const modeButton = root.querySelector("[data-vcl-mode]");
    const status = root.querySelector("[data-vcl-status]");
    const stage = root.querySelector(".vcl-map__stage");
    const svg = root.querySelector("[data-vcl-lines]");
    const semanticButtons = Array.from(
      root.querySelectorAll("[data-vcl-semantic]"),
    );
    const primitiveNodes = Array.from(
      root.querySelectorAll("[data-vcl-primitive]"),
    );
    const lines = Array.from(root.querySelectorAll("[data-vcl-line]"));

    if (
      !modeButton ||
      !status ||
      !stage ||
      !svg ||
      semanticButtons.length !== 4 ||
      primitiveNodes.length !== 6 ||
      lines.length !== 4
    ) {
      return;
    }

    let activeSemantic = semanticButtons[0].dataset.vclSemantic;

    function currentMode() {
      return root.dataset.mode === "dark" ? "dark" : "light";
    }

    function primitiveFor(button) {
      return currentMode() === "dark"
        ? button.dataset.dark
        : button.dataset.light;
    }

    function drawLines() {
      const stageRect = stage.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);

      semanticButtons.forEach((button) => {
        const key = button.dataset.vclSemantic;
        const primitiveKey = primitiveFor(button);
        const target = root.querySelector(
          `[data-vcl-primitive="${primitiveKey}"]`,
        );
        const line = root.querySelector(`[data-vcl-line="${key}"]`);

        if (!key || !target || !line) return;

        const from = button.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        line.setAttribute("x1", String(from.right - stageRect.left));
        line.setAttribute(
          "y1",
          String(from.top + from.height / 2 - stageRect.top),
        );
        line.setAttribute("x2", String(to.left - stageRect.left));
        line.setAttribute(
          "y2",
          String(to.top + to.height / 2 - stageRect.top),
        );
      });
    }

    function highlight(semanticKey) {
      activeSemantic = semanticKey || activeSemantic;
      const activeButton = semanticButtons.find(
        (button) => button.dataset.vclSemantic === activeSemantic,
      );
      const primitiveKey = activeButton ? primitiveFor(activeButton) : "";

      semanticButtons.forEach((button) => {
        button.classList.toggle(
          "is-active",
          button.dataset.vclSemantic === activeSemantic,
        );
      });
      primitiveNodes.forEach((node) => {
        node.classList.toggle(
          "is-active",
          node.dataset.vclPrimitive === primitiveKey,
        );
      });
      lines.forEach((line) => {
        line.classList.toggle(
          "is-active",
          line.dataset.vclLine === activeSemantic,
        );
      });
    }

    function setMode(mode) {
      const isDark = mode === "dark";
      root.dataset.mode = isDark ? "dark" : "light";
      modeButton.setAttribute("aria-pressed", String(isDark));
      modeButton.textContent = isDark ? "Dark mappings" : "Light mappings";
      status.textContent = `${
        isDark ? "Dark" : "Light"
      } mappings. Semantic names stay fixed; every arrow now points to the ${
        isDark ? "dark" : "light"
      } primitive.`;

      window.requestAnimationFrame(() => {
        drawLines();
        highlight(activeSemantic);
      });
    }

    semanticButtons.forEach((button) => {
      const activate = () => highlight(button.dataset.vclSemantic);
      button.addEventListener("pointerenter", activate);
      button.addEventListener("focus", activate);
      button.addEventListener("click", activate);
    });

    modeButton.addEventListener("click", () => {
      setMode(currentMode() === "dark" ? "light" : "dark");
    });

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(drawLines);
      observer.observe(stage);
    } else {
      window.addEventListener("resize", drawLines);
    }

    root.dataset.mounted = "true";
    setMode("light");
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-vcl-map]").forEach(initColourMap);
  });
})();
