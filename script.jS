// script.js — splash shown once, skippable by user, removed after animation
document.addEventListener("DOMContentLoaded", () => {
  // Contact form handling (keeps your existing logic)
  const form = document.getElementById("contactForm");
  const response = document.getElementById("formResponse");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const message = document.getElementById("message").value.trim();

      if (name === "" || email === "" || message === "") {
        response.style.color = "yellow";
        response.textContent = "⚠️ Please fill all fields.";
        return;
      }

      const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
      if (!email.match(emailPattern)) {
        response.style.color = "yellow";
        response.textContent = "⚠️ Please enter a valid email.";
        return;
      }

      const data = { name, email, message };

      fetch("https://script.google.com/macros/s/AKfycbzRNtovhePxzsli2CoQEInD4mrLkKH6S2YczFmid7S0FIjd-m5qwO0VNncBGFjWoGJM/exec", {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" }
      })
      .then(() => {
        response.style.color = "lightgreen";
        response.textContent = "✅ Thank you, " + name + "! Your message was saved.";
        form.reset();
      })
      .catch(err => {
        response.style.color = "red";
        response.textContent = "❌ Error: " + err.message;
      });
    });
  }

  // --- Splash logic: show once at load, hide after timeout or on user interaction ---
  const splash = document.getElementById("splash");
  const main = document.getElementById("mainContent");
  if (!splash || !main) return;

  // ensure initial state: splash visible, main hidden
  splash.style.display = "";          // clear any inline style
  splash.classList.remove("hidden");  // visible class state
  main.classList.remove("visible");   // ensure main starts hidden (CSS controls opacity)

  let hidden = false;

  function finalizeHide() {
    // after hiding animation, remove the splash element so it can't block anything
    try {
      // hide visually already done by .hidden; after transition set display none
      splash.style.display = "none";
    } catch (e) { /* noop */ }
    // ensure main is visible
    main.classList.add("visible");
    hidden = true;
    // remove listeners to save resources
    removeSkipListeners();
  }

  function hideSplash() {
    if (hidden) return;
    // start animation
    splash.classList.add("hidden");
    // ensure main is preparing to be visible
    main.classList.add("visible");

    // wait for transition end (opacity) before removing from layout
    const onTransition = (evt) => {
      if (evt.propertyName === 'opacity') {
        splash.removeEventListener('transitionend', onTransition);
        finalizeHide();
      }
    };
    splash.addEventListener('transitionend', onTransition);

    // fallback: if transitionend doesn't fire, remove after 900ms
    setTimeout(() => {
      if (!hidden) finalizeHide();
    }, 900);
  }

  // allow users to skip early with any of these interactions
  const wheelHandler = (e) => { if (e.deltaY > 0) hideSplash(); };
  const touchStartHandler = () => { /* just note start */ };
  const touchMoveHandler = () => { hideSplash(); }; // any touchmove will skip
  const keyHandler = (e) => { if (["ArrowDown","PageDown"," "].includes(e.key)) hideSplash(); };
  const clickHandler = () => { hideSplash(); };

  function addSkipListeners() {
    window.addEventListener('wheel', wheelHandler, { passive: true });
    window.addEventListener('touchstart', touchStartHandler, { passive: true });
    window.addEventListener('touchmove', touchMoveHandler, { passive: true });
    window.addEventListener('keydown', keyHandler, { passive: true });
    document.addEventListener('click', clickHandler, { passive: true });
  }

  function removeSkipListeners() {
    window.removeEventListener('wheel', wheelHandler);
    window.removeEventListener('touchstart', touchStartHandler);
    window.removeEventListener('touchmove', touchMoveHandler);
    window.removeEventListener('keydown', keyHandler);
    document.removeEventListener('click', clickHandler);
  }

  // add listeners so user can skip immediately
  addSkipListeners();

  // auto-hide after 2500ms (adjust as desired)
  const autoHideTimer = setTimeout(() => {
    hideSplash();
  }, 2500);
});
