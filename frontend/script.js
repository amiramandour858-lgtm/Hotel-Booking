(() => {
  const THEME_KEY = "hotelBookingTheme";
  const fileName = location.pathname.split("/").pop() || "index.html";
  const site = window.HotelBooking = window.HotelBooking || {};
  site.favoriteStorageKey = "hotelBookingFavorites";
  site.ready = fetch("/api/auth/me", {cache:"no-store"})
    .then(r=>r.json()).then(data=> {
      site.account = data.user || null;
      if (site.account) site.favoriteStorageKey += ":" + site.account.email;
      return site.account;
    }).catch(()=>null);
  window.HotelBooking.storage = {
    read(key, fallback) {
      try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
  };

  const body = document.body;
  const themeButton = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navLinks && fileName !== "management.html") {
    navLinks.insertAdjacentHTML("beforeend", '<li><a href="booking.html">Book</a></li>');
  }

  function setTheme(theme) {
    const isDark = theme === "dark";
    body.setAttribute("data-theme", isDark ? "dark" : "light");
    if (themeIcon) themeIcon.textContent = isDark ? "☀" : "☾";
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
    themeButton?.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch {
    // Keep the default theme when storage is unavailable.
  }
  setTheme(savedTheme);

  themeButton?.addEventListener("click", () => {
    const nextTheme = body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // Theme still changes for the current page when storage is unavailable.
    }
  });

  function closeMenu() {
    navLinks?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (menuToggle) menuToggle.textContent = "☰";
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks?.classList.toggle("open") || false;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
  });

  navLinks?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  site.ready.then(account => {
  if (account?.role === "admin" && fileName !== "management.html")
    navLinks?.insertAdjacentHTML("beforeend", '<li><a href="management.html">Manage</a></li>');
  if (account) {
    navLinks?.querySelectorAll(".nav-mobile-only").forEach((item) => item.remove());
    if (navLinks && !navLinks.querySelector('[data-account-link="favorites"]')) {
      const favoritesItem = document.createElement("li");
      favoritesItem.innerHTML = '<a href="favorites.html" data-account-link="favorites">Favorites</a>';
      navLinks.append(favoritesItem);
      const bookingsItem = document.createElement("li");
      if (fileName !== "management.html") bookingsItem.className = "nav-mobile-only";
      bookingsItem.innerHTML = '<a href="bookings.html" data-account-link="bookings">My bookings</a>';
      navLinks.append(bookingsItem);
      const logoutItem = document.createElement("li");
      logoutItem.className = "nav-mobile-only";
      logoutItem.innerHTML = '<a href="login.html" data-logout>Sign out</a>';
      navLinks.append(logoutItem);
    }

    const loginLink = document.querySelector(".nav-actions .login-btn");
    const registerLink = document.querySelector(".nav-actions .register-btn");
    if (loginLink && fileName !== "management.html") {
      loginLink.href = "bookings.html";
      loginLink.textContent = "My bookings";
      loginLink.setAttribute("aria-label", "View my bookings");
    }
    if (registerLink && fileName !== "management.html") {
      registerLink.href = "login.html";
      registerLink.textContent = "Sign out";
      registerLink.dataset.logout = "";
    }

    document.querySelectorAll('footer a[href="login.html"]').forEach((link) => {
      link.href = "bookings.html";
      link.textContent = "My bookings";
    });
    document.querySelectorAll('footer a[href="register.html"]').forEach((link) => {
      link.href = "favorites.html";
      link.textContent = "Favorites";
    });
  }

  document.querySelectorAll("[data-logout]").forEach(link => {
    link.addEventListener("click", async event => {
      event.preventDefault();
      try {
        const response = await fetch("/api/auth/logout",{method:"POST"});
        if (!response.ok) throw Error();
        location.replace("login.html");
      } catch { alert("Sign out failed. Please try again."); }
    });
  });
  });
  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();
})();
