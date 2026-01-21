function addRecommendation() {
  // Get the message of the new recommendation
  let recommendation = document.getElementById("new_recommendation");
  // If the user has left a recommendation, display a pop-up
  if (recommendation.value != null && recommendation.value.trim() != "") {
    console.log("New recommendation added");
    showPopup(true);

    // Create a new 'recommendation' element and set it's value to the user's message
    var element = document.createElement("div");
    element.setAttribute("class","recommendation");
    element.innerHTML = "\<span\>&#8220;\</span\>" + recommendation.value + "\<span\>&#8221;\</span\>";
    // Add this element to the end of the list of recommendations
    document.getElementById("all_recommendations").appendChild(element); 
    
    // Reset the value of the textarea
    recommendation.value = "";
  }
}

function showPopup(bool) {
  if (bool) {
    document.getElementById('popup').style.visibility = 'visible'
  } else {
    document.getElementById('popup').style.visibility = 'hidden'
  }
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.getElementById('nav-links');
  if (!toggle || !links) return;

  const close = () => {
    links.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.addEventListener('click', (e) => {
    const target = e.target;
    if (target && target.tagName === 'A') close();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) close();
  });
}

function initTiltCards() {
  if (prefersReducedMotion()) return;

  const items = Array.from(document.querySelectorAll('[data-tilt]'));
  for (const el of items) {
    if (el.classList.contains('cube')) continue;

    const strength = Number(el.getAttribute('data-tilt-strength')) || 12;
    let rafId = 0;

    const onMove = (ev) => {
      const rect = el.getBoundingClientRect();
      const px = (ev.clientX - rect.left) / rect.width;
      const py = (ev.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * strength;
      const rotateX = -(py - 0.5) * strength;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-1px)`;
      });
    };

    const reset = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.transform = '';
      });
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', reset);
    el.addEventListener('pointerdown', onMove);
  }
}

function initCube() {
  const cube = document.querySelector('.cube');
  const scene = document.querySelector('.cube-scene');
  if (!cube || !scene) return;

  const reduce = prefersReducedMotion();
  const baseX = -18;
  const baseY = 28;
  let tiltX = 0;
  let tiltY = 0;
  let last = 0;
  let spin = 0;

  const apply = () => {
    cube.style.transform = `rotateX(${(baseX + tiltX).toFixed(2)}deg) rotateY(${(baseY + spin + tiltY).toFixed(2)}deg)`;
  };

  const onMove = (ev) => {
    const rect = scene.getBoundingClientRect();
    const px = (ev.clientX - rect.left) / rect.width;
    const py = (ev.clientY - rect.top) / rect.height;
    tiltY = (px - 0.5) * 18;
    tiltX = -(py - 0.5) * 14;
    apply();
  };

  const onLeave = () => {
    tiltX = 0;
    tiltY = 0;
    apply();
  };

  scene.addEventListener('pointermove', onMove);
  scene.addEventListener('pointerleave', onLeave);

  if (reduce) {
    apply();
    return;
  }

  const tick = (t) => {
    if (!last) last = t;
    const dt = t - last;
    last = t;
    spin += dt * 0.03; // ~30deg/sec
    apply();
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

document.addEventListener('DOMContentLoaded', () => {
  initNavToggle();
  initTiltCards();
  initCube();
});
