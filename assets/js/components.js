/* Data-driven study component markup contracts

   QUIZ
   <div data-quiz>
     <fieldset>
       <legend>Question</legend>
       <label class="quiz-option"><input type="radio" name="q1"> Choice</label>
       <label class="quiz-option"><input type="radio" name="q1" data-correct> Answer</label>
     </fieldset>
     <button type="button" class="study-button" data-quiz-check>Check answer</button>
     <div class="quiz-feedback" data-quiz-feedback hidden></div>
     <div data-quiz-answer hidden>Explanation revealed after checking.</div>
   </div>

   FLASHCARD
   <button type="button" data-flashcard>
     <span class="flashcard-inner">
       <span class="flashcard-face flashcard-face--front" data-flashcard-front>Front</span>
       <span class="flashcard-face flashcard-face--back" data-flashcard-back>Back</span>
     </span>
   </button>

   COLLAPSIBLE EXPLANATION
   <div data-collapse>
     <button type="button" data-collapse-toggle>Reveal answer</button>
     <div data-collapse-content hidden>Explanation</div>
   </div>

   TABBED EXAMPLES
   <div data-tabs>
     <div class="tab-list" role="tablist">
       <button type="button" data-tab="example-a">Example A</button>
       <button type="button" data-tab="example-b">Example B</button>
     </div>
     <div data-tab-panel="example-a">First panel</div>
     <div data-tab-panel="example-b" hidden>Second panel</div>
   </div>
*/

(function () {
  "use strict";

  function initQuiz(quiz, quizIndex) {
    const checkButton = quiz.querySelector("[data-quiz-check]");
    const feedback = quiz.querySelector("[data-quiz-feedback]");
    const answer = quiz.querySelector("[data-quiz-answer]");
    const inputs = Array.from(quiz.querySelectorAll('input[type="radio"]'));
    const correctInput = inputs.find((input) => input.hasAttribute("data-correct"));

    if (!checkButton || !feedback || !correctInput || !inputs.length) return;

    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");

    const groupName = inputs[0].name || `study-quiz-${quizIndex + 1}`;
    inputs.forEach((input) => {
      if (!input.name) input.name = groupName;
    });

    checkButton.addEventListener("click", () => {
      const selected = inputs.find((input) => input.checked);

      quiz.querySelectorAll(".quiz-option").forEach((option) => {
        option.classList.remove("is-correct", "is-incorrect");
      });

      if (!selected) {
        feedback.textContent = "Choose an option before checking.";
        feedback.hidden = false;
        if (answer) answer.hidden = true;
        return;
      }

      const isCorrect = selected === correctInput;
      feedback.textContent = isCorrect
        ? "Correct. The explanation is now revealed."
        : "Not quite. The correct answer and explanation are now revealed.";
      feedback.hidden = false;

      correctInput.closest(".quiz-option")?.classList.add("is-correct");
      if (!isCorrect) {
        selected.closest(".quiz-option")?.classList.add("is-incorrect");
      }

      if (answer) answer.hidden = false;
    });
  }

  function initFlashcard(card) {
    const front = card.querySelector("[data-flashcard-front]");
    const back = card.querySelector("[data-flashcard-back]");
    if (!front || !back) return;

    card.setAttribute("aria-pressed", "false");
    front.setAttribute("aria-hidden", "false");
    back.setAttribute("aria-hidden", "true");

    card.addEventListener("click", () => {
      const isFlipped = card.getAttribute("aria-pressed") === "true";
      card.setAttribute("aria-pressed", String(!isFlipped));
      front.setAttribute("aria-hidden", String(!isFlipped));
      back.setAttribute("aria-hidden", String(isFlipped));
    });
  }

  function initCollapse(collapse, collapseIndex) {
    const toggle = collapse.querySelector("[data-collapse-toggle]");
    const content = collapse.querySelector("[data-collapse-content]");
    if (!toggle || !content) return;

    if (!content.id) content.id = `collapse-content-${collapseIndex + 1}`;
    toggle.setAttribute("aria-controls", content.id);
    toggle.setAttribute("aria-expanded", "false");
    content.hidden = true;

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      content.hidden = isOpen;
    });
  }

  function initTabs(tabs, tabsIndex) {
    const tabButtons = Array.from(tabs.querySelectorAll("[data-tab]"));
    const panels = Array.from(tabs.querySelectorAll("[data-tab-panel]"));
    if (!tabButtons.length || !panels.length) return;

    const activate = (activeIndex, moveFocus = false) => {
      tabButtons.forEach((button, index) => {
        const isActive = index === activeIndex;
        button.setAttribute("aria-selected", String(isActive));
        button.tabIndex = isActive ? 0 : -1;
        if (moveFocus && isActive) button.focus();
      });

      panels.forEach((panel) => {
        const activeKey = tabButtons[activeIndex].dataset.tab;
        panel.hidden = panel.dataset.tabPanel !== activeKey;
      });
    };

    tabButtons.forEach((button, index) => {
      const key = button.dataset.tab;
      const panel = panels.find((item) => item.dataset.tabPanel === key);
      if (!key || !panel) return;

      if (!button.id) button.id = `tabs-${tabsIndex + 1}-tab-${index + 1}`;
      if (!panel.id) panel.id = `tabs-${tabsIndex + 1}-panel-${index + 1}`;

      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", button.id);

      button.addEventListener("click", () => activate(index));
      button.addEventListener("keydown", (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
          return;
        }

        event.preventDefault();
        let nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabButtons.length;
        if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        }
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabButtons.length - 1;
        activate(nextIndex, true);
      });
    });

    activate(0);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-quiz]").forEach(initQuiz);
    document.querySelectorAll("[data-flashcard]").forEach(initFlashcard);
    document.querySelectorAll("[data-collapse]").forEach(initCollapse);
    document.querySelectorAll("[data-tabs]").forEach(initTabs);
  });
})();
