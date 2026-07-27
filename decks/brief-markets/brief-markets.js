/* Deck-local interactions for the Markets inventory and deviation log. */
(function () {
  "use strict";

  function initMarketsChecklist(root) {
    const items = Array.from(root.querySelectorAll("button[aria-pressed]"));
    const progress = root.querySelector("[data-markets-progress]");
    if (items.length !== 12 || !progress) return;

    function updateProgress() {
      const completeCount = items.filter(
        (item) => item.getAttribute("aria-pressed") === "true",
      ).length;
      progress.textContent = `${completeCount} / ${items.length}`;
    }

    items.forEach((item) => {
      item.addEventListener("click", () => {
        const isComplete = item.getAttribute("aria-pressed") === "true";
        item.setAttribute("aria-pressed", String(!isComplete));
        const action = item.querySelector("small");
        if (action) {
          action.textContent = isComplete ? "Mark complete" : "Complete";
        }
        updateProgress();
      });
    });

    updateProgress();
  }

  function initDeviationLog(root) {
    const table = root.querySelector("[data-deviation-table]");
    const addButton = root.querySelector("[data-deviation-add]");
    const status = root.querySelector("[data-deviation-status]");
    if (!table || !addButton || !status) return;

    const columns = [
      "Element",
      "What existed",
      "Action",
      "Why",
      "Values invented",
    ];
    const maximumRows = 4;

    function rowCount() {
      return table.querySelectorAll("[data-deviation-row]").length;
    }

    function updateStatus(message) {
      const count = rowCount();
      const remaining = maximumRows - count;
      addButton.disabled = remaining === 0;
      status.textContent =
        message ||
        (remaining > 0
          ? `${count} rows here. ${remaining} working ${
              remaining === 1 ? "row" : "rows"
            } available.`
          : "This slide is full. Continue in the real log where you work.");
    }

    function createRow() {
      const rowNumber = rowCount() + 1;
      const row = document.createElement("div");
      row.className = "deviation-log__row";
      row.setAttribute("role", "row");
      row.setAttribute("data-deviation-row", "");

      columns.forEach((column) => {
        const label = document.createElement("label");
        label.setAttribute("role", "cell");

        const visibleLabel = document.createElement("span");
        visibleLabel.textContent = column;

        const input = document.createElement("input");
        input.type = "text";
        input.setAttribute("aria-label", `Row ${rowNumber}, ${column}`);

        label.append(visibleLabel, input);
        row.append(label);
      });

      table.append(row);
      row.querySelector("input")?.focus();
      updateStatus(`Row ${rowNumber} added.`);
    }

    addButton.addEventListener("click", () => {
      if (rowCount() >= maximumRows) return;
      createRow();
    });

    updateStatus();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document
      .querySelectorAll("[data-markets-checklist]")
      .forEach(initMarketsChecklist);
    document.querySelectorAll("[data-deviation-log]").forEach(initDeviationLog);
  });
})();
