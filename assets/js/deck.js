/* Shared zero-dependency slide engine.
   Author slides as: <section class="slide">...</section>.
   The engine injects navigation, reads and writes #/N routes, and requires no
   deck-specific JavaScript. */

(function () {
  "use strict";

  class StudyDeck {
    constructor(root) {
      this.root = root;
      this.slides = Array.from(root.querySelectorAll(".slide"));
      this.currentIndex = 0;
      this.touchStart = null;
      this.wheelLocked = false;

      if (!this.slides.length) return;

      this.buildChrome();
      this.bindEvents();

      const routedIndex = this.indexFromHash();
      this.goTo(routedIndex ?? 0, { updateHash: false });

      if (routedIndex === null) {
        window.history.replaceState(null, "", "#/1");
      }

      this.root.classList.add("deck-ready");
    }

    buildChrome() {
      const homeLink = document.createElement("a");
      homeLink.className = "deck-home-link";
      homeLink.href = this.root.dataset.homeHref || "../../";
      homeLink.setAttribute("aria-label", "Back to all decks");

      const homeLinkLine = document.createElement("span");
      homeLinkLine.className = "deck-home-link__line";
      homeLinkLine.setAttribute("aria-hidden", "true");

      const homeLinkLabel = document.createElement("span");
      homeLinkLabel.textContent = "All decks";
      homeLink.append(homeLinkLine, homeLinkLabel);

      const progress = document.createElement("div");
      progress.className = "deck-progress";
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-label", "Deck progress");
      progress.setAttribute("aria-valuemin", "1");
      progress.setAttribute("aria-valuemax", String(this.slides.length));

      this.progressFill = document.createElement("div");
      this.progressFill.className = "deck-progress__fill";
      progress.append(this.progressFill);

      const controls = document.createElement("nav");
      controls.className = "deck-controls";
      controls.setAttribute("aria-label", "Slide navigation");

      this.previousButton = this.makeButton("←", "Previous slide");
      this.nextButton = this.makeButton("→", "Next slide");
      controls.append(this.previousButton, this.nextButton);

      this.counter = document.createElement("div");
      this.counter.className = "deck-counter";
      this.counter.setAttribute("aria-live", "polite");

      this.dots = document.createElement("nav");
      this.dots.className = "deck-dots";
      this.dots.setAttribute("aria-label", "Jump to slide");

      this.dotButtons = this.slides.map((slide, index) => {
        if (!slide.id) slide.id = `slide-${index + 1}`;

        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "deck-dot";
        dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
        dot.addEventListener("click", () => {
          this.goTo(index, { updateHash: true });
        });
        this.dots.append(dot);
        return dot;
      });

      document.body.append(
        homeLink,
        progress,
        controls,
        this.counter,
        this.dots,
      );
    }

    makeButton(label, ariaLabel) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "deck-button";
      button.textContent = label;
      button.setAttribute("aria-label", ariaLabel);
      return button;
    }

    bindEvents() {
      this.previousButton.addEventListener("click", () => this.previous());
      this.nextButton.addEventListener("click", () => this.next());

      document.addEventListener("keydown", (event) => {
        if (this.isInteractiveTarget(event.target)) return;

        if (event.key === "ArrowLeft" || event.key === "PageUp") {
          event.preventDefault();
          this.previous();
        }

        if (
          event.key === "ArrowRight" ||
          event.key === "PageDown" ||
          event.key === " "
        ) {
          event.preventDefault();
          this.next();
        }

        if (event.key === "Home") {
          event.preventDefault();
          this.goTo(0, { updateHash: true });
        }

        if (event.key === "End") {
          event.preventDefault();
          this.goTo(this.slides.length - 1, { updateHash: true });
        }
      });

      this.root.addEventListener(
        "wheel",
        (event) => {
          if (this.wheelLocked || this.isInteractiveTarget(event.target)) return;
          if (Math.abs(event.deltaY) < 24) return;

          event.preventDefault();
          this.wheelLocked = true;
          event.deltaY > 0 ? this.next() : this.previous();
          window.setTimeout(() => {
            this.wheelLocked = false;
          }, 450);
        },
        { passive: false },
      );

      this.root.addEventListener(
        "touchstart",
        (event) => {
          if (this.isInteractiveTarget(event.target)) {
            this.touchStart = null;
            return;
          }

          const touch = event.changedTouches[0];
          this.touchStart = { x: touch.clientX, y: touch.clientY };
        },
        { passive: true },
      );

      this.root.addEventListener(
        "touchend",
        (event) => {
          if (!this.touchStart) return;

          const touch = event.changedTouches[0];
          const deltaX = touch.clientX - this.touchStart.x;
          const deltaY = touch.clientY - this.touchStart.y;
          this.touchStart = null;

          if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
            return;
          }

          deltaX < 0 ? this.next() : this.previous();
        },
        { passive: true },
      );

      const syncFromRoute = () => {
        const index = this.indexFromHash();
        if (index !== null) this.goTo(index, { updateHash: false });
      };

      window.addEventListener("hashchange", syncFromRoute);
      window.addEventListener("popstate", syncFromRoute);
    }

    isInteractiveTarget(target) {
      return Boolean(
        target instanceof Element &&
          target.closest(
            "button, a, input, select, textarea, [contenteditable], [data-quiz], [data-flashcard], [data-collapse], [data-tabs]",
          ),
      );
    }

    indexFromHash() {
      const match = window.location.hash.match(/^#\/(\d+)$/);
      if (!match) return null;

      const requested = Number.parseInt(match[1], 10) - 1;
      return Math.min(Math.max(requested, 0), this.slides.length - 1);
    }

    goTo(index, options = {}) {
      const safeIndex = Math.min(Math.max(index, 0), this.slides.length - 1);
      this.currentIndex = safeIndex;

      this.slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === safeIndex;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
        slide.inert = !isActive;
      });

      this.dotButtons.forEach((dot, dotIndex) => {
        if (dotIndex === safeIndex) {
          dot.setAttribute("aria-current", "step");
        } else {
          dot.removeAttribute("aria-current");
        }
      });

      this.previousButton.disabled = safeIndex === 0;
      this.nextButton.disabled = safeIndex === this.slides.length - 1;

      const current = String(safeIndex + 1).padStart(2, "0");
      const total = String(this.slides.length).padStart(2, "0");
      this.counter.textContent = `${current} / ${total}`;

      const progress = ((safeIndex + 1) / this.slides.length) * 100;
      this.progressFill.style.width = `${progress}%`;
      this.progressFill.parentElement.setAttribute(
        "aria-valuenow",
        String(safeIndex + 1),
      );

      document.title = this.documentTitleForSlide(safeIndex);

      if (options.updateHash) {
        const nextHash = `#/${safeIndex + 1}`;
        if (window.location.hash !== nextHash) window.location.hash = nextHash;
      }
    }

    documentTitleForSlide(index) {
      const deckTitle = this.root.dataset.deckTitle || "Study deck";
      const heading = this.slides[index].querySelector("h1, h2, h3");
      return heading ? `${heading.textContent.trim()} — ${deckTitle}` : deckTitle;
    }

    previous() {
      if (this.currentIndex > 0) {
        this.goTo(this.currentIndex - 1, { updateHash: true });
      }
    }

    next() {
      if (this.currentIndex < this.slides.length - 1) {
        this.goTo(this.currentIndex + 1, { updateHash: true });
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const root = document.querySelector("[data-deck]");
    if (root) new StudyDeck(root);
  });
})();
