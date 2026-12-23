/* Pagecraft effect module: registered through assets/asset-manifest.json. */
(() => {
  const registry = window.PagecraftEffectsRegistry || (window.PagecraftEffectsRegistry = {});

  function spawnSnowflakes(layer, options = {}) {
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const width = layer.clientWidth || layer.parentElement?.clientWidth || window.innerWidth;
    const height = layer.clientHeight || layer.parentElement?.clientHeight || window.innerHeight;
    const mobile = width <= 640;
    const requested = Number(mobile ? options.mobileDensity : options.density);
    const count = Math.max(12, Math.min(120, Number.isFinite(requested) && requested > 0 ? requested : (mobile ? 30 : 58)));
    const scale = Number(layer.parentElement?.style.getPropertyValue('--device-scale')) || 1;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'pc-snowflake';
      const depth = Math.random();
      const size = (1.1 + depth * 4.8) * Math.max(.65, Math.min(1.2, scale));
      const duration = 17 + (1 - depth) * 25 + Math.random() * 9;
      const delay = -Math.random() * duration;
      const drift = -42 + Math.random() * 84;
      flake.style.setProperty('--pc-snow-left', `${(Math.random() * 100).toFixed(2)}%`);
      flake.style.setProperty('--pc-snow-size', `${size.toFixed(2)}px`);
      flake.style.setProperty('--pc-snow-duration', `${duration.toFixed(2)}s`);
      flake.style.setProperty('--pc-snow-delay', `${delay.toFixed(2)}s`);
      flake.style.setProperty('--pc-snow-drift', `${drift.toFixed(1)}px`);
      flake.style.setProperty('--pc-snow-opacity', (0.22 + depth * 0.66).toFixed(2));
      flake.style.setProperty('--pc-snow-blur', `${((1 - depth) * 1.35).toFixed(2)}px`);
      flake.style.setProperty('--pc-snow-distance', `${Math.ceil(height + 50)}px`);
      fragment.appendChild(flake);
    }
    layer.appendChild(fragment);
  }

  const exportCss = `
.pc-bg-effect-layer{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none;contain:layout paint}
.pc-bg-effect-layer .pc-snowflake{position:absolute;top:-18px;left:var(--pc-snow-left);width:var(--pc-snow-size);height:var(--pc-snow-size);border-radius:50%;opacity:var(--pc-snow-opacity);background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.99),rgba(235,244,250,.78) 43%,rgba(215,230,240,.12) 78%);box-shadow:0 0 7px rgba(235,246,255,.28);filter:blur(var(--pc-snow-blur));animation:pc-snowfall-drift var(--pc-snow-duration) linear var(--pc-snow-delay) infinite;will-change:transform}
@keyframes pc-snowfall-drift{from{transform:translate3d(0,-4vh,0) rotate(0deg)}to{transform:translate3d(var(--pc-snow-drift),var(--pc-snow-distance),0) rotate(240deg)}}
@media(prefers-reduced-motion:reduce){.pc-bg-effect-layer .pc-snowflake{display:none!important;animation:none!important}}
`;

  registry.snowfall = {
    mount(root, options = {}) {
      if (!root) return;
      let layer = root.querySelector(':scope > .pc-bg-effect-layer[data-pc-effect="snowfall"]');
      if (!layer) {
        layer = document.createElement('div');
        layer.className = 'pc-bg-effect-layer';
        layer.dataset.pcEffect = 'snowfall';
        layer.setAttribute('aria-hidden', 'true');
        root.appendChild(layer);
      }
      if (!layer.childElementCount) spawnSnowflakes(layer, options);
      else {
        const height = layer.clientHeight || root.clientHeight || window.innerHeight;
        layer.querySelectorAll('.pc-snowflake').forEach(flake => {
          flake.style.setProperty('--pc-snow-distance', `${Math.ceil(height + 50)}px`);
        });
      }
    },
    exportBundle(options = {}) {
      const markup = '<div class="pc-bg-effect-layer" data-pc-effect="snowfall" aria-hidden="true"></div>';
      const script = `(${spawnSnowflakes.toString()})(document.querySelector('.pc-bg-effect-layer[data-pc-effect="snowfall"]'), ${JSON.stringify(options)});`;
      return { markup, script, css: exportCss };
    }
  };
})();
