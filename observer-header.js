
/* observer-header.js — edit this file to update the masthead & nav on every page */
(function(){
  // ── CSS ──
  var css = `
    :root {
      --ink:#1a1a1a; --ink-light:#444; --accent:#b5161b; --accent-light:#f5e8e8;
      --paper:#faf8f4; --paper-dark:#f0ece4; --rule:#c8b97a; --border:#d4c9b8; --muted:#555;
    }
    *{box-sizing:border-box;}
    html,body{margin:0;padding:0;max-width:100%;}
    /* Base resets use :where() (zero specificity): this sheet loads after each page's own <style>,
       so a page's body / a / h1-h3 / p rules must still win. Pages without their own rule get these. */
    :where(body){background:var(--paper);color:var(--ink);font-family:'Source Serif 4',Georgia,serif;line-height:1.6;-webkit-font-smoothing:antialiased;}
    :where(a){color:inherit;text-decoration:none;}
    /* ...but the header/drawer/footer keep the header's own typography and plain links whatever the page sets */
    :where(.obs-masthead,.obs-drawer,.obs-footer){color:var(--ink);font-family:'Source Serif 4',Georgia,serif;line-height:1.6;}
    :where(.obs-masthead,.obs-drawer,.obs-footer) a{color:inherit;text-decoration:none;}
    :where(h1,h2,h3){font-family:'Libre Baskerville',Georgia,serif;margin:0;}
    :where(p){margin:0;}
    a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:3px;}
    @media(prefers-reduced-motion:reduce){*{transition:none!important;}}
    [data-fr]{display:none;}
    html.lang-fr [data-en]{display:none;}
    html.lang-fr [data-fr]{display:inline;}

    /* ── MASTHEAD ── */
    .obs-masthead{
      border-top:5px solid var(--line, var(--ink));
      padding:28px 24px 22px;
      text-align:center;
      background:var(--paper);
      position:relative;
    }
    .obs-masthead-inner{
      max-width:1100px; margin:0 auto; position:relative;
    }
    .obs-rule-double{
      width:100%; max-width:640px; height:3px;
      border-top:1px solid var(--line, var(--ink)); border-bottom:1px solid var(--line, var(--ink));
      margin:0 auto 20px;
    }
    .obs-flag{
      font-family:'Libre Baskerville',serif; font-size:11.5px; letter-spacing:.26em;
      text-transform:uppercase; color:var(--muted); margin-bottom:8px;
    }
    .obs-name{
      font-family:'Libre Baskerville',serif; font-weight:700;
      font-size:clamp(32px,6vw,60px); letter-spacing:.03em; line-height:1.05;
      color:var(--ink); display:inline-block; text-decoration:none;
      max-width:100%;
      transition:color .15s;
    }
    .obs-name:hover{color:var(--accent);}
    .obs-tagline{
      font-size:11.5px; letter-spacing:.18em; text-transform:uppercase;
      color:var(--muted); margin-top:8px; font-style:italic;
    }
    .obs-rule-bottom{
      width:100%; max-width:640px; height:1px;
      background:var(--line, var(--ink)); margin:18px auto 0;
    }

    /* ── HAMBURGER ── */
    .obs-hamburger{
      position:absolute; right:0; top:50%; transform:translateY(-50%);
      background:none; border:none; cursor:pointer; padding:8px;
      display:flex; flex-direction:column; gap:5px; z-index:200;
    }
    .obs-hamburger span{
      display:block; width:24px; height:2px; background:var(--ink);
      transition:transform .2s, opacity .2s;
    }
    .obs-hamburger[aria-expanded=true] span:nth-child(1){transform:translateY(7px) rotate(45deg);}
    .obs-hamburger[aria-expanded=true] span:nth-child(2){opacity:0;}
    .obs-hamburger[aria-expanded=true] span:nth-child(3){transform:translateY(-7px) rotate(-45deg);}

    /* ── MASTHEAD CONTROLS ──
       The theme toggle sits alone at the LEFT; the right edge belongs to the
       hamburger. Language used to share this corner, but a bilingual paper's
       language choice is not a minor control — it now has its own centred bar
       under the masthead rule (.obs-langbar) with the languages named in full. */
    .obs-controls{
      position:absolute; left:0; top:50%; transform:translateY(-50%);
      display:flex; align-items:center; gap:8px; z-index:210;
    }

    /* ── LANG BAR (centred, under the masthead) ── */
    .obs-langbar{
      display:flex; justify-content:center; margin-top:12px;
    }
    .obs-langbar{align-items:center; gap:10px;}
    .obs-hist{
      display:inline-flex; align-items:center; justify-content:center;
      width:30px; height:22px; padding:0; cursor:pointer;
      border:1px solid var(--control-line, var(--ink)); background:var(--paper); color:var(--ink);
      transition:background .15s,color .15s;
    }
    .obs-hist:hover{background:var(--paper-dark);}
    .obs-hist svg{width:14px;height:14px;display:block;}
    .obs-lang{
      display:inline-flex; border:1px solid var(--control-line, var(--ink)); overflow:hidden;
    }
    .obs-lang button{
      font-family:'Libre Baskerville',serif; font-weight:700; font-size:11px;
      letter-spacing:.06em;
      color:var(--ink); background:var(--paper); border:none;
      border-right:1px solid var(--control-line, var(--ink)); padding:4px 14px; cursor:pointer;
      min-height:22px; line-height:1;
      transition:background .15s,color .15s;
    }
    .obs-lang button:last-child{border-right:none;}
    .obs-lang button.is-active{background:var(--accent);color:#fff;}
    .obs-lang button:not(.is-active):hover{background:var(--paper-dark);}
    /* Dark mode lifts --accent to a pale coral #f2857d, on which #fff is ~2.5:1.
       Scoped to html.obs-ds — the class is only set on pages that link
       observer.css, so the ~80 legacy light-only pages (where --accent stays
       #b5161b and #fff is correct) are never touched, even when the reader's
       OS is dark. */
    html.obs-ds[data-theme=dark] .obs-lang button.is-active{color:#0f141b;}
    @media (prefers-color-scheme:dark){
      html.obs-ds:not([data-theme=light]) .obs-lang button.is-active{color:#0f141b;}
    }
    @media (max-width:420px){
      .obs-lang button{padding:6px 12px;}
    }

    /* ── THEME TOGGLE (sits beside the lang toggle) ──
       Only shown on pages that link observer.css. The [hidden] guard is
       load-bearing: a bare display:inline-flex would out-order the UA's
       [hidden]{display:none} and leave a dead button on the ~58 pages that
       have not been converted yet. */
    .obs-theme[hidden]{display:none;}
    .obs-theme{
      display:inline-flex; align-items:center; justify-content:center;
      width:32px; height:29px;
      border:1.5px solid var(--control-line, var(--ink)); background:var(--paper);
      color:var(--ink); cursor:pointer; padding:0;
      transition:background .15s,color .15s;
    }
    .obs-theme:hover{background:var(--paper-dark);}
    .obs-theme svg{width:15px;height:15px;display:block;}
    .obs-theme .obs-moon{display:none;}
    html[data-theme=dark] .obs-theme .obs-moon{display:block;}
    html[data-theme=dark] .obs-theme .obs-sun{display:none;}
    @media (prefers-color-scheme:dark){
      html:not([data-theme=light]) .obs-theme .obs-moon{display:block;}
      html:not([data-theme=light]) .obs-theme .obs-sun{display:none;}
    }
    @media (max-width:520px){ .obs-controls{gap:6px;} }
    /* Phone masthead. It used to stand 244px tall at 375px wide, close to a
       third of the first screen before any story. Compact form: the region
       flag and tagline go, the name sits on one or two short lines between the
       theme toggle and the hamburger, and the language bar tightens (34px
       tall on phones, 30px on desktop, since 2026-10-19). */
    @media (max-width:520px){
      .obs-masthead{padding:12px 14px 12px;border-top-width:4px;overflow:hidden;}
      .obs-masthead-inner{max-width:100%;}
      .obs-rule-double{margin-bottom:10px;}
      .obs-flag,.obs-tagline{display:none;}
      .obs-name{display:block;font-size:21px;line-height:1.15;max-width:calc(100vw - 128px);white-space:normal;margin:0 auto;}
      .obs-rule-bottom{margin-top:10px;}
      .obs-langbar{margin-top:8px;}
      .obs-lang button{min-height:28px;padding:5px 14px;}
      .obs-hist{width:36px;height:28px;}
      .obs-controls,.obs-hamburger{top:calc(50% - 23px);}
      .obs-hamburger{right:-6px;padding:11px 8px;}
      .obs-theme{width:36px;height:36px;}
    }

    /* ── INSTALLED APP (display-mode: standalone) ──
       Home-screen launches have no browser chrome: no address bar and, on
       iOS, no back button. Pad under the status bar; the back/forward
       arrows beside the language toggle stand in for browser chrome. */
    html.obs-app .obs-masthead{padding-top:calc(12px + env(safe-area-inset-top));}
    html.obs-app .obs-footer{padding-bottom:calc(30px + env(safe-area-inset-bottom));}

    /* ── MAIN NAV (the five sections, on every page) ──
       A newspaper section line under the language toggle: centred words, no
       boxes, wrapping onto a second line on narrow screens. Lives here, not in
       index.html, so every page carries it. */
    .obs-nav{
      display:flex; flex-wrap:wrap; justify-content:center; column-gap:34px;
      border-bottom:2px solid var(--line, var(--ink)); background:var(--paper);
      font-family:sans-serif; font-size:11px; font-weight:700;
      text-transform:uppercase; letter-spacing:.1em; padding:2px 16px;
    }
    .obs-nav a{
      padding:12px 0 10px; white-space:nowrap;
      border-bottom:2px solid transparent; color:var(--ink);
      transition:color .12s,border-color .12s;
    }
    .obs-nav a:hover,.obs-nav a.is-active{color:var(--accent);border-bottom-color:var(--accent);}
    @media (max-width:640px){ .obs-nav{column-gap:20px;font-size:10px;letter-spacing:.08em;padding:0 10px;} .obs-nav a{padding:10px 0 8px;} }

    /* ── DRAWER NAV ── */
    .obs-drawer{
      position:fixed; top:0; right:0; bottom:0; width:min(300px,85vw);
      background:var(--paper); border-left:1px solid var(--border);
      box-shadow:-4px 0 24px rgba(0,0,0,.15);
      z-index:500; transform:translateX(100%);
      transition:transform .25s cubic-bezier(.4,0,.2,1);
      padding:60px 32px 40px; display:flex; flex-direction:column; gap:0;
      overflow-y:auto;
    }
    .obs-drawer.is-open{transform:translateX(0);}
    .obs-drawer-close{
      position:absolute; top:16px; right:16px;
      background:none; border:none; cursor:pointer; font-size:20px; color:var(--ink);
      padding:8px; line-height:1;
    }
    .obs-drawer-title{
      font-family:'Libre Baskerville',serif; font-size:11px; letter-spacing:.22em;
      text-transform:uppercase; color:var(--muted); margin-bottom:24px;
    }
    .obs-drawer nav a{
      display:block; font-family:'Libre Baskerville',serif; font-weight:700;
      font-size:18px; color:var(--ink); padding:14px 0;
      border-bottom:1px solid var(--border); letter-spacing:.02em;
      transition:color .12s;
    }
    .obs-drawer nav a:hover{color:var(--accent);}
    .obs-drawer nav a.is-active{color:var(--accent);}
    .obs-drawer-contact{
      margin-top:32px; font-size:12.5px; color:var(--muted); line-height:2;
    }
    .obs-drawer-contact a{color:var(--accent);}

    /* ── SCRIM ── */
    .obs-scrim{
      position:fixed; inset:0; background:rgba(0,0,0,.35);
      z-index:400; opacity:0; pointer-events:none;
      transition:opacity .25s;
    }
    .obs-scrim.is-open{opacity:1;pointer-events:auto;}

    /* ── FOOTER ── */
    .obs-footer{
      border-top:3px double var(--line, var(--ink)); text-align:center;
      padding:30px 24px; font-size:12.5px; letter-spacing:.04em;
      color:var(--ink-light); line-height:2; margin-top:10px;
      font-family:'Source Serif 4',Georgia,serif;
    }
    .obs-footer a{color:var(--accent);}
    .obs-footer-mark{display:block;margin:0 auto 14px;width:56px;height:56px;}
    .obs-footer-name{
      font-family:'Libre Baskerville',serif; font-weight:700;
      font-size:17px; color:var(--ink); margin-bottom:4px;
    }

    /* ── INSTALL THE APP ──
       Shown only where installing is possible and not already done: browsers
       that fire beforeinstallprompt (Chrome, Edge, Samsung Internet) and
       iPhone/iPad, where it opens the Add to Home Screen steps. Hidden
       inside the installed app. Same [hidden] guard as .obs-theme. */
    .obs-install[hidden]{display:none;}
    .obs-install{
      display:inline-flex; align-items:center; justify-content:center; gap:9px;
      font-family:'Libre Baskerville',serif; font-weight:700; font-size:12.5px;
      letter-spacing:.05em; line-height:1.2;
      color:var(--ink); background:var(--paper);
      border:1.5px solid var(--control-line, var(--ink));
      padding:10px 18px; min-height:44px; cursor:pointer;
      transition:background .15s,color .15s;
    }
    .obs-install:hover{background:var(--paper-dark);}
    .obs-install svg{width:16px;height:16px;flex:none;}
    .obs-drawer .obs-install{width:100%; margin-top:28px;}

    .obs-sheet[hidden]{display:none;}
    .obs-sheet{
      position:fixed; left:0; right:0; bottom:0; z-index:600;
      max-width:520px; margin:0 auto;
      background:var(--paper); color:var(--ink);
      border-top:3px double var(--line, var(--ink));
      box-shadow:0 -6px 28px rgba(0,0,0,.3);
      padding:26px 24px calc(24px + env(safe-area-inset-bottom));
      font-family:'Source Serif 4',Georgia,serif; line-height:1.5;
    }
    .obs-sheet-close{
      position:absolute; top:10px; right:10px; background:none; border:none;
      cursor:pointer; font-size:20px; color:var(--ink); padding:10px; line-height:1;
    }
    .obs-sheet-title{font-family:'Libre Baskerville',serif; font-weight:700; font-size:17px; margin:0 36px 6px 0;}
    /* Not --ink-light: pages that don't redefine it (the homepage) keep this
       file's #444, unreadable on the dark sheet. */
    .obs-sheet-lede{font-size:14px; opacity:.82; margin:0 0 14px;}
    .obs-sheet ol{margin:0; padding:0 0 0 22px; font-size:15px;}
    .obs-sheet li{margin:0 0 10px; padding-left:4px;}
    .obs-sheet li b{font-weight:700;}
    .obs-sheet .obs-share-ico{width:17px;height:17px;vertical-align:-3px;margin:0 2px;}
    .obs-sheet-webview[hidden]{display:none;}
    .obs-sheet-webview{
      font-size:14px; background:var(--paper-dark); border-left:3px solid var(--accent);
      padding:10px 12px; margin:0 0 14px;
    }
  `;

  // ── HTML ──
  var path = window.location.pathname;
  function isActive(href){ return path.indexOf(href) === 0 && href !== '/'; }
  var rootHref = '/';

  var installBtn = `
    <button class="obs-install" type="button" hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12M7 10l5 5 5-5M5 21h14"></path>
      </svg>
      <span data-en>Install the app</span><span data-fr>Installer l'application</span>
    </button>`;

  var shareIcon = `<svg class="obs-share-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"></path></svg>`;

  // iPhone/iPad have no install prompt a page can trigger, so the button
  // opens these steps instead (checked against Safari on iOS 27, 2026-10-16).
  var installSheet = `
  <div class="obs-sheet" id="obs-sheet" role="dialog" aria-modal="true" aria-labelledby="obs-sheet-title" hidden>
    <button class="obs-sheet-close" id="obs-sheet-close" type="button" aria-label="Close / Fermer">✕</button>
    <div class="obs-sheet-title" id="obs-sheet-title">
      <span data-en>Add the Observer to your home screen</span>
      <span data-fr>Ajoutez l'Observer à votre écran d'accueil</span>
    </div>
    <p class="obs-sheet-lede">
      <span data-en>It opens full screen like any app, and keeps the stories you've read for when you're offline.</span>
      <span data-fr>Elle s'ouvre en plein écran comme toute application et garde les articles lus pour les moments sans connexion.</span>
    </p>
    <p class="obs-sheet-webview" id="obs-sheet-webview" hidden>
      <span data-en>First open this page in Safari: tap <b>⋯</b> and choose <b>Open in browser</b>.</span>
      <span data-fr>Ouvrez d'abord cette page dans Safari : touchez <b>⋯</b> puis <b>Ouvrir dans le navigateur</b>.</span>
    </p>
    <ol>
      <li>
        <span data-en>Tap <b>Share</b> ${shareIcon}. On newer iPhones it is in the menu button of the address bar.</span>
        <span data-fr>Touchez <b>Partager</b> ${shareIcon}. Sur les iPhone récents, c'est dans le menu de la barre d'adresse.</span>
      </li>
      <li>
        <span data-en>Choose <b>Add to Home Screen</b>. If it isn't listed, tap <b>View More</b> or scroll.</span>
        <span data-fr>Choisissez <b>Sur l'écran d'accueil</b>. Si l'option n'apparaît pas, affichez plus d'options ou faites défiler.</span>
      </li>
      <li>
        <span data-en>Tap <b>Add</b>.</span>
        <span data-fr>Touchez <b>Ajouter</b>.</span>
      </li>
    </ol>
  </div>`;

  var header = `
  <div class="obs-masthead">
    <div class="obs-masthead-inner">
      <div class="obs-controls">
        <button class="obs-theme" id="obs-theme-btn" type="button" hidden
          aria-label="Toggle light or dark theme" title="Light / dark">
          <svg class="obs-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"></path>
          </svg>
          <svg class="obs-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>
          </svg>
        </button>
      </div>
      <div class="obs-rule-double"></div>
      <div class="obs-flag">Ormstown &amp; Haut-Saint-Laurent · Québec</div>
      <a class="obs-name" href="${rootHref}">
        <span data-en>The Ormstown Observer</span><span data-fr>L'Ormstown Observer</span>
      </a>
      <div class="obs-tagline">
        <span data-en>Civic Accountability · Independent Journalism</span>
        <span data-fr>Responsabilité civique · Journalisme indépendant</span>
      </div>
      <div class="obs-rule-bottom"></div>
      <div class="obs-langbar">
        <button class="obs-hist" id="obs-hist-back" type="button" aria-label="Back / Retour" title="Back / Retour">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg>
        </button>
        <div class="obs-lang" id="obs-lang-group" role="group" aria-label="Language / Langue">
          <button type="button" id="obs-btn-en" aria-pressed="false" lang="en"
            onclick="obsSetLang('en')">English</button>
          <button type="button" id="obs-btn-fr" aria-pressed="false" lang="fr"
            onclick="obsSetLang('fr')">Fran&ccedil;ais</button>
        </div>
        <button class="obs-hist" id="obs-hist-fwd" type="button" aria-label="Forward / Avance" title="Forward / Avance">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>
        </button>
      </div>
      <button class="obs-hamburger" id="obs-hamburger" aria-label="Menu" aria-expanded="false" aria-controls="obs-drawer">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>

  <nav class="obs-nav" aria-label="Main navigation">
    <a data-href-en="/en/council-watch/" data-href-fr="/fr/conseil-municipal/" href="/en/council-watch/"
      class="${isActive('/en/council') || isActive('/fr/conseil') ? 'is-active' : ''}">
      <span data-en>Council Watch</span><span data-fr>Conseil municipal</span>
    </a>
    <a data-href-en="/en/bylaws-regulations/" data-href-fr="/fr/bylaws-regulations/" href="/en/bylaws-regulations/"
      class="${isActive('/en/bylaws') || isActive('/fr/bylaws') ? 'is-active' : ''}">
      <span data-en>Bylaws &amp; Regs</span><span data-fr>R&egrave;glements</span>
    </a>
    <a data-href-en="/finances/?lang=en" data-href-fr="/finances/?lang=fr" href="/finances/?lang=en"
      class="${isActive('/finances') ? 'is-active' : ''}">
      <span data-en>The Ledger</span><span data-fr>Le grand livre</span>
    </a>
    <a data-href-en="/en/investigations/" data-href-fr="/fr/investigations/" href="/en/investigations/"
      class="${isActive('/en/investigations') || isActive('/fr/investigations') ? 'is-active' : ''}">
      <span data-en>Investigations</span><span data-fr>Enqu&ecirc;tes</span>
    </a>
    <a data-href-en="/en/editorials/" data-href-fr="/fr/editoriaux/" href="/en/editorials/"
      class="${isActive('/en/editorials') || isActive('/fr/editoriaux') ? 'is-active' : ''}">
      <span data-en>Editorials</span><span data-fr>&Eacute;ditoriaux</span>
    </a>
  </nav>

  <div class="obs-scrim" id="obs-scrim"></div>
  <div class="obs-drawer" id="obs-drawer" role="dialog" aria-label="Navigation">
    <button class="obs-drawer-close" id="obs-drawer-close" aria-label="Close menu">✕</button>
    <div class="obs-drawer-title"><span data-en>Navigate</span><span data-fr>Navigation</span></div>
    <nav>
      <a href="/en/investigations/" data-href-en="/en/investigations/" data-href-fr="/fr/investigations/"
        class="${isActive('/en/investigations') || isActive('/fr/investigations') || isActive('/en/bell-tower') || isActive('/fr/bell-tower') || isActive('/en/toit-vert') || isActive('/fr/toit-vert') || isActive('/en/church-street') || isActive('/fr/rue-church') ? 'is-active' : ''}">
        <span data-en>Investigations</span><span data-fr>Enquêtes</span>
      </a>
      <a href="/en/bylaws-regulations/" data-href-en="/en/bylaws-regulations/" data-href-fr="/fr/bylaws-regulations/"
        class="${isActive('/en/bylaws') || isActive('/fr/bylaws') ? 'is-active' : ''}">
        <span data-en>Bylaws &amp; Regulations</span><span data-fr>Règlements</span>
      </a>
      <a href="/en/piia/" data-href-en="/en/piia/" data-href-fr="/fr/piia/"
        class="${isActive('/en/piia') || isActive('/fr/piia') ? 'is-active' : ''}">
        <span data-en>PIIA Explained</span><span data-fr>Le PIIA expliqué</span>
      </a>
      <a href="/en/council-watch/" data-href-en="/en/council-watch/" data-href-fr="/fr/conseil-municipal/"
        class="${isActive('/en/council') || isActive('/fr/conseil') ? 'is-active' : ''}">
        <span data-en>Council Watch</span><span data-fr>Conseil municipal</span>
      </a>
      <a href="/finances/?lang=en" data-href-en="/finances/?lang=en" data-href-fr="/finances/?lang=fr"
        class="${isActive('/finances') ? 'is-active' : ''}">
        <span data-en>Municipal Ledger</span><span data-fr>Grand livre municipal</span>
      </a>
      <a href="/en/calendar/" data-href-en="/en/calendar/" data-href-fr="/fr/calendrier/"
        class="${isActive('/en/calendar') || isActive('/fr/calendrier') ? 'is-active' : ''}">
        <span data-en>Community Calendar</span><span data-fr>Calendrier communautaire</span>
      </a>
      <a href="/en/events/" data-href-en="/en/events/" data-href-fr="/fr/evenements/"
        class="${isActive('/en/events') || isActive('/fr/evenements') ? 'is-active' : ''}">
        <span data-en>Events in the Valley</span><span data-fr>Événements dans la vallée</span>
      </a>
      <a href="/en/editorials/" data-href-en="/en/editorials/" data-href-fr="/fr/editoriaux/"
        class="${isActive('/en/editorials') || isActive('/fr/editoriaux') ? 'is-active' : ''}">
        <span data-en>Editorials</span><span data-fr>Éditoriaux</span>
      </a>
      <a href="/press/" data-href-en="/press/" data-href-fr="/press/"
        class="${isActive('/press') ? 'is-active' : ''}">
        <span data-en>Press Kits</span><span data-fr>Dossiers de presse</span>
      </a>
      <a href="mailto:ormstownobserver@gmail.com">
        <span data-en>Contact</span><span data-fr>Contact</span>
      </a>
    </nav>
    ${installBtn}
    <div class="obs-drawer-contact">
      <div style="font-family:'Libre Baskerville',serif;font-weight:700;font-size:15px;color:var(--ink);margin-bottom:4px;">
        <span data-en>The Ormstown Observer</span><span data-fr>L'Ormstown Observer</span>
      </div>
      <a href="mailto:ormstownobserver@gmail.com">ormstownobserver@gmail.com</a><br>
      <span data-en>Independent civic journalism</span><span data-fr>Journalisme civique indépendant</span><br>
      <a href="/en/privacy/" data-href-en="/en/privacy/" data-href-fr="/fr/confidentialite/">
        <span data-en>Privacy</span><span data-fr>Confidentialité</span>
      </a>
    </div>
  </div>`;

  var footer = `
  <footer class="obs-footer">
    <img class="obs-footer-mark" src="/app/favicon.svg" width="56" height="56" alt="">
    <div class="obs-footer-name">
      <span data-en>The Ormstown Observer</span><span data-fr>L'Ormstown Observer</span>
    </div>
    <span data-en>The Ormstown Observer is a bilingual civic watchdog covering the decisions, bylaws, and debates that shape Ormstown and the Haut-Saint-Laurent. A bilingual publication for a bilingual community.</span>
    <span data-fr>L'Ormstown Observer est une vigie civique bilingue qui couvre les décisions, règlements et débats qui façonnent Ormstown et le Haut-Saint-Laurent. Une publication bilingue pour une communauté bilingue.</span><br>
    <a href="mailto:ormstownobserver@gmail.com">ormstownobserver@gmail.com</a>
  </footer>
  ${installSheet}`;

  // ── INJECT ──
  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  if(!document.querySelector('link[href*="Libre+Baskerville"]')){
    var fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,600;1,8..60,300;1,8..60,400&display=swap';
    document.head.appendChild(fontLink);
  }

  // ── APP SHELL (installable PWA) ──
  // Every page gets the manifest, icons and theme colour from here, so the
  // ~90 hand-built pages never need their <head> edited. A page that already
  // declares one of these keeps its own.
  function addHead(sel, tag, attrs){
    if(document.head.querySelector(sel)) return;
    var el = document.createElement(tag);
    for(var k in attrs) el.setAttribute(k, attrs[k]);
    document.head.appendChild(el);
  }
  addHead('link[rel="manifest"]', 'link', {rel:'manifest', href:'/manifest.webmanifest'});
  addHead('link[rel="apple-touch-icon"]', 'link', {rel:'apple-touch-icon', href:'/app/apple-touch-icon.png'});
  addHead('link[rel="icon"]', 'link', {rel:'icon', type:'image/png', sizes:'32x32', href:'/app/favicon-32.png'});
  addHead('link[rel="icon"][type="image/svg+xml"]', 'link', {rel:'icon', type:'image/svg+xml', href:'/app/favicon.svg'});
  addHead('meta[name="theme-color"]', 'meta', {name:'theme-color', content:'#faf8f4'});
  addHead('meta[name="apple-mobile-web-app-title"]', 'meta', {name:'apple-mobile-web-app-title', content:'Observer'});

  var isApp = false;
  try{
    isApp = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }catch(e){}
  if(isApp) document.documentElement.classList.add('obs-app');

  if('serviceWorker' in navigator && location.protocol !== 'file:'){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('/sw.js').catch(function(){});
    });
  }

  var headerDiv = document.createElement('div');
  headerDiv.innerHTML = header;
  document.body.insertBefore(headerDiv, document.body.firstChild);

  document.querySelectorAll('.topbar, .masthead, .site-header-old, .site-nav').forEach(function(el){ el.remove(); });

  var existingFooter = document.querySelector('.site-footer, footer.obs-footer-old');
  if(existingFooter) existingFooter.remove();
  var footerDiv = document.createElement('div');
  footerDiv.innerHTML = footer;
  document.body.appendChild(footerDiv);

  // ── FESTIVE SEASON (Dec. 1 to Jan. 6) ──
  // The Holiday Edition: /festive.css adds string lights, a greeting, gentle snow
  // and candy-stripe rules to every page, with no page or template edits.
  // ?festive=on previews it out of season; ?festive=off hides it and remembers
  // that on this device; ?festive=reset forgets that. To retire it, delete this block.
  (function(){
    var m = /[?&]festive=(on|off|reset)\b/.exec(location.search), saved = null;
    try{ saved = localStorage.getItem('observerFestive'); }catch(e){}
    var d = new Date();
    var inSeason = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
    var on = inSeason && saved !== 'off';
    if(m){
      if(m[1] === 'on') on = true;
      else if(m[1] === 'off'){ on = false; try{ localStorage.setItem('observerFestive', 'off'); }catch(e){} }
      else { try{ localStorage.removeItem('observerFestive'); }catch(e){} on = inSeason; }
    }
    if(!on) return;
    document.documentElement.classList.add('obs-festive');
    var link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = '/festive.css';
    document.head.appendChild(link);
    var top = document.createElement('div');
    top.className = 'obs-festive-top';
    top.setAttribute('aria-hidden', 'true');
    top.innerHTML = '<div class="obs-lights" style="height:34px"></div>' +
      '<div class="obs-festive-bar" style="min-height:30px">' +
      '<span data-en>Happy holidays from your neighbours at The Ormstown Observer</span>' +
      '<span data-fr>Joyeuses Fêtes de la part de vos voisins de The Ormstown Observer</span></div>';
    document.body.insertBefore(top, document.body.firstChild);
  })();

  // ── HAMBURGER LOGIC ──
  var burger  = document.getElementById('obs-hamburger');
  var drawer  = document.getElementById('obs-drawer');
  var scrim   = document.getElementById('obs-scrim');
  var closeBtn= document.getElementById('obs-drawer-close');

  function openDrawer(){
    drawer.classList.add('is-open');
    scrim.classList.add('is-open');
    burger.setAttribute('aria-expanded','true');
    document.body.style.overflow='hidden';
  }
  function closeDrawer(){
    drawer.classList.remove('is-open');
    scrim.classList.remove('is-open');
    burger.setAttribute('aria-expanded','false');
    document.body.style.overflow='';
  }
  burger.addEventListener('click', function(){
    drawer.classList.contains('is-open') ? closeDrawer() : openDrawer();
  });
  closeBtn.addEventListener('click', closeDrawer);
  scrim.addEventListener('click', function(){ closeDrawer(); closeSheet(); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ closeDrawer(); closeSheet(); } });

  // ── INSTALL THE APP ──
  var installBtns = document.querySelectorAll('.obs-install');
  var sheet = document.getElementById('obs-sheet');
  var sheetClose = document.getElementById('obs-sheet-close');
  var sheetReturn = null;
  var installPrompt = null;
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // Facebook and Instagram open links in their own browser, which cannot add
  // to the home screen; the sheet tells those readers to switch to Safari.
  var inWebview = /FBAN|FBAV|FB_IAB|Instagram/.test(ua);

  function showInstall(on){
    installBtns.forEach(function(b){ b.hidden = !on; });
  }
  function openSheet(){
    sheetReturn = document.activeElement;
    document.getElementById('obs-sheet-webview').hidden = !inWebview;
    sheet.hidden = false;
    scrim.classList.add('is-open');
    sheetClose.focus();
  }
  function closeSheet(){
    if(!sheet || sheet.hidden) return;
    sheet.hidden = true;
    scrim.classList.remove('is-open');
    if(sheetReturn && sheetReturn.focus) sheetReturn.focus();
  }
  sheetClose.addEventListener('click', closeSheet);

  if(!isApp){
    if(isIOS) showInstall(true);
    window.addEventListener('beforeinstallprompt', function(e){
      e.preventDefault();
      installPrompt = e;
      showInstall(true);
    });
    window.addEventListener('appinstalled', function(){
      installPrompt = null;
      showInstall(false);
    });
  }

  installBtns.forEach(function(b){
    b.addEventListener('click', function(){
      closeDrawer();
      if(installPrompt){
        var p = installPrompt;
        installPrompt = null;   // a prompt can only be shown once
        p.prompt();
        // If the reader declines, the browser fires beforeinstallprompt
        // again when it will allow another try, which brings the button back.
        p.userChoice.then(function(){ showInstall(false); }).catch(function(){});
        return;
      }
      openSheet();
    });
  });

  // ── BACK / FORWARD ARROWS (every page) ──
  // Flank the language toggle. In the installed app there is no browser chrome,
  // and a cold start on a deep page has no history: Back then goes home.
  var histBack = document.getElementById('obs-hist-back');
  var histFwd  = document.getElementById('obs-hist-fwd');
  if(histBack) histBack.addEventListener('click', function(){
    var fromSite = false;
    try{ fromSite = document.referrer && new URL(document.referrer).origin === location.origin; }catch(e){}
    if(history.length > 1 && (fromSite || !isApp)){ history.back(); }
    else if(isApp){ window.location.href = '/'; }
    else { history.back(); }
  });
  if(histFwd) histFwd.addEventListener('click', function(){ history.forward(); });

  // ── THEME LOGIC ──
  // The toggle is only offered on pages whose colours invert: pages on
  // observer.css, and article pages that load /article-night.css (the dark
  // layer for their inline palettes, 2026-10-15). Both advertise themselves
  // with --obs-css. A page with neither stays light-only.
  var themeBtn = document.getElementById('obs-theme-btn');
  var hasDesignSystem = false;
  try{
    hasDesignSystem = getComputedStyle(document.documentElement)
      .getPropertyValue('--obs-css').trim() !== '';
  }catch(e){}

  if(hasDesignSystem){
    // Lets CSS above target only pages whose tokens actually invert.
    document.documentElement.classList.add('obs-ds');
  }

  if(themeBtn && hasDesignSystem){
    // A page can be light only: <html data-theme-lock="light"> (the community
    // calendar, 2026-12-22). No toggle there, and a saved dark choice is ignored.
    var lightOnly = document.documentElement.getAttribute('data-theme-lock') === 'light';
    themeBtn.hidden = lightOnly;

    var currentTheme = function(){
      var set = document.documentElement.getAttribute('data-theme');
      return set === 'light' ? 'light' : 'dark';
    };

    themeBtn.addEventListener('click', function(){
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try{ localStorage.setItem('observerTheme', next); } catch(e){}
    });

    // Night Edition is the default (2026-10-15): a reader who has never
    // chosen gets dark; an explicit choice from the toggle always wins.
    var savedTheme = null;
    try{ savedTheme = localStorage.getItem('observerTheme'); }catch(e){}
    document.documentElement.setAttribute('data-theme', lightOnly || savedTheme === 'light' ? 'light' : 'dark');
  }

  // ── LANG LOGIC ──
  window.obsSetLang = function(lang){
    // Check for a page-level alternate URL first (hreflang redirect)
    var alternate = document.querySelector('link[rel="alternate"][hreflang="' + lang + '"]');
    if(alternate && alternate.href && alternate.href !== window.location.href){
      // Save preference before navigating
      try{ localStorage.setItem('observerLang', lang); } catch(e){}
      window.location.href = alternate.href;
      return;
    }

    // No alternate — just toggle classes (homepage or pages without alternates)
    var html = document.documentElement;
    if(lang==='fr'){ html.classList.add('lang-fr'); } else { html.classList.remove('lang-fr'); }
    html.setAttribute('lang', lang);
    try{ localStorage.setItem('observerLang', lang); } catch(e){}
    var btnEn = document.getElementById('obs-btn-en');
    var btnFr = document.getElementById('obs-btn-fr');
    if(btnEn){ btnEn.classList.toggle('is-active', lang==='en');
               btnEn.setAttribute('aria-pressed', String(lang==='en')); }
    if(btnFr){ btnFr.classList.toggle('is-active', lang==='fr');
               btnFr.setAttribute('aria-pressed', String(lang==='fr')); }
    // Update lang-aware hrefs in drawer
    document.querySelectorAll('[data-href-en]').forEach(function(el){
      el.setAttribute('href', lang==='fr' ? el.getAttribute('data-href-fr') : el.getAttribute('data-href-en'));
    });
  };

  // Init lang — on page load, don't redirect; just set visual state
  (function(){
    try{
      var saved = localStorage.getItem('observerLang');
      var lang = saved || (navigator.language && navigator.language.toLowerCase().indexOf('fr')===0 ? 'fr' : 'en');
      // Apply visual state without triggering redirect on init
      var html = document.documentElement;
      if(lang==='fr'){ html.classList.add('lang-fr'); } else { html.classList.remove('lang-fr'); }
      html.setAttribute('lang', lang);
      var btnEn = document.getElementById('obs-btn-en');
      var btnFr = document.getElementById('obs-btn-fr');
      if(btnEn){ btnEn.classList.toggle('is-active', lang==='en');
                 btnEn.setAttribute('aria-pressed', String(lang==='en')); }
      if(btnFr){ btnFr.classList.toggle('is-active', lang==='fr');
                 btnFr.setAttribute('aria-pressed', String(lang==='fr')); }
      document.querySelectorAll('[data-href-en]').forEach(function(el){
        el.setAttribute('href', lang==='fr' ? el.getAttribute('data-href-fr') : el.getAttribute('data-href-en'));
      });
    } catch(e){}
  })();

})();
