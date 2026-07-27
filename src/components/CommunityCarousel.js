import gsap from "gsap";
import { communityContent, communityMoments } from "../data/community.js";

function arrowIcon(direction) {
  const path = direction === "previous" ? "m14.5 5-7 7 7 7" : "m9.5 5 7 7-7 7";
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
}

function heartIcon() {
  return `
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M20.8 5.8c-1.9-2-5.1-2-7.1 0L12 7.5l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.1a5 5 0 0 0 0-7.1Z"/>
    </svg>
  `;
}

function getSlots() {
  const width = window.innerWidth;

  if (width < 760) {
    return {
      "-3": { x: "-160vw", scale: 0.78, rotation: -5, opacity: 0, blur: 1.4 },
      "-2": { x: "-132vw", scale: 0.8, rotation: -5, opacity: 0, blur: 1.1 },
      "-1": { x: "-79vw", scale: 0.84, rotation: -4, opacity: 0.58, blur: 0.7 },
      0: { x: 0, scale: 1, rotation: 0, opacity: 1, blur: 0 },
      1: { x: "79vw", scale: 0.84, rotation: 4, opacity: 0.58, blur: 0.7 },
      2: { x: "132vw", scale: 0.8, rotation: 5, opacity: 0, blur: 1.1 },
      3: { x: "160vw", scale: 0.78, rotation: 5, opacity: 0, blur: 1.4 },
      4: { x: "180vw", scale: 0.76, rotation: 6, opacity: 0, blur: 1.6 },
    };
  }

  return {
    "-3": { x: width * -0.72, scale: 0.78, rotation: -7, opacity: 0, blur: 1.5 },
    "-2": { x: width * -0.55, scale: 0.82, rotation: -6, opacity: 0.54, blur: 1 },
    "-1": { x: width * -0.38, scale: 0.88, rotation: -4, opacity: 0.9, blur: 0.35 },
    0: { x: width * -0.13, scale: 1, rotation: 0, opacity: 1, blur: 0 },
    1: { x: width * 0.38, scale: 0.88, rotation: 4, opacity: 0.9, blur: 0.35 },
    2: { x: width * 0.56, scale: 0.82, rotation: 6, opacity: 0.54, blur: 1 },
    3: { x: width * 0.72, scale: 0.78, rotation: 7, opacity: 0, blur: 1.5 },
    4: { x: width * 0.82, scale: 0.76, rotation: 8, opacity: 0, blur: 1.8 },
  };
}

export class CommunityCarousel {
  constructor(mount) {
    this.mount = mount;
    this.items = communityMoments;
    this.current = 0;
    this.animating = false;
    this.dragStartX = null;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.render();
    this.cacheElements();
    this.bindEvents();
    this.preload();
  }

  render() {
    const content = communityContent;
    const cards = this.items
      .map(
        (item, index) => `
          <article
            class="community-card"
            data-community-card="${index}"
            aria-label="${index + 1} of ${this.items.length}: ${item.title}"
          >
            <img src="${item.image}" alt="${item.alt}" draggable="false" />
            <div class="community-card__shade" aria-hidden="true"></div>
            <span class="community-card__index">${String(index + 1).padStart(2, "0")}</span>
            <span class="community-card__heart">${heartIcon()}</span>
          </article>
        `,
      )
      .join("");

    this.mount.insertAdjacentHTML(
      "beforeend",
      `
        <section class="community" id="community" aria-labelledby="community-heading">
          <header class="community__header">
            <svg class="community__header-icon" aria-hidden="true" viewBox="0 0 32 32">
              <path d="M9 23c4-1 8-4 10-8 1-2 1-4-1-5-2-1-4 1-5 3 0-3-1-6-4-6-2 0-3 2-3 4 0 5 3 9 7 11M10 25h12c3 0 5-2 5-5v-5"/>
            </svg>
            <span>${content.eyebrow}</span>
            <h2 id="community-heading">${content.heading}</h2>
            <p>${content.supporting}</p>
          </header>

          <div
            class="community-carousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="Community favorites"
            tabindex="0"
          >
            <div class="community-carousel__stage">
              <div class="community-carousel__cards">${cards}</div>

              <article class="community-detail">
                <div class="community-detail__copy"></div>
                <a class="community-detail__cta" href="${content.cta.href}">
                  <span>${content.cta.label}</span>
                  ${arrowIcon("next")}
                </a>
                <div class="community-detail__progress" aria-hidden="true">
                  <span class="community-detail__count"></span>
                  <i><b></b></i>
                </div>
              </article>

              <button
                class="community-arrow community-arrow--previous"
                type="button"
                aria-label="Previous community moment"
                disabled
              >
                ${arrowIcon("previous")}
              </button>
              <button
                class="community-arrow community-arrow--next"
                type="button"
                aria-label="Next community moment"
                disabled
              >
                ${arrowIcon("next")}
              </button>
            </div>
          </div>

          <p class="community__hint">
            <svg aria-hidden="true" viewBox="0 0 32 32">
              <path d="M10 15V8a2 2 0 0 1 4 0v6-9a2 2 0 0 1 4 0v9-7a2 2 0 0 1 4 0v8-5a2 2 0 0 1 4 0v8c0 6-4 10-10 10h-1c-4 0-6-2-8-5l-3-5c-1-2 1-4 3-3l3 2"/>
            </svg>
            <span>${content.swipeHint}</span>
          </p>
          <p class="community__live sr-only" aria-live="polite"></p>
        </section>
      `,
    );
  }

