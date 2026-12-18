(function () {
  "use strict";

  /* ---------- Derive everything from data.js ---------- */
  const ALL = [];                       // unique members in order of first appearance
  ERAS.forEach(e => e.members.forEach(m => { if (!ALL.includes(m)) ALL.push(m); }));

  const lastEra = ERAS[ERAS.length - 1];
  const founders = ERAS[0].members;
  const leaderNames = new Set();
  LEADERS.forEach(l => { leaderNames.add(l.name); if (l.sub) leaderNames.add(l.sub.name); });

  const isCurrent = n => lastEra.members.includes(n);
  const erasOf = n => ERAS.filter(e => e.members.includes(n));
  const firstEra = n => erasOf(n)[0];

  const PALETTE = ["#f2b45a", "#5ad1c3", "#f08a7c", "#a99bf5", "#7fc4ff", "#e8d26b", "#9be08a", "#f59ac4"];
  const colorOf = n => PALETTE[ALL.indexOf(n) % PALETTE.length];
  const $ = id => document.getElementById(id);

  const avatar = (n, big) =>
    `<div class="avatar${big ? " big" : ""}" style="background:${colorOf(n)}">${n[0]}</div>`;

  /* ---------- Stats ---------- */
  $("stats").innerHTML = [
    [ALL.length, "All-time members"],
    [lastEra.members.length, "In the Hub now"],
    [ERAS.length, "Eras"],
    [leaderNames.size, "Leaders"]
  ].map(s => `<div class="stat"><b data-n="${s[0]}">0</b><span>${s[1]}</span></div>`).join("");

  document.querySelectorAll(".stat b").forEach(el => {
    const target = +el.dataset.n; let i = 0;
    const t = setInterval(() => {
      i++; el.textContent = i;
      if (i >= target) clearInterval(t);
    }, 70);
  });

  /* ---------- Growth bars ---------- */
  const max = Math.max(...ERAS.map(e => e.members.length));
  $("growth").innerHTML = ERAS.map(e => `
    <div class="bar-col">
      <div class="bar-num">${e.members.length}</div>
      <div class="bar" data-h="${(e.members.length / max) * 100}"></div>
      <div class="bar-lbl">${e.short}</div>
    </div>`).join("");

  /* ---------- Timeline ---------- */
  $("timelineList").innerHTML = ERAS.map((e, i) => {
    const prev = ERAS[i - 1];
    const joined = prev ? e.members.filter(m => !prev.members.includes(m)) : [];
    const left = prev ? prev.members.filter(m => !e.members.includes(m)) : [];
    const chips = e.members.map(m => `
      <button class="name${joined.includes(m) ? " new" : ""}" data-member="${m}">
        <span class="dot" style="background:${colorOf(m)}">${m[0]}</span>${m}${joined.includes(m) ? "<sup>NEW</sup>" : ""}
      </button>`).join("");
    const leftChips = left.map(m => `
      <button class="name left" data-member="${m}">
        <span class="dot" style="background:${colorOf(m)}">${m[0]}</span>${m}<sup>LEFT</sup>
      </button>`).join("");
    const leftBlock = !prev ? "" : left.length
      ? `<div class="left-row"><p class="left-lbl">Left the group (${left.length})</p><div class="names">${leftChips}</div></div>`
      : `<p class="left-none">Nobody left in this era</p>`;
    return `
      <article class="era reveal">
        <div class="era-top">
          <h3>${e.title}</h3>
          <span class="era-date">${e.label}</span>
        </div>
        <p class="era-blurb">${e.blurb}</p>
        <p class="era-leader">Leader: <b>${e.leader}</b> · ${e.members.length} members</p>
        <div class="names">${chips}</div>
        ${leftBlock}
      </article>`;
  }).join("") +
  `<p class="legend reveal"><span><i>NEW</i> = joined in that era</span><span><i class="red">LEFT</i> = left before that era</span></p>`;

  /* ---------- Leaders ---------- */
  $("leadersList").innerHTML = LEADERS.map(l => `
    <div class="leader reveal${l.current ? " current" : ""}">
      ${l.current ? '<span class="live">Current</span>' : ""}
      <div class="crown">👑</div>
      <h3>${l.name}</h3>
      <div class="period">${l.period}</div>
      <p>${l.note}</p>
      ${l.sub ? `<div class="sub"><b>${l.sub.name}</b> · ${l.sub.period}<br>${l.sub.note}</div>` : ""}
    </div>`).join("");

  /* ---------- Members grid ---------- */
  const badgesFor = n => {
    const b = [];
    if (leaderNames.has(n)) b.push('<span class="badge leader">Leader</span>');
    if (founders.includes(n)) b.push('<span class="badge founder">Founder</span>');
    if (isCurrent(n)) b.push('<span class="badge current">Current</span>');
    return b.join("");
  };

  const filters = {
    all: () => true,
    current: isCurrent,
    former: n => !isCurrent(n),
    leader: n => leaderNames.has(n),
    founder: n => founders.includes(n)
  };

  function renderGrid(f) {
    $("memberGrid").innerHTML = ALL.filter(filters[f]).map(n => `
      <button class="card" data-member="${n}">
        ${avatar(n)}
        <h4>${n}</h4>
        <small>Joined in ${firstEra(n).short === "Foundation" ? "the Foundation" : firstEra(n).label.split(" – ")[0]}</small>
        ${isCurrent(n) ? "" : `<small class="gone">Left after ${erasOf(n).slice(-1)[0].label}</small>`}
        <div class="badges">${badgesFor(n)}</div>
      </button>`).join("");
  }
  renderGrid("all");

  $("filters").addEventListener("click", ev => {
    const c = ev.target.closest(".chip");
    if (!c) return;
    document.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x === c));
    renderGrid(c.dataset.filter);
  });

  /* ---------- Modal ---------- */
  const modal = $("modal");
  function openMember(n) {
    const mine = erasOf(n);
    $("mAvatar").outerHTML = avatar(n, true).replace('class="avatar big"', 'class="avatar big" id="mAvatar"');
    $("mName").textContent = n;
    $("mBadges").innerHTML = badgesFor(n);
    const roles = [];
    LEADERS.forEach(l => {
      if (l.name === n) roles.push(`led The Hub (${l.period})`);
      if (l.sub && l.sub.name === n) roles.push(`led The Hub in ${l.sub.period}`);
    });
    $("mSummary").textContent =
      `${n} has been part of ${mine.length} of ${ERAS.length} eras` +
      (isCurrent(n) ? " and is still in The Hub." : `. Left The Hub after ${mine.slice(-1)[0].label}.`) +
      (roles.length ? ` ${n} ${roles.join(" and ")}.` : "");
    $("mJourney").innerHTML = ERAS.map(e => {
      const inn = e.members.includes(n);
      return `<li class="${inn ? "in" : ""}">${e.label}<em>${inn ? "Member" : "Not in the group"}</em></li>`;
    }).join("");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  document.addEventListener("click", ev => {
    const m = ev.target.closest("[data-member]");
    if (m) return openMember(m.dataset.member);
    if (ev.target.closest("[data-close]")) closeModal();
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") closeModal(); });

  /* ---------- Nav + reveal + bars ---------- */
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* ---------- Secret: tap the monkey in the corner ---------- */
  const secret = $("secretLogo");
  if (secret) secret.addEventListener("click", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    if (window.HubGame) window.HubGame.open();
  });

  const growth = $("growth");
  const gio = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    growth.querySelectorAll(".bar").forEach((b, i) =>
      setTimeout(() => (b.style.height = b.dataset.h + "%"), i * 140));
    gio.disconnect();
  }, { threshold: 0.3 });
  gio.observe(growth);
})();
