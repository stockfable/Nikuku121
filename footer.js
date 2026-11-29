/* footer.js - shared bottom navigation
   Shadow DOM use kora hoyeche, tai kono page-er CSS (jemon .plus, a{}, svg{}) footer-ke bodlate parbe na.
   Sob page-e ekই footer, ekই jaygay thakbe.
   Middle (+) button-e tap korle "Post" ar "Story" er popup ashe. */
(function () {
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^\/]*(\?.*)?$/, '') : '';

  var TABS = [
    { id: 'home',    label: 'Home',    href: 'index.html',       match: ['index', ''] },
    { id: 'videos',  label: 'Videos',  href: 'videos.html',      match: ['videos', 'video'] },
    { id: 'create',  label: '',        href: 'create-post.html', match: ['create-post', 'create-story'], center: true },
    { id: 'friends', label: 'Friends', href: 'friend.html',      match: ['friend', 'friends'] },
    { id: 'me',      label: 'Me',      href: 'profile.html',     match: ['profile'] }
  ];

  /* (+) popup: ekhane page-er naam bodlano jabe */
  var POST_PAGE  = 'create-post.html';
  var STORY_PAGE = 'create-story.html';

  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.8 12 3.5l8.5 7.3"/><path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h3.2v-5.2h3.6v5.2H17a1.5 1.5 0 0 0 1.5-1.5V9.5"/></svg>',
    videos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3.5"/><path d="M10.2 9.4v5.2l4.4-2.6z" fill="currentColor"/></svg>',
    friends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.4-3.1 2.8-5 6-5s5.6 1.9 6 5"/><path d="M16.2 5.6a3 3 0 0 1 0 5.8"/><path d="M18 14.9c1.7.6 2.8 2.2 3 4.6"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.5-3.8 3.4-6 7.5-6s7 2.2 7.5 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    post: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="3.5"/><path d="M7.5 9h9M7.5 12.5h9M7.5 16h5"/></svg>',
    story: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" stroke-dasharray="3.2 2.6"/><path d="M12 8.5v7M8.5 12h7"/></svg>'
  };

  /* Page-er (outside) CSS: host element + body padding */
  var pageCss =
    '#appFooter{display:block!important;position:fixed!important;left:0!important;right:0!important;bottom:0!important;' +
    'z-index:900!important;margin:0!important;padding:0!important;border:0!important;transform:none!important;' +
    'height:calc(64px + env(safe-area-inset-bottom,0px))!important}' +
    'body.sheet-open #appFooter{display:none!important}' +
    'body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}';

  /* Shadow DOM-er vitorer CSS: page theke puropuri alada */
  var shadowCss =
    '*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}' +
    '.bar{all:initial;box-sizing:border-box;display:flex;align-items:center;justify-content:space-around;width:100%;height:100%;' +
    'padding:0 6px env(safe-area-inset-bottom,0px);background:rgba(17,17,20,.96);' +
    '-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid #27272a;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.2}' +
    'a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:100%;' +
    'color:#8b8b95;text-decoration:none;font-size:11px;font-weight:600;position:relative;transition:color .2s,transform .15s}' +
    'a:active{transform:scale(.92)}' +
    'a svg{width:25px;height:25px;display:block;transition:transform .2s}' +
    'a span{font-size:11px;font-weight:600;color:inherit}' +
    'a.active{color:#ff3d81}' +
    'a.active svg{transform:translateY(-1px) scale(1.08);filter:drop-shadow(0 0 6px rgba(255,61,129,.55))}' +
    'a.active::before{content:"";position:absolute;top:0;left:50%;margin-left:-14px;width:28px;height:3px;border-radius:0 0 4px 4px;' +
    'background:linear-gradient(90deg,#ff3d81,#9855f5)}' +
    'a.center{flex:0 0 64px}' +
    'a.center.active::before{display:none}' +
    'a.center .fab{width:50px;height:50px;margin-top:-22px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
    'background:linear-gradient(135deg,#ff3d81,#9855f5);border:4px solid #111114;box-shadow:0 6px 16px rgba(255,61,129,.4);position:relative;' +
    'transition:transform .25s}' +
    'a.center .fab svg{width:22px;height:22px;filter:none;transform:none}' +
    'a.center.open .fab{transform:rotate(45deg)}' +
    '.bar{position:relative;z-index:3}' +

    /* Post / Story popup */
    '.pop-back{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .2s;z-index:1}' +
    '.pop-back.show{opacity:1;pointer-events:auto}' +
    '.pop{position:fixed;left:50%;bottom:calc(78px + env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 32px));' +
    'transform:translateX(-50%) translateY(14px) scale(.96);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:2;' +
    'background:#17171b;border:1px solid #27272a;border-radius:22px;padding:8px;box-shadow:0 14px 40px rgba(0,0,0,.6);' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
    '.pop.show{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0) scale(1)}' +
    '.pop:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-7px;width:14px;height:14px;background:#17171b;' +
    'border-right:1px solid #27272a;border-bottom:1px solid #27272a;transform:rotate(45deg)}' +
    '.opt{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;padding:12px;border-radius:16px;cursor:pointer;' +
    'color:#fff;-webkit-tap-highlight-color:transparent;transition:background .15s}' +
    '.opt:active{background:rgba(255,255,255,.07)}' +
    '.opt .ic{width:46px;height:46px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center}' +
    '.opt .ic svg{width:23px;height:23px}' +
    '.opt.p .ic{background:linear-gradient(135deg,#ff3d81,#ff7a59)}' +
    '.opt.s .ic{background:linear-gradient(135deg,#9855f5,#4f8cff)}' +
    '.opt b{display:block;font-size:16px;font-weight:700}' +
    '.opt small{display:block;font-size:12.5px;color:#8b8b95;margin-top:2px;font-weight:500}';

  function currentPage() {
    var p = location.pathname.replace(/\/+$/, '');
    p = (p.split('/').pop() || '').toLowerCase();
    return p.replace(/\.html?$/, '');
  }

  function init() {
    var old = document.querySelectorAll('#appFooter');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);

    if (!document.getElementById('appFooterStyle')) {
      var style = document.createElement('style');
      style.id = 'appFooterStyle';
      style.textContent = pageCss;
      document.head.appendChild(style);
    }

    var page = currentPage();

    var html = TABS.map(function (t) {
      var active = t.match.indexOf(page) !== -1 ? ' active' : '';
      var href = BASE + t.href;
      if (t.center) {
        return '<a class="center' + active + '" href="' + href + '" aria-label="Create"><span class="fab">' + ICONS.plus + '</span></a>';
      }
      return '<a class="' + active.trim() + '" href="' + href + '">' + ICONS[t.id] + '<span>' + t.label + '</span></a>';
    }).join('');

    var popHtml =
      '<div class="pop-back"></div>' +
      '<div class="pop" role="menu">' +
        '<button class="opt p" data-href="' + BASE + POST_PAGE + '"><span class="ic">' + ICONS.post + '</span>' +
          '<span><b>Post</b><small>Share a photo, video or text</small></span></button>' +
        '<button class="opt s" data-href="' + BASE + STORY_PAGE + '"><span class="ic">' + ICONS.story + '</span>' +
          '<span><b>Story</b><small>Share a moment for 24 hours</small></span></button>' +
      '</div>';

    var host = document.createElement('div');
    host.id = 'appFooter';
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' + shadowCss + '</style><nav class="bar">' + html + '</nav>' + popHtml;
    document.body.appendChild(host);

    /* popup open / close */
    var plus = root.querySelector('a.center'),
        pop = root.querySelector('.pop'),
        back = root.querySelector('.pop-back');
    function isOpen() { return pop.classList.contains('show'); }
    function openPop() { pop.classList.add('show'); back.classList.add('show'); plus.classList.add('open'); }
    function closePop() { pop.classList.remove('show'); back.classList.remove('show'); plus.classList.remove('open'); }

    plus.addEventListener('click', function (e) {
      e.preventDefault();
      if (isOpen()) closePop(); else openPop();
    });
    back.addEventListener('click', closePop);
    pop.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.opt') : null;
      if (!b) return;
      closePop();
      location.href = b.getAttribute('data-href');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
    window.addEventListener('pageshow', closePop);   // back button theke ferar por popup bondho
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);


  /* Login kora user-er public profile (naam, photo, ID, level) publicUsers-e sync kore.
     Jekono page-e firebase thakle ekbar chalbe, tai sob user friend list-e ashbe. */
  function syncPublicProfile() {
    var tries = 0;
    (function wait() {
      var fb = window.firebase;
      if (fb && fb.apps && fb.apps.length && fb.auth && fb.database) {
        try {
          fb.auth().onAuthStateChanged(function (u) {
            if (!u) return;
            try { if (sessionStorage.getItem('pubSync_' + u.uid)) return; } catch (e) {}
            fb.database().ref('users/' + u.uid).once('value').then(function (s) {
              var v = s.val() || {};
              return fb.database().ref('publicUsers/' + u.uid).update({
                name: v.name || u.displayName || (u.email ? u.email.split('@')[0] : 'User'),
                photo: /^(https?:|data:image\/)/i.test(v.photo || '') ? v.photo : (u.photoURL || ''),
                userId: v.userId || u.uid.slice(0, 7),
                level: parseInt(v.level) || 0
              });
            }).then(function () {
              try { sessionStorage.setItem('pubSync_' + u.uid, '1'); } catch (e) {}
            }).catch(function () {});
          });
        } catch (e) {}
        return;
      }
      if (++tries < 40) setTimeout(wait, 250);
    })();
  }
  syncPublicProfile();

  /* Comment/share sheet khulle footer lukate: document.body.classList.add('sheet-open')
     Bondho korle: document.body.classList.remove('sheet-open') */
})();