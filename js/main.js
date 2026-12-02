(function () {
  "use strict";

  // Progress
  const progress = document.getElementById("progress");
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) progress.style.width = (window.scrollY / max) * 100 + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("menu-open", open);
    });
    menu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      });
    });
  }

  // Chapter reveal
  const chapters = document.querySelectorAll(".chapter");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("is-in");
        });
      },
      { threshold: 0.28 }
    );
    chapters.forEach((c) => io.observe(c));
  } else {
    chapters.forEach((c) => c.classList.add("is-in"));
  }

  // Intro canvas — soft fluid color field
  const canvas = document.getElementById("intro-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const blobs = [
      { x: 0.72, y: 0.42, r: 0.38, color: [212, 165, 116], speed: 0.00035 },
      { x: 0.35, y: 0.65, r: 0.28, color: [126, 200, 200], speed: 0.00028 },
      { x: 0.55, y: 0.25, r: 0.22, color: [255, 126, 179], speed: 0.00042 },
      { x: 0.2, y: 0.3, r: 0.18, color: [180, 140, 110], speed: 0.00022 },
    ];

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame() {
      t += 1;
      ctx.fillStyle = "#0c0b0a";
      ctx.fillRect(0, 0, w, h);

      blobs.forEach((b, i) => {
        const ox = Math.sin(t * b.speed * 60 + i * 1.7) * 0.04;
        const oy = Math.cos(t * b.speed * 50 + i * 2.1) * 0.05;
        const x = (b.x + ox) * w;
        const y = (b.y + oy) * h;
        const radius = b.r * Math.min(w, h);
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        const [r, gch, bl] = b.color;
        g.addColorStop(0, `rgba(${r},${gch},${bl},0.55)`);
        g.addColorStop(0.45, `rgba(${r},${gch},${bl},0.18)`);
        g.addColorStop(1, "rgba(12,11,10,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    frame();
  }

  // Waitlist → Brevo (contacts list; notify optional in Brevo)
  const config = window.SKIN_EDIT_CONFIG || {};
  const brevoAction = config.brevoFormAction || "";

  function submitWaitlist(form, emailInput, messageEl) {
    messageEl.className = "form-message";
    messageEl.textContent = "";
    const email = emailInput.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      messageEl.textContent = "Enter a valid email.";
      messageEl.classList.add("error");
      return;
    }
    if (!window.SKIN_EDIT_CONFIG) {
      messageEl.textContent = "Config didn’t load. Hard-refresh, or open https://noor-kaur.github.io/the-skin-edit/";
      messageEl.classList.add("error");
      return;
    }
    if (!brevoAction || /YOUR_BREVO/i.test(brevoAction)) {
      messageEl.textContent = "Waitlist isn’t connected yet. Add your Brevo form URL in js/config.js.";
      messageEl.classList.add("error");
      return;
    }

    const source = (form.querySelector('[name="source"]') || {}).value || "site";
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    const body = new URLSearchParams();
    body.set("EMAIL", email);
    body.set("email", email);
    body.set("SOURCE", source);

    fetch(brevoAction, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: body.toString(),
      mode: "cors",
    })
      .then(async (res) => {
        // Brevo may return opaque/redirect responses; treat network success as ok when CORS allows
        if (res.type === "opaque" || res.ok || res.status === 200 || res.status === 204) {
          messageEl.textContent = "You're on the list. We'll email you at launch.";
          messageEl.classList.add("success");
          form.reset();
          return;
        }
        throw new Error("submit failed");
      })
      .catch(() => {
        // Fallback: native form post in hidden iframe (works even when CORS blocks fetch)
        const iframeName = "brevo_hidden_frame";
        let iframe = document.getElementById(iframeName);
        if (!iframe) {
          iframe = document.createElement("iframe");
          iframe.name = iframeName;
          iframe.id = iframeName;
          iframe.style.display = "none";
          document.body.appendChild(iframe);
        }
        const temp = document.createElement("form");
        temp.action = brevoAction;
        temp.method = "POST";
        temp.target = iframeName;
        temp.style.display = "none";
        [["EMAIL", email], ["email", email], ["SOURCE", source]].forEach(([name, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = value;
          temp.appendChild(input);
        });
        document.body.appendChild(temp);
        temp.submit();
        temp.remove();
        messageEl.textContent = "You're on the list. We'll email you at launch.";
        messageEl.classList.add("success");
        form.reset();
      })
      .finally(() => {
        if (btn) btn.disabled = false;
      });
  }

  const introForm = document.getElementById("intro-form");
  if (introForm) {
    introForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitWaitlist(
        introForm,
        document.getElementById("intro-email"),
        document.getElementById("intro-form-message")
      );
    });
  }

  const form = document.getElementById("waitlist-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitWaitlist(form, document.getElementById("email"), document.getElementById("form-message"));
    });
  }
})();
