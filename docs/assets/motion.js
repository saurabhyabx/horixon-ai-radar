/* Horixon calm editorial motion (progressive enhancement via Motion ESM) */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduced) {
  let mod = null;
  const loadMotion = async () => {
    if (mod) return mod;
    try {
      mod = await import('https://cdn.jsdelivr.net/npm/motion@12/+esm');
      return mod;
    } catch {
      return null;
    }
  };

  const revealTargets = async (els, { y = 8, delayStep = 0.03, cap = 10 } = {}) => {
    const m = await loadMotion();
    if (!m?.animate || !els.length) return;
    const list = [...els].slice(0, cap);
    m.animate(
      list,
      { opacity: [0, 1], y: [y, 0] },
      { duration: 0.32, delay: m.stagger(delayStep), ease: [0.22, 1, 0.36, 1] }
    );
  };

  document.addEventListener('DOMContentLoaded', async () => {
    const m = await loadMotion();
    if (!m?.inView) return;
    const blocks = document.querySelectorAll('.lead-story, .paywall-gate, .auth-panel, .price');
    if (blocks.length) revealTargets(blocks, { y: 10, delayStep: 0.05, cap: 6 });

    document.querySelectorAll('.tpl, .inset-cta').forEach((el) => {
      m.inView(el, () => {
        m.animate(el, { opacity: [0.4, 1], y: [8, 0] }, { duration: 0.28, ease: [0.22, 1, 0.36, 1] });
      }, { amount: 0.2 });
    });
  });

  document.addEventListener('horixon:rendered', (e) => {
    const root = e.detail?.root || document;
    const items = root.querySelectorAll('.story, .lead-story');
    if (items.length) revealTargets(items, { y: 6, delayStep: 0.025, cap: 8 });
  });

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-star], .btn');
    if (!btn) return;
    const m = await loadMotion();
    if (!m?.animate) return;
    m.animate(btn, { scale: [0.97, 1] }, { duration: 0.18, ease: [0.22, 1, 0.36, 1] });
  });
}