  cacheElements() {
    this.section = this.mount.querySelector(".community");
    this.root = this.section.querySelector(".community-carousel");
    this.cards = [...this.section.querySelectorAll(".community-card")];
    this.detailCopy = this.section.querySelector(".community-detail__copy");
    this.count = this.section.querySelector(".community-detail__count");
    this.progress = this.section.querySelector(".community-detail__progress b");
    this.previousButton = this.section.querySelector(".community-arrow--previous");
    this.nextButton = this.section.querySelector(".community-arrow--next");
    this.liveRegion = this.section.querySelector(".community__live");
    this.renderDetail();
    this.positionCards(true);
  }

  bindEvents() {
    this.previousButton.addEventListener("click", () => this.go(-1));
    this.nextButton.addEventListener("click", () => this.go(1));

    this.root.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.go(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        this.go(1);
      }
    });

    this.root.addEventListener("pointerdown", (event) => {
      this.dragStartX = event.clientX;
    });
    this.root.addEventListener("pointerup", (event) => {
      if (this.dragStartX === null) return;
      const distance = event.clientX - this.dragStartX;
      this.dragStartX = null;
      if (Math.abs(distance) > 48) this.go(distance < 0 ? 1 : -1);
    });
    this.root.addEventListener("pointercancel", () => {
      this.dragStartX = null;
    });

    let resizeFrame;
    window.addEventListener("resize", () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => this.positionCards(true));
    });
  }

  preload() {
    Promise.all(
      this.items.map(
        ({ image }) =>
          new Promise((resolve) => {
            const asset = new Image();
            asset.onload = resolve;
            asset.onerror = resolve;
            asset.src = image;
          }),
      ),
    ).then(() => {
      this.previousButton.disabled = false;
      this.nextButton.disabled = false;
      this.root.classList.add("is-ready");
      this.observeReveal();
    });
  }

  getRelativeIndex(index) {
    let offset = (index - this.current + this.items.length) % this.items.length;
    if (offset > this.items.length / 2) offset -= this.items.length;
    return offset;
  }

  getCardVars(index) {
    const slots = getSlots();
    const offset = this.getRelativeIndex(index);
    const slot = slots[offset] || slots[offset < 0 ? -3 : 3];

    return {
      x: slot.x,
      scale: slot.scale,
      rotation: slot.rotation,
      opacity: slot.opacity,
      filter: `blur(${slot.blur}px)`,
      zIndex: offset === 0 ? 10 : Math.max(1, 8 - Math.abs(offset)),
    };
  }

  positionCards(immediate = false) {
    this.cards.forEach((card, index) => {
      const active = index === this.current;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-hidden", String(!active && Math.abs(this.getRelativeIndex(index)) > 2));
      gsap.to(card, {
        ...this.getCardVars(index),
        duration: immediate ? 0 : 0.8,
        ease: "power3.inOut",
        overwrite: true,
      });
    });
  }

  renderDetail() {
    const item = this.items[this.current];
    this.detailCopy.innerHTML = `
      <p class="community-detail__kicker">${item.kicker}</p>
      <h3>${item.title}</h3>
      <p class="community-detail__description">${item.description}</p>
      <div class="community-detail__tags">
        ${item.tags.map((tag) => `<span>${tag}</span>`).join("")}
      </div>
    `;
    this.count.textContent = `${String(this.current + 1).padStart(2, "0")} / ${String(
      this.items.length,
    ).padStart(2, "0")}`;
    this.progress.style.transform = `scaleX(${(this.current + 1) / this.items.length})`;
  }

  go(direction) {
    if (this.animating || !this.root.classList.contains("is-ready")) return;
    this.animating = true;
    this.previousButton.disabled = true;
    this.nextButton.disabled = true;
    this.current = (this.current + direction + this.items.length) % this.items.length;

    const activeCard = this.cards[this.current];
    this.cards.forEach((card, index) => {
      const active = index === this.current;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-hidden", String(!active && Math.abs(this.getRelativeIndex(index)) > 2));
    });

    if (this.reducedMotion) {
      this.positionCards(true);
      gsap.to(this.detailCopy, {
        opacity: 0,
        duration: 0.1,
        onComplete: () => {
          this.renderDetail();
          gsap.to(this.detailCopy, { opacity: 1, duration: 0.15 });
          this.complete();
        },
      });
      return;
    }

    const timeline = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => this.complete(),
    });

    timeline
      .to(
        this.cards,
        {
          x: (index) => this.getCardVars(index).x,
          scale: (index) =>
            index === this.current ? 1.018 : this.getCardVars(index).scale,
          rotation: (index) => this.getCardVars(index).rotation,
          opacity: (index) => this.getCardVars(index).opacity,
          filter: (index) => this.getCardVars(index).filter,
          zIndex: (index) => this.getCardVars(index).zIndex,
          duration: 0.8,
          stagger: { each: 0.04, from: direction > 0 ? "end" : "start" },
        },
        0,
      )
      .to(this.detailCopy, { opacity: 0, y: -10, duration: 0.24, ease: "power2.in" }, 0.08)
      .add(() => this.renderDetail(), 0.34)
      .fromTo(
        this.detailCopy,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
        0.36,
      )
      .to(activeCard, { scale: 1, duration: 0.24, ease: "power2.out" }, 1.06);
  }

  complete() {
    this.animating = false;
    this.previousButton.disabled = false;
    this.nextButton.disabled = false;
    const item = this.items[this.current];
    this.liveRegion.textContent = `${item.title}. ${item.description}`;
  }

  observeReveal() {
    if (this.reducedMotion) return;
    const revealItems = [
      this.section.querySelector(".community__header"),
      this.section.querySelector(".community-carousel__stage"),
      this.section.querySelector(".community__hint"),
    ];

    gsap.set(revealItems, { y: 24, opacity: 0 });
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        gsap.to(revealItems, {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
        });
      },
      { threshold: 0.12 },
    );
    observer.observe(this.section);
  }
}
