import gsap from "gsap";
import { flavors, siteContent } from "../data/flavors.js";
import { CommunityCarousel } from "./CommunityCarousel.js";
import { FlavorCarousel } from "./FlavorCarousel.js";
import { FusionStory } from "./FusionStory.js";
import { HeroNavigation } from "./HeroNavigation.js";
import { ProductStage } from "./ProductStage.js";
import { SiteFooter } from "./SiteFooter.js";

export class FlavorHero {
  constructor(mount) {
    this.mount = mount;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.render();
    this.cacheElements();
    this.carousel = new FlavorCarousel(this.carouselRoot, flavors);
    this.fusionStory = new FusionStory(this.mount);
    this.communityCarousel = new CommunityCarousel(this.mount);
    SiteFooter(this.mount);
    this.bindEvents();
    this.preload();
  }

  render() {
    this.mount.innerHTML = `
      <section class="flavor-hero" id="flavors" style="--accent:${flavors[0].accent};--glow:${flavors[0].glow}">
        ${HeroNavigation(siteContent)}
        <div class="grain" aria-hidden="true"></div>
        <div class="scene-layer">${ProductStage(flavors[0])}</div>
        <div class="hero-center">
          <div class="carousel-mount" aria-busy="true"></div>
        </div>
        <div class="hero-copy">
          <div class="hero-heading">
            <h1>
              ${siteContent.headline
                .split(" ")
                .map(
                  (word) =>
                    `<span class="headline-word-mask"><span class="headline-word">${word}</span></span>`,
                )
                .join("")}
            </h1>
            <span class="book-now-slot">
              <a class="book-now" href="./booking.html">
                <span>Book now</span>
              </a>
            </span>
          </div>
        </div>
        <p class="live-region sr-only" aria-live="polite"></p>
      </section>
      <section class="after-hero" id="story" aria-label="Our story">
        <span>Made for gathering</span>
        <p>Classic Indian flavors meet the easy spirit of the islands.</p>
      </section>
    `;
  }

  cacheElements() {
    this.hero = this.mount.querySelector(".flavor-hero");
    this.carouselRoot = this.mount.querySelector(".carousel-mount");
    this.sceneMask = this.mount.querySelector(".scene-mask");
    this.liveRegion = this.mount.querySelector(".live-region");
    this.headlineWords = [...this.mount.querySelectorAll(".headline-word")];
    this.bookNowSlot = this.mount.querySelector(".book-now-slot");
    this.bookNow = this.mount.querySelector(".book-now");
    this.bookNowDocked = false;
    this.dockFrame = null;
    this.prepareIntro();
  }

  bindEvents() {
    this.carouselRoot.addEventListener("flavorchange", ({ detail }) => {
      this.transitionTo(detail.flavor, detail.index);
    });

    this.syncBookNowDock();
    window.addEventListener(
      "scroll",
      () => {
        if (this.dockFrame) return;
        this.dockFrame = window.requestAnimationFrame(() => {
          this.dockFrame = null;
          this.syncBookNowDock();
        });
      },
      { passive: true },
    );
  }

  syncBookNowDock() {
    const shouldDock = this.bookNowSlot.getBoundingClientRect().bottom <= 0;
    if (shouldDock === this.bookNowDocked) return;

    const start = this.bookNow.getBoundingClientRect();
    gsap.killTweensOf(this.bookNow);

    if (shouldDock) {
      const accent = getComputedStyle(this.hero).getPropertyValue("--accent").trim();
      this.bookNow.style.setProperty("--accent", accent);
      document.body.append(this.bookNow);
      this.bookNow.classList.add("is-docked");
    } else {
      this.bookNow.classList.remove("is-docked");
      this.bookNowSlot.append(this.bookNow);
    }

    this.bookNowDocked = shouldDock;
    const end = this.bookNow.getBoundingClientRect();

    if (this.reducedMotion) {
      gsap.set(this.bookNow, { clearProps: "transform,opacity" });
      return;
    }

    gsap.fromTo(
      this.bookNow,
      {
        x: start.left - end.left,
        y: start.top - end.top,
        opacity: shouldDock ? 0.35 : 0.7,
      },
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: 0.82,
        ease: "power4.out",
        clearProps: "transform,opacity",
      },
    );
  }

  preload() {
    Promise.all(
      flavors.flatMap(({ image, scene }) =>
        [image, scene].map(
          (source) =>
            new Promise((resolve) => {
              const img = new Image();
              img.onload = resolve;
              img.onerror = resolve;
              img.src = source;
            }),
        ),
      ),
    ).then(() => {
      this.carouselRoot.setAttribute("aria-busy", "false");
      this.carousel.enable();
      this.animateIntro();
    });
  }

  prepareIntro() {
    if (this.reducedMotion) {
      gsap.set([...this.headlineWords, this.bookNow], { opacity: 0 });
      return;
    }

    gsap.set(this.headlineWords, {
      yPercent: 115,
      opacity: 0,
      filter: "blur(7px)",
    });
    gsap.set(this.bookNow, {
      y: 18,
      scale: 0.96,
      opacity: 0,
      filter: "blur(5px)",
    });
  }

  animateIntro() {
    if (this.reducedMotion) {
      gsap.to([...this.headlineWords, this.bookNow], {
        opacity: 1,
        duration: 0.24,
        ease: "power1.out",
      });
      return;
    }

    gsap
      .timeline({ defaults: { ease: "power4.out" } })
      .to(this.headlineWords, {
        yPercent: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 1.08,
        stagger: 0.11,
      })
      .to(
        this.bookNow,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.9,
          clearProps: "transform,filter",
        },
        0.48,
      );
  }

  transitionTo(flavor, index) {
    this.bookNow.style.setProperty("--accent", flavor.accent);
    const oldScene = this.sceneMask.querySelector(".is-current");
    const newScene = document.createElement("img");
    newScene.className = "hero-scene is-incoming";
    newScene.src = flavor.scene;
    newScene.alt = `${flavor.name} shaved ice nestled into a sculptural shaved-ice landscape`;
    newScene.draggable = false;
    this.sceneMask.append(newScene);

    const duration = this.reducedMotion ? 0.22 : 1.22;
    const timeline = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        oldScene.remove();
        newScene.className = "hero-scene is-current";
        this.carousel.completeTransition();
      },
    });

    gsap.killTweensOf(oldScene);
    timeline
      .to(oldScene, { scale: 0.995, opacity: 0, duration: duration * 0.9 }, 0)
      .fromTo(
        newScene,
        { scale: 1.012, opacity: 0 },
        { scale: 1, opacity: 1, duration },
        0.08,
      );

    this.liveRegion.textContent = `${flavor.name} selected. ${flavor.description}`;
    timeline.to(
      this.hero,
      { "--accent": flavor.accent, "--glow": flavor.glow, duration },
      0,
    );
    this.carousel.updateCount(index);
  }
}
