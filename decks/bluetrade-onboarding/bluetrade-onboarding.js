/* Deck-local mount for the static sprint board on slide 6. */
(function () {
  "use strict";

  function initSprintBoard(board) {
    const cards = Array.from(board.querySelectorAll(".sprint-board__card"));
    if (cards.length !== 5) return;

    board.dataset.mounted = "true";
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-sprint-board]").forEach(initSprintBoard);
  });
})();
