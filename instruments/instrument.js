(function () {
  "use strict";

  const DEFAULT_MIN_WIDTH = 320;
  const DEFAULT_MAX_WIDTH = 2400;

  function clampWidth(value, root) {
    const minimum =
      Number.parseInt(root.dataset.instMinWidth, 10) || DEFAULT_MIN_WIDTH;
    const maximum =
      Number.parseInt(root.dataset.instMaxWidth, 10) || DEFAULT_MAX_WIDTH;
    return Math.min(Math.max(Math.round(value), minimum), maximum);
  }

  function setPressed(button, pressed) {
    if (button) button.setAttribute("aria-pressed", String(pressed));
  }

  function initInstrument(root) {
    const frame = root.querySelector("[data-inst-frame]");
    const readout = root.querySelector("[data-inst-width-readout]");
    const resizeHandle = root.querySelector("[data-inst-resize]");
    const snapButtons = Array.from(root.querySelectorAll("[data-inst-width]"));
    const toggleButtons = Array.from(root.querySelectorAll("[data-inst-toggle]"));
    const nudgeInput = root.querySelector("[data-inst-nudge-input]");
    const nudgeOutput = root.querySelector("[data-inst-nudge-output]");
    const specToggle = root.querySelector("[data-inst-spec-toggle]");
    const specPanel = root.querySelector("[data-inst-spec]");
    const params = new URLSearchParams(window.location.search);

    if (!frame || !readout) return;

    let measuredWidth = 0;
    let dragState = null;

    function updateSnapState(width) {
      snapButtons.forEach((button) => {
        const target = Number.parseInt(button.dataset.instWidth, 10);
        setPressed(button, target === Math.round(width));
      });
    }

    function updateReadout(width) {
      measuredWidth = width;
      readout.value = `${Math.round(width)} px`;
      readout.textContent = `${Math.round(width)} px`;
      updateSnapState(width);
    }

    function setFrameWidth(width) {
      const nextWidth = clampWidth(width, root);
      frame.style.width = `${nextWidth}px`;
      frame.dispatchEvent(
        new CustomEvent("inst:widthchange", {
          detail: { width: nextWidth },
        }),
      );
    }

    function setToggle(name, active) {
      const button = toggleButtons.find(
        (item) => item.dataset.instToggle === name,
      );

      setPressed(button, active);

      if (name === "columns") {
        root.dataset.instOverlayColumns = String(active);
      }

      if (name === "grid") {
        root.dataset.instOverlayGrid = String(active);
      }

      if (name === "nudge") {
        root.dataset.instNudgeOn = String(active);
      }

      if (name === "broken") {
        root.dataset.instBroken = String(active);
      }
    }

    function toggleState(name) {
      const button = toggleButtons.find(
        (item) => item.dataset.instToggle === name,
      );
      const active = button?.getAttribute("aria-pressed") === "true";
      setToggle(name, !active);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) updateReadout(entry.contentRect.width);
    });
    resizeObserver.observe(frame);

    snapButtons.forEach((button) => {
      button.addEventListener("click", () => {
        setFrameWidth(Number.parseInt(button.dataset.instWidth, 10));
      });
    });

    toggleButtons.forEach((button) => {
      button.addEventListener("click", () => {
        toggleState(button.dataset.instToggle);
      });
    });

    if (nudgeInput && nudgeOutput) {
      const updateNudge = () => {
        const value = Math.min(
          Math.max(Number.parseInt(nudgeInput.value, 10) || 1, 1),
          7,
        );
        root.style.setProperty("--inst-nudge-offset", `${value}px`);
        nudgeOutput.value = `${value}px`;
        nudgeOutput.textContent = `${value}px`;
      };

      nudgeInput.addEventListener("input", updateNudge);
      updateNudge();
    }

    if (specToggle && specPanel) {
      specToggle.addEventListener("click", () => {
        const isOpen = specToggle.getAttribute("aria-expanded") === "true";
        specToggle.setAttribute("aria-expanded", String(!isOpen));
        specPanel.hidden = isOpen;
      });
    }

    if (resizeHandle) {
      resizeHandle.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        resizeHandle.setPointerCapture(event.pointerId);
        dragState = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startWidth: measuredWidth || frame.getBoundingClientRect().width,
        };
        frame.classList.add("inst-is-resizing");
      });

      resizeHandle.addEventListener("pointermove", (event) => {
        if (!dragState || dragState.pointerId !== event.pointerId) return;
        setFrameWidth(dragState.startWidth + event.clientX - dragState.startX);
      });

      const finishResize = (event) => {
        if (!dragState || dragState.pointerId !== event.pointerId) return;
        dragState = null;
        frame.classList.remove("inst-is-resizing");
      };

      resizeHandle.addEventListener("pointerup", finishResize);
      resizeHandle.addEventListener("pointercancel", finishResize);
      resizeHandle.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const step = event.shiftKey ? 8 : 1;
        setFrameWidth(
          (measuredWidth || frame.getBoundingClientRect().width) +
            (event.key === "ArrowRight" ? step : -step),
        );
      });
    }

    if (params.get("controls") === "hidden") {
      root.dataset.instControls = "hidden";
    }

    const requestedWidth = Number.parseInt(params.get("w"), 10);
    if (Number.isFinite(requestedWidth)) {
      setFrameWidth(requestedWidth);
    }

    const overlays = params
      .getAll("overlay")
      .flatMap((value) => value.split(","))
      .map((value) => value.trim().toLowerCase());

    if (overlays.includes("columns") || overlays.includes("all")) {
      setToggle("columns", true);
    }

    if (
      overlays.includes("8px") ||
      overlays.includes("grid") ||
      overlays.includes("all")
    ) {
      setToggle("grid", true);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-inst-root]").forEach(initInstrument);
  });
})();
