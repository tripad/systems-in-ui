/* Deck-local interaction for slide 4: Layout grid field lab. */
(function () {
  "use strict";

  const fieldStates = {
    count: [12, 8, 6],
    gutter: [24, 16, 32],
    margin: [24, 32, 16],
    offset: [0, 24, 48],
    type: ["stretch", "center", "left"],
  };

  const fieldDescriptions = {
    count: "Count changes how many columns divide the same content region.",
    gutter: "Gutter changes only the space between adjacent columns.",
    margin: "Margin moves both outer edges inward or outward.",
    offset: "Offset shifts the grid start without changing its column math.",
    type: "Type decides whether columns flex or the outer space flexes.",
  };

  function formatValue(field, value) {
    if (field === "type") {
      return value.charAt(0).toUpperCase() + value.slice(1);
    }

    return field === "count" ? String(value) : `${value}px`;
  }

  function initFieldLab(root) {
    const buttons = Array.from(root.querySelectorAll("[data-mech-field]"));
    const columns = Array.from(root.querySelectorAll("[data-mech-column]"));
    const status = root.querySelector("[data-mech-field-status]");

    if (!buttons.length || columns.length !== 12 || !status) return;

    const indices = {
      count: 0,
      gutter: 0,
      margin: 0,
      offset: 0,
      type: 0,
    };

    function applyField(field) {
      const values = fieldStates[field];
      if (!values) return;

      indices[field] = (indices[field] + 1) % values.length;
      const value = values[indices[field]];
      const output = root.querySelector(`[data-mech-value="${field}"]`);

      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.mechField === field),
        );
      });

      root.dataset.activeField = field;
      if (output) output.value = formatValue(field, value);
      status.textContent = fieldDescriptions[field];

      if (field === "count") {
        root.style.setProperty("--mech-preview-columns", String(value));
        columns.forEach((column, index) => {
          column.hidden = index >= value;
        });
      } else if (field === "type") {
        root.dataset.mechType = value;
      } else {
        root.style.setProperty(`--mech-preview-${field}`, String(value));
      }
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const field = button.dataset.mechField;
        if (field) applyField(field);
      });
    });

    root.dataset.activeField = "count";
    root.dataset.mechType = "stretch";
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-mech-field-lab]").forEach(initFieldLab);
  });
})();
