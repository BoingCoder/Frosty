import gsap from "gsap";
import { fusionStoryContent } from "../data/fusionStory.js";

function heritageIcon(type) {
  if (type === "indian") {
    return `
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M12 37V20h24v17M9 20h30M14 20l10-10 10 10M19 37V27c0-3 2-5 5-5s5 2 5 5v10M24 10V6M21 8h6" />
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 36c7-3 17-3 24 0M15 30c6-2 12-2 18 0M24 29V15M24 16c-4-5-9-5-13-2 4 0 7 2 9 5M24 16c4-5 9-5 13-2-4 0-7 2-9 5M24 16c-1-6 2-9 6-11-1 4-1 7-4 11" />
    </svg>
  `;
}

function notes(items) {
  return items.map((item) => `<span>${item}</span>`).join("");
}

export class FusionStory {
  constructor(mount) {
    this.mount = mount;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.render();
    this.section = this.mount.querySelector(".fusion-story");
    this.video = this.section.querySelector("video");
    this.revealItems = [...this.section.querySelectorAll("[data-fusion-reveal]")];
    this.observe();
  }

  render() {
    const content = fusionStoryContent;

    this.mount.insertAdjacentHTML(
      "beforeend",
      `
        <section class="fusion-story" id="fusion" aria-label="Indian and Hawaiian shaved ice traditions">
          <video
            class="fusion-story__video"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
            poster="${content.poster}"
            aria-hidden="true"
          >
            <source src="${content.video}" type="video/mp4" />
          </video>
          <div class="fusion-story__veil" aria-hidden="true"></div>

          <article class="fusion-story__heritage fusion-story__heritage--indian" data-fusion-reveal>
            <span class="fusion-story__emblem fusion-story__emblem--indian">
              ${heritageIcon("indian")}
            </span>
            <h3>${content.indian.label}</h3>
            <p>${notes(content.indian.notes)}</p>
          </article>

          <article class="fusion-story__heritage fusion-story__heritage--island" data-fusion-reveal>
            <span class="fusion-story__emblem fusion-story__emblem--island">
              ${heritageIcon("island")}
            </span>
            <h3>${content.island.label}</h3>
            <p>${notes(content.island.notes)}</p>
          </article>

          <a class="fusion-story__cta" href="${content.cta.href}" data-fusion-reveal>
            <span>${content.cta.label}</span>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m9.5 5 7 7-7 7"/>
            </svg>
          </a>
        </section>
      `,
    );
  }

  observe() {
    if (this.reducedMotion) {
      gsap.set(this.revealItems, { opacity: 1 });
      return;
    }

    gsap.set(this.revealItems, { y: 24, opacity: 0 });

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          this.video.play().catch(() => {});
          if (!this.hasRevealed) {
            this.hasRevealed = true;
            gsap.to(this.revealItems, {
              y: 0,
              opacity: 1,
              duration: 1.15,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform",
            });
          }
        } else {
          this.video.pause();
        }
      },
      { threshold: 0.18 },
    );

    this.observer.observe(this.section);
  }
}
