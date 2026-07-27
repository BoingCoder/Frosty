import { footerContent } from "../data/footer.js";

function arrowIcon() {
  return `
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m9.5 5 7 7-7 7"/>
    </svg>
  `;
}

export function SiteFooter(mount) {
  const content = footerContent;
  const links = content.links
    .map((link) => `<li><a href="${link.href}">${link.label}</a></li>`)
    .join("");

  mount.insertAdjacentHTML(
    "beforeend",
    `
      <footer class="site-footer">
        <div class="site-footer__lead">
          <div>
            <span class="site-footer__eyebrow">${content.eyebrow}</span>
            <h2>${content.heading}</h2>
          </div>
          <div class="site-footer__invitation">
            <p>${content.supporting}</p>
            <a class="site-footer__cta" href="${content.primaryCta.href}">
              <span>${content.primaryCta.label}</span>
              ${arrowIcon()}
            </a>
          </div>
        </div>

        <div class="site-footer__grid">
          <a class="site-footer__wordmark" href="#flavors" aria-label="Frost & Flavors NJ, home">
            <span>Frost <i>&</i></span>
            <span>Flavors <small>NJ</small></span>
          </a>

          <nav class="site-footer__column" aria-label="Footer navigation">
            <span>Explore</span>
            <ul>${links}</ul>
          </nav>

          <address class="site-footer__column">
            <span>Visit & contact</span>
            <p>${content.contact.location}<br />${content.contact.serviceArea}</p>
            <a href="${content.contact.phoneHref}">${content.contact.phoneLabel}</a>
            <a href="mailto:${content.contact.email}">${content.contact.email}</a>
          </address>

          <div class="site-footer__column">
            <span>Follow along</span>
            <a
              class="site-footer__social"
              href="${content.social.href}"
              target="_blank"
              rel="noreferrer"
            >
              <span>${content.social.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div class="site-footer__base">
          <span>© ${new Date().getFullYear()} Frost & Flavors NJ</span>
          <span>Indian tradition · Island refreshment</span>
        </div>
      </footer>
    `,
  );
}
