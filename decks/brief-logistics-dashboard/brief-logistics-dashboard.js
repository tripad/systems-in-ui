/* Deck-local interaction for the required-module inventory. */
(function () {
  "use strict";

  function initModuleInventory(root) {
    const cards = Array.from(root.querySelectorAll(".module-inventory__card"));
    const progress = root.querySelector("[data-module-progress]");
    if (cards.length !== 9 || !progress) return;

    function updateProgress() {
      const placedCount = cards.filter(
        (card) => card.getAttribute("aria-pressed") === "true",
      ).length;
      progress.textContent = `${placedCount} / ${cards.length} placed`;
    }

    function toggleCard(card) {
      const isPlaced = card.getAttribute("aria-pressed") === "true";
      card.setAttribute("aria-pressed", String(!isPlaced));

      const action = card.querySelector("small");
      if (action) action.textContent = isPlaced ? "Mark as placed" : "Placed";

      updateProgress();
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        toggleCard(card);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggleCard(card);
      });
    });

    updateProgress();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-module-inventory]").forEach(initModuleInventory);
  });
})();
