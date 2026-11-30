/**
 * Touch screens never show `title` tooltips (glossary entries, tracker hints), so a long press shows the nearest
 * element's title in a bubble instead; the next tap anywhere closes it.
 */
export function showTitlesOnLongPress(): void {
  if (!matchMedia("(pointer: coarse)").matches) return;
  let bubble: HTMLDivElement | null = null;
  const close = () => {
    bubble?.remove();
    bubble = null;
  };
  // A long press fires contextmenu on Android.
  document.addEventListener("contextmenu", (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>("[title]");
    if (!el?.title) return;
    e.preventDefault();
    close();
    bubble = document.createElement("div");
    bubble.className = "touch-title";
    bubble.setAttribute("role", "tooltip");
    bubble.textContent = el.title;
    document.body.append(bubble);
    const r = el.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left), innerWidth - bubble.offsetWidth - 8);
    const top = r.bottom + 6 + bubble.offsetHeight > innerHeight ? r.top - bubble.offsetHeight - 6 : r.bottom + 6;
    bubble.style.left = `${left}px`;
    bubble.style.top = `${Math.max(8, top)}px`;
  });
  document.addEventListener("pointerdown", close, true);
}
