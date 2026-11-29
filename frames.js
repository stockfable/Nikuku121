/* frames.js v2 - Level based premium SVG avatar frames (11 tiers incl. Fire & Frost)
   AvatarFrame.wrap(photoUrl, level, sizePx, {badge:true}) -> HTML string
   AvatarFrame.tier(level) -> {index,name,rarity,min,colors,...}
   AvatarFrame.next(level) -> next tier or null
*/
(function () {
  /* ---------- helpers ---------- */
  const R = (a, s) => `<g transform="rotate(${a} 50 50)">${s}</g>`;
  const N = (n, fn) => { let o = ""; for (let i = 0; i < n; i++) o += fn(i); return o; };
  const dia = (x, y, d, f, s) =>
    `<path d="M${x} ${y - d}L${x + d * .72} ${y}L${x} ${y + d}L${x - d * .72} ${y}Z" fill="${f}" stroke="${s || '#fff'}" stroke-width=".6" stroke-linejoin="round"/>`;
  const star = (x, y, r, b) =>
    `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="2.2s" begin="${b}s" repeatCount="indefinite"/></path>`;
  const pearl = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || '#fff'}" stroke="rgba(0,0,0,.35)" stroke-width=".3"/>`;

  const wingPath = "M9 47 C-2 29 -18 27 -27 33 C-19 36 -15 40 -13 46 C-21 44 -28 48 -30 55 C-20 54 -15 57 -11 63 C-17 63 -22 68 -22 75 C-13 71 -6 71 1 73 C5 66 7 59 11 54 Z";
  const wings = fill => {
    const w = `<path d="${wingPath}" fill="${fill}" stroke="#fff" stroke-opacity=".65" stroke-width=".6" stroke-linejoin="round"/>
      <path d="M9 50 C-3 42 -14 44 -20 50 M9 55 C-2 52 -10 56 -16 62" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/>`;
    return `<g>${w}</g><g transform="translate(100 0) scale(-1 1)">${w}</g>`;
  };
  const crown = id => `<g transform="translate(0 -2)">
      <path d="M33 10 L35 -7 L43 2 L50 -12 L57 2 L65 -7 L67 10 Z" fill="url(#${id}c)" stroke="#7a4a00" stroke-width=".8" stroke-linejoin="round"/>
      <rect x="33" y="8" width="34" height="4.4" rx="1.6" fill="url(#${id}c)" stroke="#7a4a00" stroke-width=".8"/>
      <circle cx="35" cy="-7" r="1.9" fill="#ff3b6b"/><circle cx="50" cy="-12" r="2.3" fill="#22d3ee"/><circle cx="65" cy="-7" r="1.9" fill="#ff3b6b"/>
      <circle cx="42" cy="10.2" r="1.1" fill="#fff"/><circle cx="50" cy="10.2" r="1.3" fill="#fff"/><circle cx="58" cy="10.2" r="1.1" fill="#fff"/>
    </g>`;

  const FA = "M42 6 C40 -1 46 -3 45 -9 C49 -6 50 -10 50 -16 C51 -10 55 -6 55 -9 C54 -3 60 -1 58 6 Z";
  const FB = "M42 6 C41 0 45 -2 46 -7 C48 -5 49 -12 50 -13 C52 -11 54 -5 55 -7 C55 -2 59 0 58 6 Z";

  /* ---------- tiers ---------- */
  const TIERS = [
    { min: 0, name: "Starter", rarity: "Common", colors: ["#6b7280", "#d1d5db", "#6b7280"], w: 2.4,
      front: () => `<circle cx="50" cy="50" r="43.4" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".6" stroke-dasharray="1.5 2.5"/>` },

    { min: 5, name: "Bronze", rarity: "Common", colors: ["#7a3b12", "#f4b27a", "#7a3b12"], w: 3.2, hl: 1,
      front: () => N(12, i => R(i * 30, pearl(50, 3, 1.9, "#ffd2a1"))) },

    { min: 10, name: "Silver", rarity: "Uncommon", colors: ["#8b93a1", "#ffffff", "#8b93a1"], w: 3.6, hl: 1,
      front: () => N(24, i => R(i * 15, `<rect x="49.5" y="-1.8" width="1" height="3.4" rx=".5" fill="#e5e7eb"/>`)) +
        N(4, i => R(i * 90 + 45, dia(50, 3, 3.4, "#fff", "#9ca3af"))) },

    { min: 20, name: "Gold", rarity: "Rare", colors: ["#a16207", "#fff1a8", "#d4a017", "#a16207"], w: 4.2, hl: 1, glow: "#ffcc33",
      front: id => N(8, i => R(i * 45, dia(50, 3, 3.8, `url(#${id}g)`, "#fff7cc"))) +
        N(4, i => R(i * 90, pearl(50, 3, 1.2, "#fff"))) },

    { min: 30, name: "Emerald", rarity: "Rare", colors: ["#047857", "#6ee7b7", "#059669"], w: 4, hl: 1, glow: "#34d399",
      back: id => N(12, i => R(i * 30,
        `<g transform="${i % 2 ? 'translate(50 4) scale(.68) translate(-50 -4)' : ''}">
          <path d="M50 4 C43 -4 45 -12 50 -17 C55 -12 57 -4 50 4Z" fill="url(#${id}g)" stroke="#d1fae5" stroke-width=".5"/>
          <path d="M50 3 L50 -12" stroke="#ecfdf5" stroke-opacity=".7" stroke-width=".5"/></g>`)),
      front: () => N(4, i => R(i * 90 + 45, pearl(50, 3, 1.7, "#ecfdf5"))) },

    { min: 40, name: "Ruby", rarity: "Epic", colors: ["#7f1d1d", "#fb7185", "#dc2626", "#7f1d1d"], w: 4.4, hl: 1, glow: "#f43f5e",
      front: id => N(4, i => R(i * 90, dia(50, 3, 6, `url(#${id}g)`) + `<path d="M50 -2 L53.5 3 L50 3Z" fill="#fff" opacity=".55"/>`)) +
        N(4, i => R(i * 90 + 45, pearl(50, 3, 2, "#ffe4e6"))) },

    { min: 50, name: "Royal", rarity: "Epic", colors: ["#6d28d9", "#f5d0fe", "#f59e0b", "#6d28d9"], w: 4.8, hl: 1, glow: "#c084fc",
      front: id => `<circle cx="50" cy="50" r="42.6" fill="none" stroke="url(#${id}c)" stroke-width=".9" opacity=".85"/>` +
        N(3, i => R(90 + i * 90, dia(50, 3, 4.6, `url(#${id}c)`, "#fff"))) +
        N(4, i => R(45 + i * 90, pearl(50, 3, 1.5, "#fff"))) + crown(id) },

    { min: 65, name: "Frost", rarity: "Epic", colors: ["#0891b2", "#ecfeff", "#38bdf8"], w: 4, hl: 1, glow: "#67e8f9",
      back: id => N(12, i => R(i * 30,
        `<path d="M45.5 4 L50 -16 L54.5 4Z" fill="url(#${id}g)" stroke="#fff" stroke-width=".5" stroke-linejoin="round"/>
         <path d="M50 3 L50 -11" stroke="#fff" stroke-opacity=".6" stroke-width=".4"/>`) +
        R(i * 30 + 15, `<path d="M47.2 4 L50 -7 L52.8 4Z" fill="url(#${id}g)" stroke="#fff" stroke-width=".4" stroke-linejoin="round"/>`)),
      front: () => star(10, 22, 4.5, 0) + star(92, 30, 3.8, .7) + star(82, 92, 4.2, 1.3) + star(14, 82, 3.4, 1.8) },

    { min: 80, name: "Fire", rarity: "Legendary", colors: ["#7f1d1d", "#ff7a00", "#ffd400", "#ff7a00", "#7f1d1d"], w: 4.6, hl: 0, glow: "#ff6a00",
      defs: id => `<linearGradient id="${id}f" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#b91c1c"/><stop offset=".5" stop-color="#ff6a00"/><stop offset="1" stop-color="#ffd400"/></linearGradient>`,
      back: id => N(18, i => R(i * 20,
        `<path d="${FA}" fill="url(#${id}f)"><animate attributeName="d" values="${FA};${FB};${FA}" dur="${(0.7 + (i % 4) * 0.12).toFixed(2)}s" begin="-${(i * 0.17).toFixed(2)}s" repeatCount="indefinite"/></path>
         <path d="${FA}" transform="translate(50 6) scale(.5 .62) translate(-50 -6)" fill="#fff0a0"><animate attributeName="d" values="${FA};${FB};${FA}" dur="${(0.6 + (i % 3) * 0.1).toFixed(2)}s" begin="-${(i * 0.11).toFixed(2)}s" repeatCount="indefinite"/></path>`)),
      front: () => N(6, i =>
        `<circle cx="${18 + i * 13}" cy="20" r="1.1" fill="#ffd36b">
          <animate attributeName="cy" values="26;-18" dur="${(1.6 + i * 0.3).toFixed(1)}s" begin="-${(i * 0.4).toFixed(1)}s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="1;0" dur="${(1.6 + i * 0.3).toFixed(1)}s" begin="-${(i * 0.4).toFixed(1)}s" repeatCount="indefinite"/></circle>`) },

    { min: 100, name: "Mythic", rarity: "Mythic", colors: ["#ff2d75", "#a855f7", "#22d3ee", "#ff2d75"], w: 5, hl: 1, glow: "#c084fc", spin: 7,
      back: id => wings(`url(#${id}g)`),
      front: id => `<g>${N(3, i => R(i * 120, pearl(50, 3, 2, "#fff")))}
          <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="9s" repeatCount="indefinite"/></g>` +
        N(4, i => R(i * 90, dia(50, 3, 4, "#fff", "#c084fc"))) },

    { min: 150, name: "Legendary", rarity: "Ultimate", colors: ["#ff0050", "#ffd400", "#00e5ff", "#a855f7", "#ff0050"], w: 5.4, hl: 1, glow: "#ffd400", spin: 4,
      defs: id => `<linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset=".6" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>
        <radialGradient id="${id}r"><stop offset=".72" stop-color="#ffd400" stop-opacity="0"/><stop offset=".9" stop-color="#ffd400" stop-opacity=".5"/><stop offset="1" stop-color="#ff0050" stop-opacity="0"/></radialGradient>`,
      back: id => `<circle cx="50" cy="50" r="56" fill="url(#${id}r)"><animate attributeName="r" values="52;60;52" dur="2.6s" repeatCount="indefinite"/></circle>` + wings(`url(#${id}w)`),
      front: id => N(3, i => R(90 + i * 90, dia(50, 3, 5, `url(#${id}c)`, "#fff"))) +
        `<g>${N(4, i => R(i * 90 + 45, pearl(50, 3, 1.6, "#fff")))}
          <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="10s" repeatCount="indefinite"/></g>` +
        crown(id) + star(6, 14, 5, 0) + star(94, 22, 4.5, .6) + star(92, 90, 5, 1.2) + star(8, 88, 4.5, 1.8) }
  ];

  let counter = 0;
  function tierIndex(level) {
    level = Math.max(0, parseInt(level) || 0);
    let t = 0;
    TIERS.forEach((x, i) => { if (level >= x.min) t = i; });
    return t;
  }
  function tier(level) { const i = tierIndex(level); return Object.assign({ index: i }, TIERS[i]); }
  function next(level) { const i = tierIndex(level) + 1; return TIERS[i] ? Object.assign({ index: i }, TIERS[i]) : null; }

  function svg(level) {
    const t = tierIndex(level), T = TIERS[t], id = "af" + (++counter);
    const stops = T.colors.map((c, i) =>
      `<stop offset="${Math.round(i * 100 / (T.colors.length - 1))}%" stop-color="${c}"/>`).join("");
    const spin = T.spin
      ? `<animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="${T.spin}s" repeatCount="indefinite"/>` : "";
    const hl = T.hl ? `<circle cx="50" cy="50" r="${(47 - T.w / 2 - 0.7).toFixed(2)}" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width=".6"/>` : "";
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="${T.glow ? `filter:drop-shadow(0 0 4px ${T.glow});` : ""}">
      <defs>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient>
        <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
        ${T.defs ? T.defs(id) : ""}
      </defs>
      ${T.back ? T.back(id) : ""}
      <g>${spin}<circle cx="50" cy="50" r="47" fill="none" stroke="url(#${id}g)" stroke-width="${T.w}"/></g>
      ${hl}
      ${T.front ? T.front(id) : ""}
    </svg>`;
  }

  if (!document.getElementById("af-style")) {
    const st = document.createElement("style");
    st.id = "af-style";
    st.textContent = `
      .af{position:relative;width:var(--s,48px);height:var(--s,48px);flex-shrink:0;display:inline-block}
      .af>img{position:absolute;inset:11%;width:78%;height:78%;border-radius:50%;object-fit:cover;background:#1c1c1e}
      .af>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
      .af .af-lv{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);font:800 10px/1 -apple-system,Roboto,sans-serif;
        color:#fff;padding:3px 8px;border-radius:9px;border:1.5px solid #09090b;white-space:nowrap;z-index:2;text-shadow:0 1px 2px rgba(0,0,0,.5)}`;
    document.head.appendChild(st);
  }

  function wrap(src, level, size, opts) {
    opts = opts || {};
    const T = tier(level);
    const badge = opts.badge
      ? `<span class="af-lv" style="background:linear-gradient(135deg,${T.colors[0]},${T.colors[Math.min(2, T.colors.length - 1)]})">Lv ${Math.max(0, parseInt(level) || 0)}</span>` : "";
    return `<div class="af" style="--s:${size || 48}px"><img src="${src}" alt="">${svg(level)}${badge}</div>`;
  }

  window.AvatarFrame = { TIERS, tier, next, svg, wrap };
})();