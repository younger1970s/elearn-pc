// ==UserScript==

// !!! ** IMPORTANT ** !!! You Absolutely NEED A Legit Email Account That You Have Access To. 
// !!! ** Everything About It Can Be Fake. ** !!!

/*
  Included :
      elearn_auto_v2.user.js ( this script )
  not included :
      violentmonkey-2.50.6b.xpi or tampermonkey-5.5.1.xpi
      Pick one and unzip into a folder.
      Load the extension into your browser
      Import/install the elearn_auto_v2.user.js script and Enable
  ----------------------
  
  EDIT the script : Search for CONFIGURATION ( look below )
    username: "pick a username",
    email: "your email",
    confirm_email: "your email",
    password: "",                          // <-- FILL LOCALLY
    confirm_password: "",            // <-- FILL LOCALLY
    first_name: "enter a name",
    last_name: "enter a last name",
	
	Version 2.0 has a popup that requests you to fill out the form manually.
	
	Web Page : https://siriusxmelearning.com/pages/Registration.aspx?op=1&UserId=-1&Action=ADD
	
*/

// @name         SiriusXM eLearning Lab - Auto Complete (Registration + Course + Test)
// @namespace    sxm.elearn.lab
// @version      2.0
// @description  Standalone auto-completion: fills registration, launches course, answers all quiz questions from verified key. Password stays EMPTY in repo - fill CONFIG at install time. Works in Tampermonkey and Violentmonkey (Chrome/Brave).
// @match        https://siriusxmelearning.com/pages/Registration.aspx*
// @match        https://siriusxmelearning.com/Pages/Catalog/CourseCatalog.aspx*
// @match        https://siriusxmelearning.com/pages/course/CourseMaterial.aspx*
// @match        https://siriusxmelearning.com/pages/course/portal.aspx*
// @match        https://siriusxmelearning.com/pages/launch.aspx*
// @match        https://siriusxmelearning.com/pages/launch/CourseLauncher.aspx*
// @match        https://siriusxmelearning.com/Content/51377368-e5fb-465e-aefb-00bd4eb9e648/index_lms.html*
// @match        https://siriusxmelearning.com/Content/51377368-e5fb-465e-aefb-00bd4eb9e648/lms/goodbye.html*
// @run-at       document-idle
// @inject-into  auto
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        unsafeWindow
// ==/UserScript==

// list of independant Dealerships
// 1 PERCENT MOTOR GROUP LLC 101 MOORE ROAD BIG SPRING TX 79720
// 1 STOP AUTO SALES LLC 5058 NW 74TH AVE MIAMI FL 33166
// 112 CERTIFIED 1114 NY-112 PORT JEFFERSON NY 11776
// 309 AUTO SALES 9009 HARDING HIGHWAY HARROD OH 45850

