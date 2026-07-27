import gsap from "gsap";

const ease = "power3.inOut";

function getOrbitSlots() {
  if (window.innerWidth < 760) return null;
  if (window.innerWidth < 1100) {
    return [
      { x: -265, y: 15, scale: 0.7, rotation: -8, opacity: 0 },
      { x: -185, y: 48, scale: 0.84, rotation: -6, opacity: 1 },
      { x: 185, y: 48, scale: 0.84, rotation: 6, opacity: 1 },
      { x: 265, y: 15, scale: 0.7, rotation: 8, opacity: 0 },
    ];
  }
  const width = Math.min(window.innerWidth, 1600);
  return [
    { x: width * -0.34, y: -2, scale: 0.74, rotation: -9, opacity: 0.72 },
    { x: width * -0.23, y: 54, scale: 0.92, rotation: -5, opacity: 1 },
    { x: width * 0.23, y: 54, scale: 0.92, rotation: 5, opacity: 1 },
    { x: width * 0.34, y: -2, scale: 0.74, rotation: 9, opacity: 0.72 },
  ];
}

export class FlavorCarousel {
  constructor(root, flavors) {
    this.root = root;
    this.flavors = flavors;
    this.current = 0;
    this.animating = false;
    this.queuedDirection = 0;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.idleTweens = [];
    this.dragStartX = null;
    this.cards = [];
    this.autoTimer = null;
    this.autoDelay = 7000;
    this.render();
    this.cacheElements();
    this.bindEvents();
  }

  render() {
    this.root.innerHTML = `
      <div class="carousel-controls">
        <button class="arrow-button arrow-button--prev" type="button" aria-label="Previous flavor">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m14.5 5-7 7 7 7"/></svg>
        </button>
        <span class="carousel-count"><b>01</b><i></i><span>04</span></span>
        <button class="arrow-button arrow-button--next" type="button" aria-label="Next flavor">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9.5 5 7 7-7 7"/></svg>
        </button>
      </div>
    `;
  }

  cacheElements() {
    this.cards = [...this.root.querySelectorAll(".flavor-card")];
    this.previousButton = this.root.querySelector(".arrow-button--prev");
    this.nextButton = this.root.querySelector(".arrow-button--next");
    this.count = this.root.querySelector(".carousel-count b");
  }

  bindEvents() {
    this.previousButton.addEventListener("click", () => this.userGo(-1));
    this.nextButton.addEventListener("click", () => this.userGo(1));
    window.addEventListener("keydown", (event) => {
      if (document.activeElement?.closest(".community-carousel")) return;
      const hero = this.root.closest(".flavor-hero");
      const bounds = hero.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      if (event.key === "ArrowLeft") this.userGo(-1);
      if (event.key === "ArrowRight") this.userGo(1);
    });
    window.addEventListener("resize", () => this.positionCards(true));
    this.root.addEventListener("pointerdown", (event) => {
      this.resetAutoAdvance();
      this.dragStartX = event.clientX;
    });
    this.root.addEventListener("pointerup", (event) => {
      if (this.dragStartX === null) return;
      const delta = event.clientX - this.dragStartX;
      if (Math.abs(delta) > 48) this.userGo(delta < 0 ? 1 : -1);
      this.dragStartX = null;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearTimeout(this.autoTimer);
      } else {
        this.scheduleAutoAdvance();
      }
    });
  }

  enable() {
    this.root.classList.add("is-ready");
    this.previousButton.disabled = false;
    this.nextButton.disabled = false;
    this.positionCards(true);
    this.startIdle();
    this.scheduleAutoAdvance();
  }

  userGo(direction) {
    this.resetAutoAdvance();
    this.go(direction);
  }

  resetAutoAdvance() {
    clearTimeout(this.autoTimer);
    this.autoTimer = null;
  }

  scheduleAutoAdvance() {
    this.resetAutoAdvance();
    if (document.hidden || !this.root.classList.contains("is-ready")) return;
    this.autoTimer = window.setTimeout(() => {
      if (this.animating) {
        this.scheduleAutoAdvance();
        return;
      }
      this.go(1);
    }, this.autoDelay);
  }

  positionCards(immediate = false) {
    const slots = getOrbitSlots();
    this.cards.forEach((card, cardIndex) => {
      const isSelected = cardIndex === this.current;
      card.classList.toggle("is-selected", isSelected);
      card.setAttribute("aria-pressed", String(isSelected));

      if (!slots) {
        gsap.set(card, { clearProps: "transform,opacity,filter,zIndex" });
        return;
      }

      // Offset by one so the selected flavor occupies the prominent left-front slot.
      const slotIndex = (cardIndex - this.current + 1 + this.flavors.length) % this.flavors.length;
      const slot = slots[slotIndex];
      const vars = {
        x: slot.x,
        y: slot.y,
        scale: slot.scale,
        rotation: slot.rotation,
        opacity: slot.opacity,
        filter: `blur(${slot.opacity < 0.8 ? 0.6 : 0}px)`,
        zIndex: Math.round(slot.scale * 10),
        duration: immediate || this.reducedMotion ? 0 : 1.15,
        ease,
        overwrite: true,
      };
      gsap.to(card, vars);
    });
  }

  go(direction) {
    if (!this.root.classList.contains("is-ready")) return;
    if (this.animating) {
      this.queuedDirection = direction;
      return;
    }
    this.animating = true;
    this.queuedDirection = 0;
    this.stopIdle();
    this.current = (this.current + direction + this.flavors.length) % this.flavors.length;
    this.positionCards();
    this.root.dispatchEvent(
      new CustomEvent("flavorchange", {
        detail: { flavor: this.flavors[this.current], index: this.current },
      }),
    );
  }

  completeTransition() {
    this.animating = false;
    this.startIdle();
    if (this.queuedDirection) {
      const queued = this.queuedDirection;
      this.queuedDirection = 0;
      this.go(queued);
    } else {
      this.scheduleAutoAdvance();
    }
  }

  updateCount(index) {
    this.count.textContent = String(index + 1).padStart(2, "0");
  }

  stopIdle() {
    this.idleTweens.forEach((tween) => tween.kill());
    this.idleTweens = [];
    gsap.set(this.cards.map((card) => card.querySelector("img")), {
      clearProps: "rotation",
    });
  }

  startIdle() {
    if (this.reducedMotion || this.animating) return;
    this.cards.forEach((card, index) => {
      this.idleTweens.push(
        gsap.to(card.querySelector("img"), {
          rotation: index % 2 ? 1.2 : -1.2,
          duration: 2.7 + index * 0.25,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }),
      );
    });
  }
}
