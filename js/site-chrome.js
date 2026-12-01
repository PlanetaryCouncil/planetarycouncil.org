/* Planetary Council site chrome — injects the shared header and footer.
   Usage: include /js/site-chrome.css and <script src="/js/site-chrome.js" defer></script>,
   plus empty <div id="pc-site-header"></div> and <div id="pc-site-footer"></div>.
   Optional: a [data-pc-footer-extra] element is moved into the footer. */
(function () {
  var RINGS =
    '<svg height="28" viewBox="0 0 200 200" width="28" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-width="4">' +
    '<circle cx="100" cy="100" r="34"></circle>' +
    '<circle cx="134" cy="100" r="34"></circle>' +
    '<circle cx="66" cy="100" r="34"></circle>' +
    '<circle cx="117" cy="70.6" r="34"></circle>' +
    '<circle cx="117" cy="129.4" r="34"></circle>' +
    '<circle cx="83" cy="70.6" r="34"></circle>' +
    '<circle cx="83" cy="129.4" r="34"></circle>' +
    '</g></svg>';

  var ICONS = {
    twitter:
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 0 1-2.825.775 4.958 4.958 0 0 0 2.163-2.723 9.99 9.99 0 0 1-3.127 1.195 4.916 4.916 0 0 0-8.384 4.482A13.944 13.944 0 0 1 1.64 3.162a4.916 4.916 0 0 0 1.523 6.558A4.903 4.903 0 0 1 .935 9.1v.061a4.917 4.917 0 0 0 3.946 4.818 4.935 4.935 0 0 1-2.224.084 4.918 4.918 0 0 0 4.588 3.416A9.868 9.868 0 0 1 0 19.514a13.943 13.943 0 0 0 7.548 2.212c9.057 0 14.01-7.503 14.01-14.01 0-.213-.005-.425-.014-.636a10.013 10.013 0 0 0 2.46-2.548z" fill="currentColor"></path></svg>',
    instagram:
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><rect fill="none" height="18" rx="5" stroke="currentColor" stroke-width="2" width="18" x="3" y="3"></rect><circle cx="12" cy="12" fill="none" r="4" stroke="currentColor" stroke-width="2"></circle><circle cx="17.2" cy="6.8" fill="currentColor" r="1.15"></circle></svg>',
    telegram:
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><circle cx="12" cy="12" fill="currentColor" r="12"></circle><path d="m5.1 11.5 13.1-5.1c.6-.2 1 .1.8.9l-2.2 10.4c-.2.7-.6.9-1.2.5l-3.4-2.5-1.6 1.6c-.2.2-.3.3-.6.3l.2-3.4 6.3-5.7c.3-.3-.1-.4-.4-.2l-7.8 4.9-3.3-1c-.7-.2-.7-.7.1-.7z" fill="#eef6ff"></path></svg>',
    github:
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.043-1.61-4.043-1.61-.546-1.386-1.333-1.755-1.333-1.755-1.09-.745.083-.729.083-.729 1.205.084 1.838 1.237 1.838 1.237 1.07 1.835 2.807 1.305 3.492.998.108-.776.418-1.305.762-1.605-2.665-.305-5.467-1.334-5.467-5.93 0-1.31.468-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.52 11.52 0 0 1 3-.405c1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.627-5.373-12-12-12" fill="currentColor"></path></svg>',
    email:
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><rect fill="none" height="16" rx="1.5" stroke="currentColor" stroke-width="2" width="20" x="2" y="4"></rect><path d="m3 6 7.7 6.5a2 2 0 0 0 2.6 0L21 6" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"></path></svg>',
    substack:
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path fill="currentColor" d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z"></path></svg>'
  };

  function social(label, href, icon, title) {
    return (
      '<a aria-label="' +
      label +
      '" href="' +
      href +
      '" rel="noopener" target="_blank" title="' +
      (title || label) +
      '">' +
      ICONS[icon] +
      "</a>"
    );
  }

  function headerHTML() {
    return (
      '<header class="pc-chrome-bar pc-bar" id="pc-chrome-header">' +
      '<div class="pc-chrome-inner pc-bar-inner">' +
      '<a class="pc-chrome-logo pc-logo" href="/">' +
      '<span class="pc-chrome-mark pc-logo-mark">' +
      RINGS +
      "</span>" +
      '<span class="pc-chrome-name pc-logo-name">Planetary Council</span>' +
      "</a>" +
      '<span class="pc-chrome-pillars pc-pillars">Peace · Justice · Climate</span>' +
      '<a class="pc-chrome-vote" href="/vote/">Vote</a>' +
      "</div></header>"
    );
  }

  function footerHTML() {
    return (
      '<footer class="pc-chrome-footer" id="pc-chrome-footer">' +
      '<nav aria-label="Social and contact links" class="pc-chrome-socials">' +
      social("Twitter", "https://twitter.com/PlanetCouncil", "twitter") +
      social("Instagram", "https://www.instagram.com/planetarycouncil/", "instagram") +
      social("Telegram", "https://t.me/PlanetaryCouncil", "telegram") +
      social("GitHub", "https://github.com/PlanetaryCouncil", "github") +
      social("Email Planetary Council", "mailto:PlanetaryCouncil@protonmail.com", "email", "PlanetaryCouncil@protonmail.com") +
      social("Substack", "https://planetarycouncil.substack.com", "substack", "Subscribe on Substack") +
      "</nav>" +
      '<p class="pc-chrome-subscribe"><a href="https://planetarycouncil.substack.com" rel="noopener" target="_blank">Subscribe on Substack</a></p>' +
      '<div class="pc-chrome-sig">' +
      "<span>No copyright. We are building in public. Everyone is team human.</span>" +
      '<span>This is an open invitation to join. <a href="/vote/">Vote</a></span>' +
      "</div>" +
      '<div class="pc-chrome-extra"></div>' +
      "</footer>"
    );
  }

  function mount() {
    var head = document.getElementById("pc-site-header");
    var foot = document.getElementById("pc-site-footer");
    if (head) head.innerHTML = headerHTML();
    if (foot) foot.innerHTML = footerHTML();
    var extra = document.querySelector("[data-pc-footer-extra]");
    var slot = document.querySelector("#pc-chrome-footer .pc-chrome-extra");
    if (extra && slot) {
      slot.appendChild(extra);
      extra.removeAttribute("hidden");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
