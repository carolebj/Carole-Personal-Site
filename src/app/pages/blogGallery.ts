// The static preview bundles the same controller as the public reader.
export function mountGallery(root: HTMLElement) {
  const slides = root.querySelectorAll("figure");
  const dots = root.querySelectorAll<HTMLButtonElement>("[data-slide]");
  let current = 0;
  let start: Touch | undefined;
  function show(position: number) {
    current = (position + slides.length) % slides.length;
    slides.forEach((slide,i) => { slide.hidden = i !== current; });
    dots.forEach((dot,i) => dot.setAttribute("aria-current", String(i === current)));
  }
  function click(e: MouseEvent) {
    const button = e.target instanceof Element && e.target.closest("button");
    if (!button) return;
    if (button.dataset.slide !== undefined) show(Number(button.dataset.slide));
    else if (button.dataset.step) show(current + Number(button.dataset.step));
  }
  function key(e: KeyboardEvent) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    show(current + (e.key === "ArrowLeft" ? -1 : 1));
    if (dots.length && Array.from(dots).includes(e.target as HTMLButtonElement)) dots[current].focus();
  }
  function down(e: TouchEvent) { start = e.touches.length === 1 ? e.touches[0] : undefined; }
  function up(e: TouchEvent) {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) show(current + (dx < 0 ? 1 : -1));
    start = undefined;
  }
  show(0);
  root.addEventListener("click",click);
  root.addEventListener("keydown",key);
  root.addEventListener("touchstart",down,{passive:true});
  root.addEventListener("touchend",up);
  return () => {
    root.removeEventListener("click",click);
    root.removeEventListener("keydown",key);
    root.removeEventListener("touchstart",down);
    root.removeEventListener("touchend",up);
  };
}