(function () {
  'use strict';

  // ============================================================ CONFIGURATION
  // EDIT THESE VALUES IN THE TAMPERMONKEY EDITOR AFTER INSTALL.
  // Password fields are LEFT BLANK in the repo - fill them locally only.
  const CONFIG = {
    // Registration
    username: "",
    email: "",
    confirm_email: "",
    password: "",                          // <-- FILL LOCALLY IN TAMPERMONKEY ONLY
    confirm_password: "",                  // <-- FILL LOCALLY IN TAMPERMONKEY ONLY
    first_name: "",
    last_name: "",
    dealership_search: "1 PERCENT MOTOR GROUP LLC",
    dealership_exact: "1 PERCENT MOTOR GROUP LLC 101 MOORE ROAD BIG SPRING TX 79720",
    dealership_select: "exact",
    brand: "N/A - No affiliation",
  };

  // ============================================================ VERIFIED ANSWER KEY
  // Maps slideId -> { interactionId, correctChoiceId(s), type }
  // Source: 20261216-195120-5mem session (100% score), cross-checked with Storyline data
  const ANSWER_KEY = {
    // Scene 1 - Channel Categories (Quiz 1-5)
    '5x7B3XH1sLF':   { iid: '66LpmKUE4x6',  choices: ['5yjXGAdp8pu'],    type: 'pickone' },   // MUSIC
    '5jcVJROGWZG':   { iid: '66nwSku2UOx',  choices: ['5VvDmFLecT9'],     type: 'pickone' },   // NEWS
    '6RKyg4rmnm1':   { iid: '5uANh9vuQY8',  choices: ['5invpvet6yA'],     type: 'pickone' },   // SPORTS
    '6FuQgB5du3v':   { iid: '5iu1taZy27s',  choices: ['6c6yx1MERzx'],     type: 'pickone' },   // TALK & COMEDY
    '6UIkSS6wPYH':   { iid: '5nhCvW2yyew',  choices: ['65QeYvsG9mW'],     type: 'pickone' },   // PODCASTS

    // Scene 1 - Sports Programming
    '6Bt0FREr5JV':   { iid: '63sRnH1FCvW',  choices: ['5ZmvM8cv0sU'],     type: 'pickone' },   // ALL OF THESE

    // Scene 1 - Trial Subscription TRUE/FALSE
    '67jznFxzJnx':   { iid: '6Jo13iqVI8X',  choices: ['5znlM4R73eb'],     type: 'pickone' },   // TRUE

    // Scene 1 - Artist Station Pick Many
    '66XtrFckWeB':   { iid: '5fAHuzvEaAJ',  choices: ['6nnPlNKTQRc','5cEQgihpxEx'], type: 'pickmany' }, // checks 2 & 3

    // Scene 1 - Delivery Checklist Draw (QuestionDraw711) - 6 slides drawn
    '5mMQUazCuwJ':   { iid: '6YIRXljxh8y',  choices: ['6kXBbJwEEvR'],     type: 'pickone' },   // SiriusXM Dealer App
    '6AL6ukN0GhD':   { iid: '5W23NBmFSMv',  choices: ['6gzev8psy29'],     type: 'pickone' },   // sold
    '60UmEEmANNg':   { iid: '60WAAaqd2IU',  choices: ['6apth5wXafg'],     type: 'pickone' },   // brochure
    '68WeBsZSi6y':   { iid: '6VPAteSOdNI',  choices: ['5VyG2XnHnTu'],     type: 'pickone' },   // SiriusXM app
    '67wACicKx2Y':   { iid: '6hWYtSjW6qT',  choices: ['5e3cAQhULS3'],     type: 'pickone' },   // Preset
    '5mlUrQKipjV':   { iid: '64QzjVUJMNa',  choices: ['6cvAogW4WsW'],     type: 'pickone' },   // getlogin

    // Scene 1 - Brand / Dealership Type gates
    '5kcDGAGHuBK':   { iid: null,           choices: ['6FDNBThOdkN'],     type: 'pickone' },    // SELECT BRAND - Subaru
    '6LNhgQdqr5t':   { iid: null,           choices: ['5wb6SX4RNqM'],     type: 'pickone' },    // SELECT DEALERSHIP TYPE - INDEPENDENT
    '5oUvBtMEQk1':   { iid: null,           choices: [],                  type: 'gate' },       // DEALER PROGRAMS - advance

    // Scene 1/2 - Pre-Owned / App quizzes (QuestionDraw721) - 6 slides drawn
    '5ho3AD9Qncb':   { iid: '5zl50SZBoP5',  choices: ['5V3vFUtPEkQ'],     type: 'pickone' },   // active
    '5itBSAvMn2q':   { iid: '5lWRwoAVeDF',  choices: ['6WPpHlp9hH8'],     type: 'pickone' },   // Demonstrate SiriusXM
    '5vBGWky7wWH':   { iid: '6WcVN8qaMVf',  choices: ['5YJNClx9zN5'],     type: 'pickone' },   // channel guide
    '6IfbwuDLuNQ':   { iid: '6p1m896O7of',  choices: ['6MJ37aYKJfT'],     type: 'pickone' },   // contact
    '5nvwUAswjl7':   { iid: '6g0tDFYEXV5',  choices: ['5wRWYFfWXHd'],     type: 'pickone' },   // SiriusXM app
    '6fiDthU8fpg':   { iid: '6JynDBmM3Bh',  choices: ['5vMUlkBV5sQ'],     type: 'pickone' },   // getlogin

    // Scene 1 - Final TRUE/FALSE slides
    '61C0475buWw':   { iid: '6NMWELsKdOR',  choices: ['6QEcBFAiITS'],     type: 'pickone' },   // TRUE (pre-owned pre-activate)
    '5cut3jNU2g8':   { iid: '5d7GhCfCzkc',  choices: ['6GrAdyOsnkF'],     type: 'pickone' },   // Customer confirm dealer refresh
    '5grJvo6GADs':   { iid: '6qYcOQtrgtO',  choices: ['6GNmZavELaf'],     type: 'pickone' },   // Set up username/password online

    // Scene 1 - Subaru Pick Many
    '6rcpqNX9HPq':   { iid: '62E1DNnr11Y',  choices: ['5cPTVcHjF1c','64DekoyIfbG','6p6m7XATrOx','6NYnT7NFptR'], type: 'pickmany' },

    // Scene 3/4 - Nissan TRUE/FALSE + Multi
    '5cQ6Tlo07yf':   { iid: '5ak32M3LWaM',  choices: ['6QJmpm4IuPr'],     type: 'pickone' },   // FALSE
    '6q7r68n3Vby':   { iid: '5zBjWOHYehk',  choices: ['5hNQLABOl0n'],     type: 'pickone' },   // BOTH NEW & PRE-OWNED
    '6h6GtUpejFM':   { iid: '6qYcOQtrgtO',  choices: ['63uylBeajlh'],     type: 'pickone' },   // TRUE (franchise)
  };

  // ============================================================ UTILITIES
  const _gmGet = (typeof GM_getValue === 'function') ? GM_getValue
    : (typeof GM !== 'undefined' && GM && typeof GM.getValue === 'function') ? null // async-only; fall back to localStorage
    : null;
  const _gmSet = (typeof GM_setValue === 'function') ? GM_setValue
    : (typeof GM !== 'undefined' && GM && typeof GM.setValue === 'function') ? null // async-only; fall back to localStorage
    : null;

  const GMAPI = {
    get: _gmGet || ((k, d) => { try { const v = localStorage.getItem('auto.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }),
    set: _gmSet || ((k, v) => { try { localStorage.setItem('auto.' + k, JSON.stringify(v)); } catch (e) { } }),
  };

  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;

  function stamp() { const d = new Date(); const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; }
  function rand() { return Math.random().toString(36).slice(2,6); }
  function log(...args) { if (CONFIG.debug) console.log('[elearn-auto]', new Date().toISOString(), ...args); }
  function warn(...args) { console.warn('[elearn-auto]', new Date().toISOString(), ...args); }

  // Session persistence
  let session = GMAPI.get('session') || '';
  if (!session) { session = stamp() + '-' + rand(); GMAPI.set('session', session); }
  CONFIG.session = session;

  // ============================================================ REGISTRATION AUTOFILL
  const P = 'cphContentMain_cphContentMain_PersonalDetails_';
  const REG_ID = {
    username: P + 'txtLogin',
    email: P + 'txtEmail',
    confirm_email: P + 'txtConfirmEmail',
    password: P + 'txtPassword',
    confirm_password: P + 'txtConfirmPassword',
    first_name: P + 'txtFirstName',
    last_name: P + 'txtLastName',
    dealership_search: P + 'txtCustomWorkDealershipGroupNameSearch',
    search_btn: P + 'btnCustomWorkDealershipGroupNameSearch',
    dealer_list: P + 'lstCode',
    brand: P + 'ddlCustomWorkOEM',
    terms_checkbox: P + 'chkAgree',
    register_btn: P + 'btnSave_btn',
  };

  function setVal(id, val) {
    if (!val) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.focus();
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function setSelByText(id, text) {
    if (!text) return;
    const el = document.getElementById(id);
    if (!el) return;
    for (let i = 0; i < el.options.length; i++) {
      if (el.options[i].text.trim() === text.trim()) {
        el.selectedIndex = i;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
    }
  }

  function setEmailPair() {
    const emVal = CONFIG.email || CONFIG.confirm_email || '';
    const cemVal = CONFIG.confirm_email || CONFIG.email || '';
    setVal(REG_ID.email, emVal);
    setVal(REG_ID.confirm_email, cemVal);
    const emEl = document.getElementById(REG_ID.email);
    const cemEl = document.getElementById(REG_ID.confirm_email);
    if (emEl && cemEl) {
      if (!cemEl.value && emEl.value) { cemEl.value = emEl.value; cemEl.dispatchEvent(new Event('input',{bubbles:true})); cemEl.dispatchEvent(new Event('change',{bubbles:true})); }
      else if (!emEl.value && cemEl.value) { emEl.value = cemEl.value; emEl.dispatchEvent(new Event('input',{bubbles:true})); emEl.dispatchEvent(new Event('change',{bubbles:true})); }
    }
  }

  function setPasswordPair() {
    const pwVal = CONFIG.password || CONFIG.confirm_password || '';
    const cpwVal = CONFIG.confirm_password || CONFIG.password || '';
    const pwEl = document.getElementById(REG_ID.password);
    const cpEl = document.getElementById(REG_ID.confirm_password);
    if (pwEl && pwVal) { pwEl.focus(); pwEl.value = pwVal; pwEl.dispatchEvent(new Event('input',{bubbles:true})); }
    if (cpEl && cpwVal) { cpEl.focus(); cpEl.value = cpwVal; cpEl.dispatchEvent(new Event('input',{bubbles:true})); }
    if (pwEl && cpEl) {
      if (!pwEl.value && cpEl.value) { pwEl.value = cpEl.value; pwEl.dispatchEvent(new Event('input',{bubbles:true})); }
      else if (!cpEl.value && pwEl.value) { cpEl.value = pwEl.value; cpEl.dispatchEvent(new Event('input',{bubbles:true})); }
      pwEl.dispatchEvent(new Event('change',{bubbles:true})); cpEl.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }

  function waitFor(fn, timeoutMs=20000) {
    return new Promise(resolve => {
      const t0 = Date.now();
      const timer = setInterval(() => {
        let ok = false;
        try { ok = fn(); } catch (e) { }
        if (ok) { clearInterval(timer); resolve(true); }
        else if (Date.now() - t0 > timeoutMs) { clearInterval(timer); resolve(false); }
      }, 300);
    });
  }

  function randomUsername() {
    const adjectives = ['quick', 'bright', 'calm', 'bold', 'lucky', 'sunny', 'cool', 'swift', 'happy', 'neat'];
    const nouns = ['fox', 'hawk', 'river', 'maple', 'cedar', 'otter', 'wren', 'ember', 'stone', 'cloud'];
    const a = adjectives[Math.floor(Math.random() * adjectives.length)];
    const n = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${a}${n}${num}`;
  }

  function passwordRuleError(pw) {
    if (!pw || pw.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(pw)) return 'Password must include an uppercase letter.';
    if (!/[a-z]/.test(pw)) return 'Password must include a lowercase letter.';
    if (!/[0-9]/.test(pw)) return 'Password must include a number.';
    if (!/[^A-Za-z0-9]/.test(pw)) return 'Password must include a special character.';
    return '';
  }

  function promptCredentials() {
    return new Promise((resolve) => {

      const overlay = document.createElement('div');
      overlay.id = 'elearn-cred-overlay';
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483647;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;';

      const box = document.createElement('div');
      box.style.cssText = 'position:relative;background:#fff;color:#111;width:min(560px,92vw);padding:28px 28px 22px;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.35);';

      box.innerHTML = `
        <button id="elearn-cred-x" type="button" aria-label="Close" style="position:absolute;top:10px;right:12px;border:0;background:transparent;color:#555;font-size:28px;line-height:1;cursor:pointer;padding:4px 8px;">&times;</button>
        <div style="font-size:26px;font-weight:700;margin-bottom:8px;line-height:1.2;padding-right:28px;">Account setup</div>
        <div style="font-size:14px;color:#444;margin-bottom:18px;line-height:1.5;">Enter the details to use for this SiriusXM eLearning registration. The username is random — change it if you want.</div>
        <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Username</label>
        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <input id="elearn-cred-user" type="text" autocomplete="username" placeholder="Username"
            style="flex:1;min-width:0;box-sizing:border-box;padding:12px 12px;font-size:16px;border:1px solid #bbb;border-radius:8px;outline:none;" />
          <button id="elearn-cred-rand" type="button" style="padding:11px 14px;font-size:14px;border:1px solid #bbb;background:#f5f5f5;color:#222;border-radius:8px;cursor:pointer;white-space:nowrap;">Randomize</button>
        </div>
        <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Email</label>
        <input id="elearn-cred-email" type="email" autocomplete="email" placeholder="name@example.com"
          style="width:100%;box-sizing:border-box;padding:12px 12px;font-size:16px;border:1px solid #bbb;border-radius:8px;margin-bottom:14px;outline:none;" />
        <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Password</label>
        <input id="elearn-cred-pass" type="password" autocomplete="new-password" placeholder="Password"
          style="width:100%;box-sizing:border-box;padding:12px 12px;font-size:16px;border:1px solid #bbb;border-radius:8px;margin-bottom:6px;outline:none;" />
        <div style="font-size:12px;color:#666;margin-bottom:8px;">Must include uppercase, lowercase, a number, and a special character (min 8 chars).</div>
        <label style="display:block;font-size:13px;font-weight:600;margin:10px 0 6px;">Confirm password</label>
        <input id="elearn-cred-pass2" type="password" autocomplete="new-password" placeholder="Confirm password"
          style="width:100%;box-sizing:border-box;padding:12px 12px;font-size:16px;border:1px solid #bbb;border-radius:8px;margin-bottom:6px;outline:none;" />
        <div id="elearn-cred-err" style="min-height:18px;color:#b00020;font-size:13px;margin:8px 0 10px;"></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;align-items:center;">
          <button id="elearn-cred-cancel" type="button" style="padding:11px 16px;font-size:15px;border:1px solid #bbb;background:#f5f5f5;color:#222;border-radius:8px;cursor:pointer;">Cancel</button>
          <button id="elearn-cred-ok" type="button" style="padding:11px 20px;font-size:15px;font-weight:700;border:0;background:#1a73e8;color:#fff;border-radius:8px;cursor:pointer;">Continue</button>
        </div>
      `;

      overlay.appendChild(box);
      (document.body || document.documentElement).appendChild(overlay);

      const userEl = box.querySelector('#elearn-cred-user');
      const randBtn = box.querySelector('#elearn-cred-rand');
      const emailEl = box.querySelector('#elearn-cred-email');
      const passEl = box.querySelector('#elearn-cred-pass');
      const pass2El = box.querySelector('#elearn-cred-pass2');
      const errEl = box.querySelector('#elearn-cred-err');
      const okBtn = box.querySelector('#elearn-cred-ok');
      const cancelBtn = box.querySelector('#elearn-cred-cancel');
      const xBtn = box.querySelector('#elearn-cred-x');

      // Prefill
      userEl.value = randomUsername();
      if (CONFIG.email) emailEl.value = CONFIG.email;
      if (CONFIG.password) { passEl.value = CONFIG.password; pass2El.value = CONFIG.password; }

      randBtn.addEventListener('click', () => { userEl.value = randomUsername(); userEl.focus(); });

      const submit = () => {
        const username = (userEl.value || '').trim();
        const email = (emailEl.value || '').trim();
        const pass = passEl.value || '';
        const pass2 = pass2El.value || '';
        if (!username) { errEl.textContent = 'Enter a username.'; userEl.focus(); return; }
        if (!email || !email.includes('@')) { errEl.textContent = 'Enter a valid email address.'; emailEl.focus(); return; }
        const pwErr = passwordRuleError(pass);
        if (pwErr) { errEl.textContent = pwErr; passEl.focus(); return; }
        if (pass !== pass2) { errEl.textContent = 'Passwords do not match.'; pass2El.focus(); return; }
        overlay.remove();
        resolve({ username, email, password: pass });
      };

      okBtn.addEventListener('click', submit);
      cancelBtn.addEventListener('click', () => { overlay.remove(); resolve(null); });
      if (xBtn) xBtn.addEventListener('click', () => { overlay.remove(); resolve(null); });
      [userEl, emailEl, passEl, pass2El].forEach(el => el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') { overlay.remove(); resolve(null); }
      }));
      setTimeout(() => emailEl.focus(), 50);
    });
  }

  function showNotice(message, { sticky = true, bigRed = false } = {}) {
    let el = document.getElementById('elearn-notice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'elearn-notice';
      (document.body || document.documentElement).appendChild(el);
    }
    if (bigRed) {
      el.style.cssText = 'position:fixed;left:50%;top:18%;transform:translate(-50%,-50%);z-index:2147483647;background:#d50000;color:#fff;padding:28px 36px;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.45);font-family:Arial,sans-serif;font-size:34px;font-weight:800;line-height:1.25;max-width:min(860px,92vw);text-align:center;border:6px solid #fff;letter-spacing:0.5px;pointer-events:none;';
      el.textContent = message;
      if (!document.getElementById('elearn-notice-style')) {
        const style = document.createElement('style');
        style.id = 'elearn-notice-style';
        style.textContent = '@keyframes elearnFlash{0%,100%{opacity:1;transform:translate(-50%,-50%) scale(1)}50%{opacity:.25;transform:translate(-50%,-50%) scale(1.02)}} @keyframes elearnArrowBounce{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-14px)}}';
        (document.head || document.documentElement).appendChild(style);
      }
      el.style.animation = 'elearnFlash 0.9s ease-in-out infinite';
    } else {
      el.style.cssText = 'position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;padding:16px 22px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:Arial,sans-serif;font-size:16px;line-height:1.4;max-width:min(720px,92vw);text-align:center;animation:none;';
      el.textContent = message;
    }
    el.style.display = 'block';
    if (!sticky) setTimeout(() => { if (el) el.style.display = 'none'; }, 8000);
    return el;
  }

  function findRecaptchaTarget() {
    const iframe = document.querySelector('iframe[src*="recaptcha"][src*="anchor"], iframe[title*="reCAPTCHA"], iframe[src*="google.com/recaptcha"]');
    if (iframe) return iframe.closest('.g-recaptcha') || iframe.parentElement || iframe;
    const container = document.querySelector('.g-recaptcha, [data-sitekey], #recaptcha, .recaptcha');
    if (container) return container;
    const resp = document.querySelector('#g-recaptcha-response, textarea[name="g-recaptcha-response"]');
    if (resp) return resp.parentElement || resp;
    return null;
  }

  function pointAtRecaptcha() {
    const target = findRecaptchaTarget();
    let arrow = document.getElementById('elearn-arrow');
    if (!target) return false;
    try { target.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); } catch (e) { }
    const r = target.getBoundingClientRect();
    if (!arrow) {
      arrow = document.createElement('div');
      arrow.id = 'elearn-arrow';
      (document.body || document.documentElement).appendChild(arrow);
    }
    arrow.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;color:#d50000;font-size:72px;font-weight:900;line-height:1;text-shadow:0 4px 14px rgba(0,0,0,.45);font-family:Arial,sans-serif;';
    arrow.textContent = '⬇';
    // Place arrow above the target, centered horizontally on it
    const x = r.left + (r.width / 2);
    const y = Math.max(10, r.top - 90);
    arrow.style.left = x + 'px';
    arrow.style.top = y + 'px';
    arrow.style.transform = 'translate(-50%,0)';
    arrow.style.animation = 'elearnArrowBounce 0.7s ease-in-out infinite';
    return true;
  }

  function showCongratsPopup() {
    if (document.getElementById('elearn-congrats-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'elearn-congrats-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:2147483647;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;';
    const box = document.createElement('div');
    box.style.cssText = 'background:#000;color:#fff;width:min(760px,92vw);padding:40px 32px;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6);text-align:center;border:4px solid #f90;';
    box.innerHTML = `
      <div style="font-size:54px;font-weight:900;line-height:1;margin-bottom:22px;letter-spacing:0.5px;">
        <span style="color:#fff;">Course</span><span style="background:#f90;color:#000;padding:4px 10px;border-radius:8px;margin-left:6px;">Complete</span>
      </div>
      <div style="font-size:34px;font-weight:800;line-height:1.3;margin-bottom:28px;color:#f90;">CHECK YOUR EMAIL IN 24 HOURS FOR THE CODE</div>
      <button id="elearn-congrats-close" type="button" style="padding:14px 30px;font-size:20px;font-weight:800;border:0;background:#f90;color:#000;border-radius:10px;cursor:pointer;">Close</button>
    `;
    overlay.appendChild(box);
    (document.body || document.documentElement).appendChild(overlay);
    box.querySelector('#elearn-congrats-close').addEventListener('click', () => {
      window.location.href = 'https://pornhub.com';
    });
  }

  function showHintPopup(message, { color = '#1b8f3a' } = {}) {
    let el = document.getElementById('elearn-hint-popup');
    if (!el) {
      el = document.createElement('div');
      el.id = 'elearn-hint-popup';
      (document.body || document.documentElement).appendChild(el);
    }
    el.style.cssText = `position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;background:${color};color:#fff;padding:22px 30px;border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.35);font-family:Arial,sans-serif;font-size:34px;font-weight:900;line-height:1.2;max-width:min(760px,92vw);text-align:center;border:4px solid #fff;`;
    el.textContent = message;
    el.style.display = 'block';
    return el;
  }

  function hideHintPopup() {
    const el = document.getElementById('elearn-hint-popup');
    if (el) el.style.display = 'none';
  }

  async function fillRegistration() {
    log('Filling registration form...');
    

    const creds = await promptCredentials();
    if (!creds) {
      showNotice('Registration cancelled (no credentials entered).', { sticky: true });
      log('Registration cancelled by user at credential prompt');
      return;
    }
    CONFIG.username = creds.username;
    CONFIG.email = creds.email;
    CONFIG.confirm_email = creds.email;
    CONFIG.password = creds.password;
    CONFIG.confirm_password = creds.password;

    setVal(REG_ID.username, CONFIG.username);
    setEmailPair();
    setPasswordPair();
    setVal(REG_ID.first_name, CONFIG.first_name);
    setVal(REG_ID.last_name, CONFIG.last_name);
    setSelByText(REG_ID.brand, CONFIG.brand);

    if (CONFIG.dealership_search) {
      setVal(REG_ID.dealership_search, CONFIG.dealership_search);
      const btn = document.getElementById(REG_ID.search_btn);
      if (btn) { btn.click(); log('Clicked dealership Search');  }
      const arrived = await waitFor(() => {
        const s = document.getElementById(REG_ID.dealer_list);
        return s && s.options.length > 1;
      }, 20000);
      if (arrived) {
        const list = document.getElementById(REG_ID.dealer_list);
        const options = Array.from(list.options).filter(o => o.value && !o.disabled);
        let chosen = null;
        if (CONFIG.dealership_exact) {
          chosen = options.find(o => o.text.trim() === CONFIG.dealership_exact.trim()) || null;
        }
        if (!chosen && options.length && CONFIG.dealership_select !== 'exact') {
          chosen = options[Math.floor(Math.random() * options.length)];
        }
        if (chosen) {
          list.value = chosen.value;
          list.dispatchEvent(new Event('change', { bubbles: true }));
          list.scrollIntoView({ block: 'center' });
          log('Selected dealership:', chosen.text);
          
        }
      }
    }

    // Refill after postback
    setEmailPair();
    setPasswordPair();

    // Auto-click Terms checkbox (may trigger ASP.NET postback)
    // Use sessionStorage to prevent re-clicking after postback reload
    const termsClickedKey = 'elearn_terms_clicked_' + CONFIG.session;
    const alreadyClicked = sessionStorage.getItem(termsClickedKey);

    // Wait for page to be fully ready (ASP.NET WebForms can be slow after postback)
    await waitFor(() => {
      return document.readyState === 'complete';
    }, 10000);

    const terms = document.getElementById(REG_ID.terms_checkbox);

    if (terms && !terms.checked && !alreadyClicked) {
      // First time: click and mark
      terms.click();
      terms.dispatchEvent(new Event('change', { bubbles: true }));
      sessionStorage.setItem(termsClickedKey, 'true');
      log('Clicked Terms checkbox (first time)');
      

      // Wait for postback to complete - page will reload
      await waitFor(() => {
        const t = document.getElementById(REG_ID.terms_checkbox);
        return t && t.checked;
      }, 10000);
      log('Terms postback complete');
    } else if (terms && terms.checked) {
      // Postback completed - checkbox is now checked
      log('Terms already checked (postback done)');
    } else if (alreadyClicked && terms && !terms.checked) {
      // Edge case: postback happened but checkbox got unchecked (shouldn't happen)
      log('WARNING: Terms was clicked but now unchecked - clicking again');
      terms.click();
      terms.dispatchEvent(new Event('change', { bubbles: true }));
      await waitFor(() => {
        const t = document.getElementById(REG_ID.terms_checkbox);
        return t && t.checked;
      }, 10000);
    }

    // Extra wait for ASP.NET to settle after any postback
    await new Promise(r => setTimeout(r, 1000));

    // Suppress ASP.NET WebForm_AutoFocus errors (harmless but noisy)
    const origOnError = window.onerror;
    window.onerror = (msg, url, line, col, err) => {
      if (msg && msg.includes('WebForm_AutoFocus') || msg?.includes('Cannot read properties of null')) {
        log('Suppressed ASP.NET focus error:', msg);
        return true; // suppress
      }
      return origOnError?.(msg, url, line, col, err) ?? false;
    };

    // reCAPTCHA handling: detect iframe, wait for human, auto-submit
    log('Waiting for reCAPTCHA... (click "I am not a robot" - script will auto-submit after)');
    showNotice('CLICK THE "I\'M NOT A ROBOT" CHECKBOX', { sticky: true, bigRed: true });
    

    // Find reCAPTCHA response token element (populated after checkbox click)
    const getRecaptchaToken = () => {
      const textarea = document.querySelector('#g-recaptcha-response, textarea[name="g-recaptcha-response"]');
      return textarea ? textarea.value : '';
    };

    // Scroll to and point at the reCAPTCHA. Keep updating position while waiting.
    const pointTimer = setInterval(() => { try { pointAtRecaptcha(); } catch (e) { } }, 800);
    try { pointAtRecaptcha(); } catch (e) { }

    // Monitor for reCAPTCHA token appearance (means checkbox was clicked).
    // IMPORTANT: do NOT click the reCAPTCHA checkbox and do NOT submit early.
    // Only submit after the user has solved reCAPTCHA and the token is NEW.
    const initialToken = getRecaptchaToken();
    const registerClickedKey = 'elearn_register_clicked_at_' + CONFIG.session;
    const recaptchaDone = await waitFor(() => {
      const token = getRecaptchaToken();
      const registerBtn = document.getElementById(REG_ID.register_btn);
      const lastReg = Number(sessionStorage.getItem(registerClickedKey) || 0);
      const regCooldown = Date.now() - lastReg < 45000;

      const clickRegister = (why) => {
        if (regCooldown) { log('Register clicked <45s ago - cooldown, not clicking again'); return false; }
        sessionStorage.setItem(registerClickedKey, String(Date.now()));
        setTimeout(() => {
          registerBtn.click();
          log('Clicked Register (' + why + ')');
          
        }, 500);
        return true;
      };

      // Only act on a fresh token (changed after we started waiting).
      const isFreshToken = token && token.length > 20 && token !== initialToken;
      if (isFreshToken && registerBtn) {
        return clickRegister('recaptcha token');
      }
      return false;
    }, 120000); // 2 min for human to solve CAPTCHA
    clearInterval(pointTimer);
    const arrow = document.getElementById('elearn-arrow');
    if (arrow) arrow.style.display = 'none';
    const notice = document.getElementById('elearn-notice');
    if (notice) notice.style.display = 'none';

    log('Registration submitted. Proceeding to course...');
  }

  // ============================================================ COURSE NAVIGATION
  async function onCourseCatalog() {
    log('On CourseCatalog - finding course link...');
    

    // Based on recorded session: tree-view button in li.not-completed
    // Also handle "Click to Select" or "SiriusXM e-Learning Course" buttons
    await waitFor(() => {
      // 1. Tree-view course item (recorded pattern)
      const treeBtn = document.querySelector('ul.tree-view li.not-completed button, ul.tree-view li button[onclick*="CourseMaterial"], ul.tree-view li a[href*="courseid=21"]');
      if (treeBtn) { treeBtn.click(); log('Clicked tree-view course button');  return true; }

      // 2. "Click to Select" button/link (case-insensitive; ASP.NET uses <a class="button ...">)
      const selectBtn = Array.from(document.querySelectorAll('button, input[type=button], a.button, a.btn, a.btnSubscribe, a[id*="btnSubscribe"], a[role="button"]')).find(b => {
        const t = ((b.textContent || b.value || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).toLowerCase();
        return t.includes('click to select') || t.includes('select course');
      });
      if (selectBtn) { selectBtn.click(); log('Clicked "Click to Select"');  return true; }

      // 3. Direct "SiriusXM e-Learning Course" button/link
      const courseBtn = Array.from(document.querySelectorAll('button, input[type=button], a.button, a.btn, a[href*="courseid"], a[id*="btnSubscribe"]')).find(b => {
        const t = ((b.textContent || b.value || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).toLowerCase();
        return t.includes('siriusxm e-learning course');
      });
      if (courseBtn) { courseBtn.click(); log('Clicked course title button');  return true; }

      // 4. Fallback: direct link to CourseMaterial
      const link = document.querySelector('a[href*="CourseMaterial.aspx?courseid=21"]');
      if (link) { link.click(); log('Clicked direct CourseMaterial link'); return true; }

      return false;
    }, 30000);
  }

  // On-page status chip so the flow is visible without DevTools
  function showStatus(msg) {
    try {
      let el = document.getElementById('elearn-auto-status');
      if (!el) {
        el = document.createElement('div');
        el.id = 'elearn-auto-status';
        (document.body || document.documentElement).appendChild(el);
      }
      el.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;background:#0b57d0;color:#fff;font:14px/1.4 Arial,sans-serif;padding:12px 16px;border:3px solid #fff;border-radius:10px;max-width:420px;pointer-events:none;opacity:.96;box-shadow:0 8px 24px rgba(0,0,0,.35);';
      el.textContent = 'elearn-auto: ' + msg;
    } catch (e) { /* ignore */ }
  }

  // Find a clickable by text or value, across the document and same-origin iframes
  function findClickable(matchFn) {
    const sel = 'button, input[type=button], input[type=submit], a, [role=button], [onclick]';
    const search = (doc) => {
      const els = Array.from(doc.querySelectorAll(sel));
      const hit = els.find(matchFn);
      if (hit) return hit;
      for (const fr of Array.from(doc.querySelectorAll('iframe'))) {
        try {
          const inner = fr.contentDocument;
          if (inner) { const r = search(inner); if (r) return r; }
        } catch (e) { /* cross-origin iframe - skip */ }
      }
      return null;
    };
    return search(document);
  }

  // portal.aspx?courseid=21 - course entry page with a Start button
  async function onPortal() {
    log('On portal.aspx - looking for Start button...', 'url:', location.href);
    
    showStatus('on course portal, looking for Start button...');

    // Click Start only once per 90s (stops the postback loop, but can never
    // get permanently stuck). __elearnAuto.reset() clears it immediately.
    const startClickedKey = 'elearn_portal_start_' + CONFIG.session;
    const lastStart = Number(sessionStorage.getItem(startClickedKey) || 0);
    const sinceStart = Date.now() - lastStart;
    if (sinceStart < 90000) {
      log('Start clicked', Math.round(sinceStart/1000) + 's ago - waiting', Math.round((90000-sinceStart)/1000) + 's before retry.');
      
      showStatus('Start clicked ' + Math.round(sinceStart/1000) + 's ago - retries in ' + Math.round((90000-sinceStart)/1000) + 's (or __elearnAuto.reset())');
      return;
    }
    const markStartClicked = () => sessionStorage.setItem(startClickedKey, String(Date.now()));

    const candidates = Array.from(document.querySelectorAll('button, input[type=button], input[type=submit], a[href], [role=button]'));
    log('Found', candidates.length, 'candidates:', candidates.map(b => ({ tag: b.tagName, text: (b.textContent || '').trim().slice(0,50), id: b.id, class: String(b.className).slice(0,40), value: b.value })));

    const found = await waitFor(() => {
      const norm = (s) => (s || '').trim().toLowerCase();

      // "Start" / "Launch" / "Begin" / etc. - avoid matching "Restart" etc.
      const startBtn = findClickable(b => {
        const txt = norm(b.textContent) || norm(b.value) || norm(b.getAttribute('aria-label')) || norm(b.getAttribute('title'));
        const id = norm(b.id);
        return /^(start|start course|start now|begin|resume|launch|launch course|open course|continue|go|enter|play|click to select)$/.test(txt)
          || /\b(click to start|start course|launch course|open course|click to select)\b/.test(txt)
          || id.includes('btnsubscribe');
      });
      if (startBtn) {
        markStartClicked();
        startBtn.scrollIntoView({ block: 'center' });
        startBtn.click();
        log('Clicked Start:', startBtn.tagName, startBtn.id || startBtn.className);
        
        showStatus('clicked Start - course should open');
        return true;
      }
      return false;
    }, 30000);

    if (!found) {
      showStatus('no Start button found - check console for candidates');
      
    }
  }

  async function onCourseMaterial() {
    log('On CourseMaterial/Portal - launching SCORM...', 'url:', location.href);
    
    showStatus('on course launch page, looking for launch button...');

    // Guard: clicking launches the course in a NEW TAB and postbacks this page.
    // Instead of giving up when the guard is hot, WAIT it out then continue -
    // a hot guard must never leave the page stuck.
    const launchClickedKey = 'elearn_launch_clicked_' + CONFIG.session;
    const pageTextNow = document.body ? (document.body.textContent || '') : '';
    if (/100\s*%/.test(pageTextNow) && /(completed|score)/i.test(pageTextNow)) {
      sessionStorage.removeItem(launchClickedKey); // completed course: allow re-take
    }
    const lastLaunch = Number(sessionStorage.getItem(launchClickedKey) || 0);
    const waitLeft = 90000 - (Date.now() - lastLaunch);
    if (waitLeft > 0) {
      log('Launch clicked recently - waiting', Math.round(waitLeft/1000) + 's then retrying on this page.');
      showStatus('waiting ' + Math.round(waitLeft/1000) + 's before retry (or __elearnAuto.reset())');
      await new Promise(r => setTimeout(r, waitLeft));
      showStatus('retrying launch click now...');
    }

    const markClicked = () => sessionStorage.setItem(launchClickedKey, String(Date.now()));

    // Debug: log all candidates once
    const allCandidates = Array.from(document.querySelectorAll('button, input[type=button], input[type=submit], a[href]'));
    log('Found', allCandidates.length, 'buttons/links:', allCandidates.map(b => ({ tag: b.tagName, text: (b.textContent || '').trim().slice(0,50), id: b.id, class: String(b.className).slice(0,40), value: b.value })));

    const norm = (s) => (s || '').trim().toLowerCase();

    // Pick the best launch target on this page, in priority order
    const pickTarget = () => {
      // 1. Tree-view button whose text names the course (not just any tree item)
      const treeBtns = Array.from(document.querySelectorAll('#cphContentMain_cphContentMain_ceTree_Panel1 ul.tree-view.progress-tree-view li button, ul.tree-view.progress-tree-view li button'));
      const namedTree = treeBtns.find(b => /siriusxm/i.test(b.textContent || ''));
      if (namedTree) return { el: namedTree, kind: 'course_tree', desc: (namedTree.textContent || '').trim().slice(0, 60) };
      if (treeBtns.length === 1) return { el: treeBtns[0], kind: 'course_tree', desc: (treeBtns[0].textContent || '').trim().slice(0, 60) };

      // 2. "Click to Select"
      const selectBtn = findClickable(b => norm(b.textContent).includes('click to select') || norm(b.value).includes('click to select'));
      if (selectBtn) return { el: selectBtn, kind: 'click_to_select', desc: 'Click to Select' };

      // 3. Any clickable naming the course
      const named = findClickable(b => (b.textContent || '').includes('SiriusXM e-Learning Course') || (b.value || '').includes('SiriusXM e-Learning Course'));
      if (named) return { el: named, kind: 'scorm_launch', desc: (named.textContent || named.value || '').trim().slice(0, 60) };

      // 4. Submit inside main form
      const form = document.querySelector('form#form1, form[action*="launch"], form');
      const submitBtn = form && form.querySelector('input[type=submit], button[type=submit], button:not([type])');
      if (submitBtn) return { el: submitBtn, kind: 'form_submit', desc: 'form submit' };

      return null;
    };

    // Extract the launch URL the button would open in a popup, e.g.
    // onclick="...OpenCourseInTab('/pages/launch/launch.aspx?cid=...&courseid=21');theForm.submit();"
    const launchUrlFrom = (el) => {
      const oc = el && el.getAttribute && (el.getAttribute('onclick') || '');
      const m = oc.match(/OpenCourseInTab\(\s*'([^']+)'/i);
      return m ? m[1] : null;
    };

    const target = await waitFor(pickTarget, 30000);
    const t = pickTarget();
    if (!t) {
      showStatus('no launch button found - check console for candidates');
      
      return;
    }

    // Preferred path: navigate this tab directly to the launch URL.
    // (Popup from a programmatic click is blocked by the browser, so we
    //  never rely on OpenCourseInTab/window.open succeeding.)
    const directUrl = launchUrlFrom(t.el);
    markClicked();
    if (directUrl) {
      log('Navigating directly to launch URL:', directUrl);
      
      showStatus('opening course directly (bypassing blocked popup)...');
      await new Promise(r => setTimeout(r, 800));
      location.assign(directUrl);
      return;
    }

    // Fallback: click rounds (plain click, then full mouse sequence)
    const realClick = (el) => {
      el.scrollIntoView({ block: 'center' });
      const opts = { bubbles: true, cancelable: true, button: 0 };
      try { el.dispatchEvent(new PointerEvent('pointerdown', opts)); } catch (e) { }
      el.dispatchEvent(new MouseEvent('mousedown', opts));
      try { el.dispatchEvent(new PointerEvent('pointerup', opts)); } catch (e) { }
      el.dispatchEvent(new MouseEvent('mouseup', opts));
      el.click();
    };

    log('No launch URL in onclick - clicking', t.kind, ':', t.desc);
    showStatus('clicking ' + t.kind + '...');
    t.el.click();
    
    await new Promise(r => setTimeout(r, 8000));
    realClick(t.el);
    showStatus('sent full mouse sequence - if still no tab, check popup blocker');
    
  }

  async function onCourseLauncher() {
    log('On CourseLauncher - waiting for redirect to content...');
    
    // This page auto-redirects to index_lms.html
    await waitFor(() => location.href.includes('index_lms.html'), 30000);
  }

  // ============================================================ STORYLINE QUIZ AUTOMATION
  // Uses window.DS runtime API (exposed on page) to select choices and submit
  let dsReady = false;
  let currentSlideId = null;
  let answeredSlides = new Set();
  const answerAttempts = {};

  function getDS() {
    return W.DS;
  }

  function waitForDS(timeoutMs=30000) {
    return new Promise(resolve => {
      const t0 = Date.now();
      const timer = setInterval(() => {
        if (W.DS && W.DS.playerGlobals && W.DS.playerGlobals.presentation) {
          clearInterval(timer); dsReady = true; resolve(true);
        } else if (Date.now() - t0 > timeoutMs) {
          clearInterval(timer); resolve(false);
        }
      }, 500);
    });
  }

  function getCurrentSlide() {
    const DS = getDS();
    if (!DS) return null;
    try {
      const wm = DS.windowManager;
      if (wm && wm.getCurrentWindowSlide) {
        const slide = wm.getCurrentWindowSlide();
        if (slide) return slide;
      }
      if (DS.playerGlobals && DS.playerGlobals.presentation) {
        const pres = DS.playerGlobals.presentation;
        if (pres.getCurrentSlide) return pres.getCurrentSlide();
      }
    } catch (e) { }
    return null;
  }

  // ---------------------------------------------------------------- DOM helpers
  function isVisible(el) {
    if (!el) return false;
    if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  // Storyline listens for mousedown/mouseup ("release"), not click.
  // NOTE: no {view} in the init - the userscript sandbox's window is a proxy,
  // not a native Window, and the MouseEvent constructor rejects it.
  function mouseSequence(el) {
    if (!el) return false;
    try { el.scrollIntoView({ block: 'center' }); } catch (e) { }
    const opts = { bubbles: true, cancelable: true, button: 0 };
    try { el.dispatchEvent(new PointerEvent('pointerdown', opts)); } catch (e) { }
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    try { el.dispatchEvent(new PointerEvent('pointerup', opts)); } catch (e) { }
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.dispatchEvent(new MouseEvent('click', opts));
    return true;
  }

  function accControls() {
    return Array.from(document.querySelectorAll('.acc-shadow-el')).filter(isVisible);
  }

  function clickAccByLabel(re) {
    const c = accControls().find(b => re.test(((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).trim()));
    if (c) {
      c.click();
      log('Clicked acc control:', (c.getAttribute('aria-label') || c.textContent || '').trim().slice(0, 50));
      
      return true;
    }
    return false;
  }

  function findChoiceElement(choiceId) {
    // data-model-id keeps the original object id (the DOM id gets uniqueDomId-*)
    let el = document.querySelector(`[data-model-id="${choiceId}"]`);
    if (el) return el;
    // acc shadow input/button tied to the object id
    el = document.querySelector(`#acc-${choiceId}, [id^="acc-${choiceId}-"], [aria-labelledby~="acc-${choiceId}"]`);
    if (el) return el.closest('.acc-shadow-el') || el;
    return null;
  }

  // All slide-object models on the current slide (all layers)
  function getSlideObjects() {
    const slide = getCurrentSlide();
    if (!slide) return [];
    const out = [];
    try {
      (slide.slideLayers() || []).forEach(L => {
        try { (L.objects() || []).forEach(o => out.push(o)); } catch (e) { }
      });
    } catch (e) { }
    return out;
  }

  // Most reliable: run the object's own onrelease actions via the runtime model,
  // exactly like a real click would.
  function clickChoiceModel(choiceId) {
    const obj = getSlideObjects().find(o => o.id === choiceId);
    if (!obj || typeof obj.executePlayerEvent !== 'function') return false;
    try {
      obj.executePlayerEvent('onrelease');
      log('Executed onrelease via model:', choiceId);
      return true;
    } catch (e) {
      warn('Model onrelease failed:', choiceId, e && e.message);
      return false;
    }
  }

  function clickChoice(choiceId) {
    // 1. Direct model event (reliable)
    if (clickChoiceModel(choiceId)) {
      
      return true;
    }
    // 2. DOM fallback - deepest visual element so target resolution matches a real click
    const el = findChoiceElement(choiceId);
    if (!el) {
      warn('Choice element not found:', choiceId);
      
      return false;
    }
    const inner = el.querySelector('svg use') || el.querySelector('svg path') || el.querySelector('svg')
      || el.querySelector('input') || el.querySelector('button') || el;
    mouseSequence(inner);
    log('Clicked choice via DOM:', choiceId, 'on', inner.tagName);
    
    return true;
  }

  // Extract visible text from an object model's textLib
  function objectText(o) {
    let out = '';
    try {
      const tl = o.get('textLib') || [];
      tl.forEach(t => {
        const vt = (t && typeof t.get === 'function') ? (t.get('vartext') || {}) : (t.vartext || {});
        (vt.blocks || []).forEach(b => (b.spans || []).forEach(s => { out += s.text || ''; }));
      });
    } catch (e) { }
    return out.trim();
  }

  // Click a button object found by its on-screen text (CONTINUE, SUBMIT, ...).
  // Only considers objects that are actually visible right now.
  function clickObjectByText(re) {
    const objs = getSlideObjects();
    for (const o of objs) {
      if (!o || typeof o.executePlayerEvent !== 'function') continue;
      if (o.get && !o.get('defaultAction')) continue; // buttons only
      const txt = objectText(o);
      if (!txt || !re.test(txt)) continue;
      const el = document.querySelector(`[data-model-id="${o.id}"]`);
      if (!isVisible(el)) continue;
      try {
        o.executePlayerEvent('onrelease');
        log('Executed onrelease on', o.id, '| text:', txt.slice(0, 30));
        
        return true;
      } catch (e) { }
    }
    return false;
  }

  // Generic "move forward" - prefers explicit CONTINUE/SUBMIT/RESUME controls,
  // then the frame NEXT button.
  async function advance() {
    // Retry layer first: if an incorrect layer is up, click TRY AGAIN and re-arm
    if (clickObjectByText(/^try again$/i) || clickAccByLabel(/^try again$/i)) {
      answeredSlides.delete(currentSlideId);
      return 'retry';
    }
    if (clickObjectByText(/^(continue|next|resume|ok|begin|start)$/i)) return 'object';
    if (clickAccByLabel(/^(continue|next|resume|ok|begin|start|submit)$/i)) return 'acc';
    const next = document.querySelector('button#next');
    if (next && !next.disabled && isVisible(next)) {
      next.click();
      log('Clicked frame NEXT');
      
      return 'next';
    }
    // Storyline modern player sometimes renders NEXT as a visible label/span.
    const nextLabel = Array.from(document.querySelectorAll('[data-ref="label"], button, [role="button"], [aria-label]')).find(el => {
      if (!isVisible(el)) return false;
      const t = ((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '')).trim().toLowerCase();
      return t === 'next' || t === 'continue' || t === 'submit';
    });
    if (nextLabel) {
      const clickable = nextLabel.closest('button, [role="button"], [data-acc-text], .acc-shadow-el') || nextLabel;
      mouseSequence(clickable);
      log('Clicked NEXT label/button via DOM:', (nextLabel.textContent || '').trim().slice(0, 30));
      
      return 'next_label';
    }
    if (clickObjectByText(/continue|resume|submit|ok|next/i)) return 'object2';
    if (clickAccByLabel(/continue|resume|submit|ok|next/i)) return 'acc2';

    // Stuck dump (once per slide): what's actually visible right now
    if (dumpSlide !== currentSlideId) {
      dumpSlide = currentSlideId;
      const vis = Array.from(document.querySelectorAll('[data-model-id]')).filter(isVisible);
      log('STUCK DUMP on', currentSlideId, '- visible objects:',
        vis.map(el => el.getAttribute('data-model-id')).slice(0, 30));
      const objs = getSlideObjects();
      log('Model texts:', objs.slice(0, 30).map(o => ({ id: o.id, txt: objectText(o).slice(0, 40), def: o.get && o.get('defaultAction') })));
      const accs = accControls().map(b => ({ label: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 40), tag: b.tagName, cls: String(b.className).slice(0, 30) }));
      log('Acc controls:', accs);
    }
    return null;
  }

  async function answerSlide(slide) {
    const slideId = (slide && (slide.id || slide.absoluteId)) || currentSlideId;
    currentSlideId = slideId;
    if (!slideId) return false;
    const key = ANSWER_KEY[slideId];
    if (!key) return false;
    if (answeredSlides.has(slideId)) { hideHintPopup(); return true; }

    log('Answering slide:', slideId, 'type:', key.type, 'choices:', key.choices);

    let clicked = false;
    for (const cid of key.choices) {
      if (cid && !cid.startsWith('auto')) {
        clicked = clickChoice(cid) || clicked;
        await new Promise(r => setTimeout(r, 350));
      }
    }

    // Special fallback for known problematic true/false slide: click visible "True".
    if (slideId === '61C0475buWw') {
      const trueEl = Array.from(document.querySelectorAll('[data-ref="label"], [data-acc-text], .acc-shadow-el, button, [role="button"], div, span'))
        .find(el => isVisible(el) && ((el.textContent || '').trim().toLowerCase() === 'true'));
      if (trueEl) {
        const clickable = trueEl.closest('[data-acc-text], .acc-shadow-el, button, [role="button"]') || trueEl;
        mouseSequence(clickable);
        try { clickable.click(); } catch (e) { }
        log('Fallback clicked TRUE by visible text on', slideId);
        clicked = true;
      }
    }

    // Verify the choices actually registered as checked in the DOM; if not,
    // retry via the DOM mouse sequence once. Cap attempts per slide so a
    // choice that toggles can't be re-clicked forever.
    await new Promise(r => setTimeout(r, 600));
    const checkedCount = document.querySelectorAll('.acc-shadow-el input:checked, .acc-shadow-el [aria-checked="true"]').length;
    log('Checked controls after selection:', checkedCount);
    answerAttempts[slideId] = (answerAttempts[slideId] || 0) + 1;
    if (checkedCount === 0 && answerAttempts[slideId] <= 3) {
      try {
        for (const cid of key.choices) {
          const el = findChoiceElement(cid);
          if (el) { mouseSequence(el.querySelector('svg use') || el.querySelector('svg') || el); log('Retried via DOM sequence:', cid); }
        }
      } catch (e) {
        warn('DOM retry failed:', e && e.message);
      }
      if (slideId === '61C0475buWw') showHintPopup('Click on TRUE');
      return true; // let the next tick advance / retry
    }

    if (slideId === '61C0475buWw' && checkedCount === 0) {
      showHintPopup('Click on TRUE');
    } else {
      hideHintPopup();
    }

    // Pick-many needs an explicit SUBMIT; pick-one evaluates on choice release.
    if (key.type === 'pickmany') {
      await new Promise(r => setTimeout(r, 400));
      if (!clickObjectByText(/^submit$/i)) clickAccByLabel(/submit/i);
    }

    answeredSlides.add(slideId);
    
    return true;
  }

  let lastSlide = null;
  let lastAdvanceAt = 0;
  let lastAdvanceSlide = null;
  let dumpSlide = null;
  let busy = false;

  async function tick() {
    if (busy) return;
    busy = true;
    try {
      const slide = getCurrentSlide();
      const slideId = slide && (slide.id || slide.absoluteId);
      if (!slideId) return;

      if (slideId !== lastSlide) {
        lastSlide = slideId;
        currentSlideId = slideId;
        hideHintPopup();
        log('Slide:', slideId);
        showStatus('slide ' + slideId + (ANSWER_KEY[slideId] ? ' (known quiz)' : ''));
        
        await new Promise(r => setTimeout(r, 900)); // let the slide render
      }

      const key = ANSWER_KEY[slideId];
      if (key && !answeredSlides.has(slideId)) {
        showStatus('answering quiz slide ' + slideId);
        await answerSlide(slide);
        return;
      }

      // Content slide, or already-answered quiz slide: move forward
      // (CONTINUE layer first, then NEXT). Throttled to one action / 2.5s.
      const now = Date.now();
      if (lastAdvanceSlide === slideId && now - lastAdvanceAt < 2500) return;
      lastAdvanceAt = now;
      lastAdvanceSlide = slideId;
      const how = await advance();
      if (how) { log('Advanced via', how, 'on', slideId); showStatus('advanced (' + how + ') on ' + slideId); }
      else { showStatus('stuck on ' + slideId + (key ? ' (answered)' : ' (no key)')); }
    } finally {
      busy = false;
    }
  }

  async function monitorSlides() {
    log('Starting slide monitor...');
    await waitForDS();

    const DS = getDS();
    if (!DS) { warn('DS not available'); return; }

    // Skip animations once, if the runtime variable exists
    try {
      const v = DS.resolver.resolvePath('_player.Skip_Animations', DS.presentation);
      if (v && typeof v.value === 'function' && v.value() !== true) { v.value(true); log('Set Skip_Animations = true'); }
    } catch (e) { }

    // React to slide events (resolve the slide ourselves - the event arg is unreliable)
    if (DS.pubSub && DS.events && DS.events.slide) {
      DS.pubSub.on(DS.events.slide.STARTED, () => { tick(); });
    }

    // Main loop
    const poll = setInterval(async () => {
      if (location.href.includes('goodbye.html') || location.href.includes('CourseMaterial.aspx')) {
        clearInterval(poll);
        log('Course complete or returned to LMS');
        
        showCongratsPopup();
        return;
      }
      const bodyText = ((document.body && document.body.innerText) || '').toLowerCase();
      if (bodyText.includes('congratulations') && (bodyText.includes('complete') || bodyText.includes('passed') || bodyText.includes('course'))) {
        showCongratsPopup();
      }
      await tick();
    }, 1500);
  }

  // ============================================================ GOODBYE / COMPLETION
  async function onGoodbye() {
    log('On goodbye.html - course completed');
    
    showCongratsPopup();
  }

  async function onCourseMaterialReturn() {
    log('Back on CourseMaterial - checking score');
    
    await waitFor(() => {
      const text = document.body.textContent || '';
      if (text.includes('100%') || text.includes('Score 100') || text.includes('Completed')) {
        log('CONFIRMED: Score 100%, Status Completed');
        
        showCongratsPopup();
        return true;
      }
      return false;
    }, 10000);
  }

  // ============================================================ MAIN ROUTER
  async function run() {
    log('=== elearn-auto START ===', 'session:', CONFIG.session, 'url:', location.href);
    

    const url = location.href;

    if (url.includes('Registration.aspx')) {
      await fillRegistration();
    }
    else if (url.includes('CourseCatalog.aspx')) {
      await onCourseCatalog();
    }
    else if (url.includes('portal.aspx')) {
      await onPortal();
    }
    else if (url.includes('CourseMaterial.aspx')) {
      if (url.includes('goodbye') || document.referrer?.includes('goodbye')) {
        await onCourseMaterialReturn();
      } else {
        await onCourseMaterial();
      }
    }
    else if (url.includes('launch/CourseLauncher.aspx')) {
      await onCourseLauncher();
    }
    else if (url.includes('index_lms.html')) {
      await monitorSlides();
    }
    else if (url.includes('goodbye.html')) {
      await onGoodbye();
    }
    else {
      log('Unmatched page:', url);
    }
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  // Expose for debugging
  W.__elearnAuto = {
    version: '0.1.0',
    session: CONFIG.session,
    answerKey: ANSWER_KEY,
    answeredSlides,
    log: log,
    // Re-arm the launch/terms guards (e.g. before a fresh course attempt in the same tab)
    reset: () => {
      Object.keys(sessionStorage).filter(k => k.startsWith('elearn_')).forEach(k => sessionStorage.removeItem(k));
      log('Guards reset - reload the page to re-run');
    },
  };
})();
