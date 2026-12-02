/* Vultrix Global: opt-in analytics, no enquiry contents. */
(function () {
  "use strict";
  var ID = "G-V8ZZEDY1JB", KEY = "vultrix_analytics_consent_v1", MAX_AGE = 180 * 86400000;
  var live = location.protocol === "https:" && /^(www\.)?vultrixglobal\.com$/i.test(location.hostname);
  var disabledKey = "ga-disable-" + ID;
  var active = false, started = false, choice = null;
  var banner = document.getElementById("vg-cookie-banner");
  var prefs = document.getElementById("vg-cookie-settings");
  var accept = document.getElementById("vg-cookie-accept");
  var reject = document.getElementById("vg-cookie-reject");
  if (!banner || !prefs || !accept || !reject) return;
  window[disabledKey] = true;
  function read() {
    try {
      var x = JSON.parse(localStorage.getItem(KEY) || "null");
      if (x && (x.value === "accepted" || x.value === "rejected") &&
          typeof x.at === "number" && Date.now() - x.at < MAX_AGE && Date.now() >= x.at) return x.value;
    } catch (_) {}
    return null;
  }
  function store(value) {
    choice = value;
    try { localStorage.setItem(KEY, JSON.stringify({value:value,at:Date.now()})); } catch (_) {}
  }
  function setVisible(show) { banner.hidden = !show; prefs.setAttribute("aria-expanded", String(show)); }
  function clearCookies() {
    var names = document.cookie.split(";").map(function(s){return s.trim().split("=")[0];});
    names.forEach(function(name) {
      if (!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) return;
      var expired = name + "=; Max-Age=0; path=/; SameSite=Lax; Secure";
      document.cookie = expired;
      document.cookie = expired + "; domain=vultrixglobal.com";
      document.cookie = expired + "; domain=" + location.hostname;
    });
  }
  function referrer() {
    try { var u = new URL(document.referrer); return /^https?:$/.test(u.protocol) ? u.origin + "/" : ""; }
    catch (_) { return ""; }
  }
  function start() {
    if (!live || choice !== "accepted" || started) return;
    started = true; active = true;
    window[disabledKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("js",new Date());
    window.gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false,page_location:"https://vultrixglobal.com/",page_referrer:referrer(),page_title:"Vultrix Global"});
    window.gtag("event","page_view",{page_location:"https://vultrixglobal.com/",page_referrer:referrer(),page_title:"Vultrix Global"});
    var tag = document.createElement("script");
    tag.async = true; tag.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(tag);
  }
  function apply(value) {
    store(value); setVisible(false);
    if (value === "accepted") { start(); return; }
    active = false; window[disabledKey] = true;
    clearCookies();
    if (started) location.reload();
  }
  window.vultrixTrackContact = function(channel, placement) {
    if (!active || choice !== "accepted" || !live || typeof window.gtag !== "function") return;
    if (channel !== "whatsapp" && channel !== "email") return;
    if (["hero","contact","mobile","enquiry_form"].indexOf(placement) === -1) return;
    window.gtag("event",channel + "_click",{contact_location:placement,send_to:ID});
  };
  document.addEventListener("click",function(event) {
    var a = event.target.closest && event.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var placement = a.closest(".mobile-quick") ? "mobile" : (a.closest(".hero") ? "hero" : "contact");
    if (/^https:\/\/wa\.me\//i.test(href)) window.vultrixTrackContact("whatsapp",placement);
    if (/^mailto:/i.test(href)) window.vultrixTrackContact("email",placement);
  },true);
  accept.addEventListener("click",function(){apply("accepted");prefs.focus({preventScroll:true});});
  reject.addEventListener("click",function(){apply("rejected");prefs.focus({preventScroll:true});});
  prefs.addEventListener("click",function(){setVisible(banner.hidden);if(!banner.hidden)accept.focus({preventScroll:true});});
  choice = read();
  if (choice !== "accepted") clearCookies();
  setVisible(!choice || location.hash === "#cookie-preferences");
  if (choice === "accepted") start();
  window.addEventListener("storage",function(e){
    if(e.key !== KEY) return;
    var next = read();
    if(next === "accepted") {choice = next;setVisible(false);start();}
    else {active=false;window[disabledKey]=true;clearCookies();if(started)location.reload();else{choice=next;setVisible(!next);}}
  });
})();
