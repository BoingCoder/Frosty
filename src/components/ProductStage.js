export function ProductStage(initialFlavor) {
  return `
    <div class="product-stage">
      <div class="scene-mask">
        <img
          class="hero-scene is-current"
          src="${initialFlavor.scene}"
          alt="${initialFlavor.name} shaved ice nestled into a sculptural shaved-ice landscape"
          draggable="false"
        />
      </div>
    </div>
  `;
}
