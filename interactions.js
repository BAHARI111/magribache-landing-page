"use strict";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const navLinks = [...document.querySelectorAll("nav a")];
const sections = navLinks.map(link => document.querySelector(link.hash));
const marker = document.querySelector(".nav-marker");
const nav = marker.parentElement;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const compactNav = matchMedia("(max-width: 700px)");
const menuToggle = document.querySelector(".menu-toggle");
const masthead = document.querySelector(".masthead");
const storyFrame = document.querySelector(".player");
let hoveredLink = null;
let hoverTimer = 0;

const explorer = document.querySelector("#explorer");
masthead.classList.add("interactive");
menuToggle.addEventListener("click", () => {
  clearTimeout(hoverTimer);
  explorer.showModal();
  menuToggle.setAttribute("aria-expanded", "true");
});
explorer.addEventListener("close", () => menuToggle.setAttribute("aria-expanded", "false"));
explorer.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  explorer.close();
  const destination = document.querySelector(link.hash);
  destination.tabIndex = -1;
  destination.focus({ preventScroll: true });
}));
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

function placeMarker(link) {
  marker.style.width = link.offsetWidth + "px";
  marker.style.height = link.offsetHeight + "px";
  marker.style.transform = "translate(" + link.offsetLeft + "px," + link.offsetTop + "px)";
}

function resetMarker() {
  clearTimeout(hoverTimer);
  hoveredLink = null;
  placeMarker(nav.querySelector("[aria-current]") || navLinks[0]);
}

navLinks.forEach(link => {
  link.addEventListener("pointerenter", event => {
    if (!finePointer.matches || compactNav.matches || event.pointerType === "touch") return;
    clearTimeout(hoverTimer);
    hoveredLink = link;
    placeMarker(link);
    hoverTimer = setTimeout(() => {
      if (!link.hasAttribute("aria-current")) document.querySelector(link.hash).scrollIntoView();
    }, 350);
  });
  link.addEventListener("pointerleave", resetMarker);
  link.addEventListener("focus", () => placeMarker(link));
  link.addEventListener("blur", resetMarker);
  link.addEventListener("pointermove", event => {
    if (motion.matches || !finePointer.matches) return;
    const bounds = link.getBoundingClientRect();
    marker.style.setProperty("--glint", ((event.clientX - bounds.left) / bounds.width * 100) + "%");
  });
  link.addEventListener("click", () => clearTimeout(hoverTimer));
});
new ResizeObserver(resetMarker).observe(nav);

function updateViewport() {
  const offset = window.scrollY;
  document.body.classList.toggle("scrolled", offset > 48);
  const active = sections.findLast(section => section.getBoundingClientRect().top <= 112) || hero;
  navLinks.forEach(link => {
    if (link.hash === "#" + active.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  const focused = nav.contains(document.activeElement) ? document.activeElement : null;
  placeMarker(hoveredLink || focused || nav.querySelector("[aria-current]"));
  if (compactNav.matches || motion.matches) return;
  const bounds = storyFrame.getBoundingClientRect();
  if (bounds.top < innerHeight && bounds.bottom > 0) {
    const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height);
    storyFrame.style.setProperty("--photo-scale", (1 + .055 * (1 - progress)).toFixed(4));
  }
}

let viewportFrame = 0;
function scheduleViewport() {
  if (viewportFrame) return;
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = 0;
    updateViewport();
  });
}
window.addEventListener("scroll", scheduleViewport, { passive: true });
window.addEventListener("resize", scheduleViewport);
updateViewport();

function animateIntro() {
  if (motion.matches) return;
  if (compactNav.matches) {
    document.querySelector("h1").animate(
      [{ transform: "translateY(5px)" }, { transform: "none" }],
      { duration: 260, easing: "ease-out" }
    );
    return;
  }
  let delay = 80;
  for (const line of document.querySelectorAll("h1 > *")) {
    const range = document.createRange();
    const length = line.textContent.length;
    const width = line.getBoundingClientRect().width;
    const frames = [{ clipPath: "inset(-10% 100% -18% -5%)", easing: "steps(1, end)" }];
    for (let end = 1; end <= length; end++) {
      range.setStart(line.firstChild, 0);
      range.setEnd(line.firstChild, end);
      const right = end === length ? -8 : 100 * (1 - range.getBoundingClientRect().width / width);
      frames.push({ clipPath: "inset(-10% " + right + "% -18% -5%)", easing: "steps(1, end)" });
    }
    line.animate(frames, { duration: length * 65, delay, fill: "backwards" });
    delay += length * 65;
  }
  document.querySelectorAll(".lead, .hero .action").forEach((node, i) => {
    node.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 430, delay: 320 + i * 130, fill: "backwards" });
  });
  document.querySelectorAll(".hero-features li").forEach((item, i) => {
    item.animate([{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "none" }],
      { duration: 350, delay: 480 + i * 75, fill: "backwards", easing: "ease-out" });
  });
}
animateIntro();

