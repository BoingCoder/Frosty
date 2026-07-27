export function HeroNavigation(content) {
  return `
    <header class="hero-nav">
      <a class="wordmark" href="#" aria-label="${content.brand}, home">
        <span>Frost <i>&</i></span>
        <span>Flavors <small>NJ</small></span>
      </a>
    </header>
  `;
}
