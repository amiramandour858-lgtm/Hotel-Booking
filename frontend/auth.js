(() => {
  const nextTarget = new URLSearchParams(window.location.search).get("next");
  function getSafeNext() {
    if (!nextTarget) return "index.html";
    try {
      const target = new URL(nextTarget, window.location.href);
      const destination = target.pathname.split("/").pop();
      if (target.origin === window.location.origin && !["login.html", "register.html"].includes(destination)) {
        return target.href;
      }
    } catch {
      // Fall back to the home page for malformed return URLs.
    }
    return "index.html";
  }

  if (window.HotelBooking?.account) {
    window.location.replace(getSafeNext());
    return;
  }

  document.querySelectorAll(".auth-alt a").forEach((link) => {
    if (nextTarget) {
      const target = new URL(link.href);
      target.searchParams.set("next", nextTarget);
      link.href = target.href;
    }
  });

  document.querySelectorAll(".show-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
      btn.setAttribute("aria-pressed", String(show));
    });
  });

  const value = (id) => document.getElementById(id).value;

  // Each rule returns an error message, or "" when the field is fine
  const rules = {
    name: () =>
      value("name").trim().length >= 3
        ? ""
        : "Enter your full name (at least 3 letters).",
    email: () =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email").trim())
        ? ""
        : "Enter a valid email, like name@example.com.",
    phone: () =>
      /^01[0125]\d{8}$/.test(value("phone").trim())
        ? ""
        : "Enter an 11-digit Egyptian mobile number.",
    password: (isRegister) => {
      const p = value("password");
      if (!p) return "Enter your password.";
      if (isRegister && !(p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p)))
        return "Use 8+ characters with letters and numbers.";
      return "";
    },
    confirm: () =>
      value("confirm") && value("confirm") === value("password")
        ? ""
        : "Passwords don't match.",
    terms: () =>
      document.getElementById("terms").checked
        ? ""
        : "Please confirm the browser storage notice.",
  };

  const form = document.querySelector(".auth-panel form");
  const isRegister = form.id === "register-form";
  const message = form.querySelector(".form-message");

  function check(input) {
    const error = rules[input.id](isRegister);
    document.getElementById(`${input.id}-error`).textContent = error;
    input.setAttribute("aria-invalid", String(Boolean(error)));
    const wrap = input.closest(".input-wrap");
    if (wrap) wrap.classList.toggle("invalid", Boolean(error));
    return !error;
  }

  const inputs = [...form.querySelectorAll("input")];
  inputs.forEach((input) =>
    input.addEventListener("input", () => {
      message.textContent = "";
      if (input.getAttribute("aria-invalid") === "true") check(input);
      if (isRegister && input.id === "password" && value("confirm")) check(form.querySelector("#confirm"));
    }),
  );
  inputs.forEach((input) =>
    input.addEventListener("change", () => check(input)),
  );

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const bad = inputs.filter(input => !check(input));
    message.classList.toggle("is-error",bad.length > 0);
    if (bad.length) {
      message.textContent = "Please correct the highlighted fields.";
      bad[0].focus();
      return;
    }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const data = {email:value("email"),password:value("password")};
      if (isRegister) Object.assign(data,{name:value("name"),phone:value("phone")});
      const response = await fetch("/api/auth/"+(isRegister?"register":"login"),{
        method:"POST", headers:{"Content-Type":"application/json"},body:JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (isRegister) {
        location.replace("login.html"+(nextTarget?"?next="+encodeURIComponent(nextTarget):""));
      } else {
        location.replace(getSafeNext());
      }
    } catch(error) {
      message.classList.add("is-error");
      message.textContent = error.message;
      button.disabled = false;
    }
  });
})();