const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    reveal.unobserve(entry.target);
    if (motion.matches) return;
    const elements = entry.target.matches(".section-intro, .figures-grid")
      ? entry.target.children
      : [entry.target, ...entry.target.querySelectorAll("label:not([hidden]), .submit")];
    Array.from(elements).forEach((node, i) => node.animate(
      [{ transform: "translateY(16px)", opacity: .25 }, { transform: "none", opacity: 1 }],
      { duration: 460, delay: i * 45, fill: "backwards", easing: "cubic-bezier(.2,.7,.2,1)" }
    ));
  });
}, { threshold: .12 });
document.querySelectorAll(".section-intro, .quote, .figures-grid").forEach(node => reveal.observe(node));

const figuresGrid = document.querySelector(".figures-grid");
const countFigures = new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  if (motion.matches) return;
  const formatter = new Intl.NumberFormat("fr-FR");
  const counters = [...figuresGrid.querySelectorAll("dd")].map(item => {
    const node = item.firstChild;
    const original = node.textContent;
    const target = Number(original.replace(/\s/g, ""));
    return { node, original, target, grouped: /\d\s\d/.test(original) };
  });
  const start = performance.now();
  function advance(now) {
    const progress = motion.matches ? 1 : Math.min(1, (now - start) / 1100);
    for (const { node, original, target, grouped } of counters) {
      const value = Math.round(target * (1 - (1 - progress) ** 3));
      node.textContent = progress === 1 ? original : grouped ? formatter.format(value) : String(value);
    }
    if (progress < 1) requestAnimationFrame(advance);
  }
  advance(start);
}, { threshold: .25 });
countFigures.observe(figuresGrid);

const quote = document.querySelector(".quote");
const resetTilt = () => {
  quote.style.removeProperty("--tilt-x");
  quote.style.removeProperty("--tilt-y");
};
quote.addEventListener("pointermove", event => {
  if (!finePointer.matches || motion.matches || event.pointerType === "touch" || quote.matches(":focus-within")) return;
  const bounds = quote.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  quote.style.setProperty("--tilt-x", (-y * 4).toFixed(2) + "deg");
  quote.style.setProperty("--tilt-y", (x * 5).toFixed(2) + "deg");
});
quote.addEventListener("pointerleave", resetTilt);
quote.addEventListener("focusin", resetTilt);

const player = document.querySelector(".player");
const slides = [...player.querySelectorAll(".slide")];
const timeline = player.querySelector(".timeline");
const count = player.querySelector(".count");
const bars = slides.map((slide, position) => {
  const choice = document.createElement("button");
  choice.type = "button";
  choice.setAttribute("aria-label", slide.querySelector("h3").textContent);
  choice.setAttribute("aria-pressed", String(position === 0));
  choice.addEventListener("click", () => selectSlide(position));
  const track = document.createElement("span");
  const fill = document.createElement("b");
  track.append(fill);
  choice.append(track);
  timeline.append(choice);
  return fill;
});
const viewer = document.querySelector("#photo-view");
function renderViewer() {
  const slide = slides[index];
  const photo = slide.querySelector("img");
  const full = viewer.querySelector(".full-photo");
  full.src = photo.dataset.original;
  full.onerror = () => { full.onerror = null; full.src = photo.src; };
  full.alt = photo.alt;
  viewer.querySelector("h2").textContent = slide.querySelector("h3").textContent;
  viewer.querySelector(".view-controls span").textContent = count.textContent;
}
player.querySelector(".enlarge").addEventListener("click", () => {
  renderViewer();
  viewer.showModal();
  updatePlayback();
});
viewer.addEventListener("close", updatePlayback);
explorer.addEventListener("toggle", updatePlayback);
viewer.querySelectorAll("[data-step]").forEach(button => button.addEventListener("click", () => selectSlide(index + Number(button.dataset.step))));
viewer.addEventListener("keydown", event => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  selectSlide(index + (event.key === "ArrowRight" ? 1 : -1));
});

const duration = 5000;
let index = 0;
let elapsed = 0;
let lastTick = 0;
let ticker = 0;
let visible = false;

