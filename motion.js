// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The bath fills, the pump is pressed, and the foam lifts the duck over the edge
  const fm = [...document.querySelectorAll(".fm")];
  function scene(p) {
    const w = part(p, 0.03, 0.34), y = 512 - w * 176, f = part(p, 0.32, 0.92), up = f * 128, on = p > 0.02 && p < 0.86;
    $("wa").setAttribute("y", y); $("jet").setAttribute("d", on ? `M382 196V${Math.min(y, 320)}` : "M382 -90V-90"); $("fo").setAttribute("transform", `translate(0 ${Math.min(318, y)})`);
    const k = [0.28, 0.5, 0.6].map((a) => Math.sin(part(p, a, a + 0.07) * Math.PI)), q = Math.max(...k); $("pump").setAttribute("transform", `translate(0 ${q * 20})`);
    const o = part(p, 0.12, 0.22), out = part(p, 0.68, 0.76); $("bot").setAttribute("transform", `translate(${214 - (1 - o) * 320 - out * 320} 168) rotate(${-8 * o})`);
    let dy = -200; [0.31, 0.53, 0.63].forEach((a) => { const t = part(p, a, a + 0.08); if (t > 0 && t < 1) dy = 40 + t * t * 270; }); $("dro").style.opacity = dy > 0 ? 1 : 0; $("jet").style.opacity = on ? 1 : 0; $("dro").setAttribute("transform", `translate(156 ${dy})`);
    fm.forEach((c, i) => { const s = part(f, i / fm.length * 0.8, i / fm.length * 0.8 + 0.22); c.style.transformBox = "fill-box"; c.style.transformOrigin = "center"; c.style.transform = `scale(${s})`; });
    $("duck").setAttribute("transform", `translate(${316 + Math.sin(p * 22) * 16} ${Math.min(y, 500) - 12 - up * 1.18}) rotate(${Math.sin(p * 30) * 7})`); $("spill").style.opacity = part(p, 0.8, 0.88); $("spill").setAttribute("transform", `translate(0 ${-20 + part(p, 0.8, 1) * 20})`);
  }
  const AT = [0, 0.25, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