function selectSlide(requested) {
  index = (requested + slides.length) % slides.length;
  elapsed = 0;
  lastTick = performance.now();
  slides.forEach((slide, i) => {
    slide.classList.toggle("current", i === index);
    slide.setAttribute("aria-hidden", String(i !== index));
    timeline.children[i].setAttribute("aria-pressed", String(i === index));
    bars[i].style.transform = i < index ? "scaleX(1)" : "scaleX(0)";
  });
  count.textContent = String(index + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
  if (viewer.open) renderViewer();
}

function tick(now) {
  elapsed += now - lastTick;
  lastTick = now;
  if (elapsed >= duration) selectSlide(index + 1);
  bars[index].style.transform = "scaleX(" + elapsed / duration + ")";
  ticker = requestAnimationFrame(tick);
}

function updatePlayback() {
  cancelAnimationFrame(ticker);
  if (visible && !motion.matches && !document.hidden && !viewer.open && !explorer.open) {
    lastTick = performance.now();
    ticker = requestAnimationFrame(tick);
  }
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
}, { threshold: 0 }).observe(player);
player.querySelector(".previous").addEventListener("click", () => selectSlide(index - 1));
player.querySelector(".next").addEventListener("click", () => selectSlide(index + 1));
player.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  selectSlide(index + (event.key === "ArrowLeft" ? -1 : 1));
});
let touchStart;
player.addEventListener("touchstart", event => {
  touchStart = event.touches[0];
}, { passive: true });
player.addEventListener("touchend", event => {
  if (!touchStart) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX;
  const dy = end.clientY - touchStart.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) selectSlide(index + (dx < 0 ? 1 : -1));
  touchStart = null;
}, { passive: true });
document.addEventListener("visibilitychange", updatePlayback);
motion.addEventListener("change", () => {
  if (motion.matches) document.getAnimations().forEach(animation => animation.finish());
  updatePlayback();
});
updatePlayback();

const form = document.querySelector("form");
const completion = document.querySelector(".completion");
const completionLabel = document.querySelector("#completion-label");
const requiredFields = [...form.querySelectorAll("[required]")];

function updateCompletion() {
  const filled = requiredFields.filter(field => field.value.trim() && field.validity.valid).length;
  completion.max = requiredFields.length;
  completion.value = filled;
  completionLabel.textContent = filled + " / " + requiredFields.length + " champs obligatoires";
}

form.addEventListener("input", updateCompletion);
form.addEventListener("change", updateCompletion);
window.addEventListener("pageshow", updateCompletion);
updateCompletion();
const submit = form.querySelector(".submit");
const status = form.querySelector(".status");
form.addEventListener("submit", event => {
  if (submit.disabled || form.elements.site_web.value) {
    event.preventDefault();
    return;
  }
  submit.disabled = true;
  status.textContent = "Envoi de votre demande en cours…";
});
window.addEventListener("pageshow", () => {
  submit.disabled = false;
  status.textContent = "";
});

const heroPhotos = [...hero.querySelectorAll(".landscape img")];
let heroIndex = 0;
let heroVisible = false;
let heroTimer;

function loadHeroPhoto(photo) {
  if (!photo.dataset.src) return;
  const source = photo.parentElement.querySelector("source");
  source.srcset = source.dataset.srcset;
  photo.src = photo.dataset.src;
  delete photo.dataset.src;
}

function scheduleHero() {
  clearTimeout(heroTimer);
  if (!heroVisible || document.hidden || motion.matches || explorer.open || viewer.open) return;
  const next = (heroIndex + 1) % heroPhotos.length;
  const photo = heroPhotos[next];
  heroTimer = setTimeout(() => {
    loadHeroPhoto(photo);
    heroTimer = setTimeout(async () => {
      try {
        await photo.decode();
      } catch {
        return;
      }
      if (!heroVisible || document.hidden || motion.matches || explorer.open || viewer.open || heroIndex === next) return;
      heroPhotos[heroIndex].classList.remove("active");
      photo.classList.add("active");
      heroIndex = next;
      scheduleHero();
    }, 2200);
  }, 2800);
}

new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  scheduleHero();
}).observe(hero);
document.addEventListener("visibilitychange", scheduleHero);
motion.addEventListener("change", scheduleHero);
explorer.addEventListener("toggle", scheduleHero);
viewer.addEventListener("toggle", scheduleHero);

menuToggle.addEventListener("pointerenter", () => {
  hoveredLink = menuToggle;
  placeMarker(menuToggle);
});
menuToggle.addEventListener("pointerleave", resetMarker);
menuToggle.addEventListener("focus", () => placeMarker(menuToggle));
menuToggle.addEventListener("blur", resetMarker);
