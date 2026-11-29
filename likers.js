/* likers.js - "who liked this?" list + like recording
   Include AFTER the firebase scripts:  <script src="likers.js"></script>

   Likers.record(coll, id, true|false)  -> save / remove my like:  {coll}/{id}/likes/{myUid}
   Likers.open(coll, id, count)         -> bottom sheet with the people who liked (tap a person = open profile)

   coll = "post" (videos) or "posts" (feed posts)                                          */
(function () {
  var meInfo = null;
  var okImg = function (u) { return /^(https?:|data:image\/)/i.test(u || ""); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  function getMe() {
    if (meInfo) return Promise.resolve(meInfo);
    var u = firebase.auth().currentUser;
    if (!u) return Promise.reject(new Error("not logged in"));
    return Promise.all([
      firebase.database().ref("users/" + u.uid + "/name").once("value").then(function (s) { return s.val(); }).catch(function () { return null; }),
      firebase.database().ref("users/" + u.uid + "/photo").once("value").then(function (s) { return s.val(); }).catch(function () { return null; })
    ]).then(function (r) {
      var photo = r[1] || u.photoURL || "";
      meInfo = {
        uid: u.uid,
        name: r[0] || u.displayName || (u.email ? u.email.split("@")[0] : "User"),
        photo: okImg(photo) && photo.length < 40000 ? photo : ""
      };
      return meInfo;
    });
  }

  function ref(coll, id) { return firebase.firestore().collection(coll).doc(id).collection("likes"); }

  function css() {
    if (document.getElementById("lk-style")) return;
    var st = document.createElement("style");
    st.id = "lk-style";
    st.textContent =
      ".lk-back{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:100000;display:none}" +
      ".lk-back.show{display:block}" +
      ".lk-sheet{position:fixed;left:0;right:0;bottom:0;z-index:100001;max-width:520px;margin:0 auto;max-height:70vh;display:none;flex-direction:column;" +
      "background:#17171b;border-radius:20px 20px 0 0;border:1px solid #27272a;border-bottom:0;color:#fff;" +
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding-bottom:env(safe-area-inset-bottom,0px)}" +
      ".lk-sheet.show{display:flex}" +
      ".lk-head{display:flex;align-items:center;padding:14px 16px 10px;border-bottom:1px solid #27272a}" +
      ".lk-head b{flex:1;font-size:16px}" +
      ".lk-head button{border:0;background:#202026;color:#fff;height:32px;padding:0 14px;border-radius:16px;font-size:13px;font-weight:700;cursor:pointer}" +
      ".lk-body{overflow-y:auto;padding:4px 0 12px}" +
      ".lk-row{display:flex;align-items:center;gap:12px;padding:10px 16px;cursor:pointer}" +
      ".lk-row:active{background:rgba(255,255,255,.05)}" +
      ".lk-av{width:44px;height:44px;border-radius:50%;flex:none;overflow:hidden;background:linear-gradient(135deg,#ff3d81,#9855f5);" +
      "display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px;position:relative}" +
      ".lk-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}" +
      ".lk-nm{flex:1;min-width:0;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".lk-heart{color:#ff3b6b;font-size:16px}" +
      ".lk-empty{text-align:center;color:#8b8b95;padding:40px 24px;font-size:14px;line-height:1.6}" +
      ".lk-note{margin:4px 16px 0;padding:10px 12px;border-radius:12px;background:#202026;color:#8b8b95;font-size:12px;line-height:1.5}";
    document.head.appendChild(st);
  }

  function build() {
    css();
    var back = document.getElementById("lkBack");
    if (back) return;
    back = document.createElement("div"); back.id = "lkBack"; back.className = "lk-back";
    var sh = document.createElement("div"); sh.id = "lkSheet"; sh.className = "lk-sheet";
    sh.innerHTML = '<div class="lk-head"><b id="lkTitle">Likes</b><button id="lkClose">Close</button></div><div class="lk-body" id="lkBody"></div>';
    document.body.appendChild(back); document.body.appendChild(sh);
    function close() { back.classList.remove("show"); sh.classList.remove("show"); }
    back.addEventListener("click", close);
    sh.querySelector("#lkClose").addEventListener("click", close);
    sh.querySelector("#lkBody").addEventListener("click", function (e) {
      var r = e.target.closest(".lk-row"); if (!r) return;
      var uid = r.getAttribute("data-uid"), me = firebase.auth().currentUser;
      location.href = me && uid === me.uid ? "profile.html" : "view-profile.html?uid=" + encodeURIComponent(uid);
    });
  }

  window.Likers = {
    record: function (coll, id, liked) {
      return getMe().then(function (m) {
        var d = ref(coll, id).doc(m.uid);
        return liked
          ? d.set({ uid: m.uid, name: m.name, photo: m.photo, t: firebase.firestore.FieldValue.serverTimestamp() })
          : d.delete();
      }).catch(function (e) { console.warn("Likers.record failed:", e.message); });
    },

    open: function (coll, id, count) {
      build();
      var back = document.getElementById("lkBack"), sh = document.getElementById("lkSheet"), body = document.getElementById("lkBody");
      document.getElementById("lkTitle").textContent = "Likes" + (count ? " (" + count + ")" : "");
      body.innerHTML = '<div class="lk-empty">Loading...</div>';
      back.classList.add("show"); sh.classList.add("show");
      ref(coll, id).orderBy("t", "desc").limit(200).get().then(function (snap) {
        var rows = snap.docs.map(function (d) { return d.data(); });
        var html = "";
        if (count && rows.length < count) {
          html += '<div class="lk-note">' + (rows.length ? "Some earlier likes were given before the like list existed, so they are not shown." :
            "These likes were given before the like list existed, so names are not available. New likes will show up here.") + "</div>";
        }
        if (!rows.length) { body.innerHTML = html + '<div class="lk-empty">No likes to show yet.</div>'; return; }
        body.innerHTML = html + rows.map(function (r) {
          var nm = r.name || "User";
          return '<div class="lk-row" data-uid="' + esc(r.uid) + '"><div class="lk-av">' + esc(nm.charAt(0).toUpperCase()) +
            (okImg(r.photo) ? '<img alt="" src="' + esc(r.photo) + '">' : "") + '</div><div class="lk-nm">' + esc(nm) + '</div><span class="lk-heart">❤️</span></div>';
        }).join("");
      }).catch(function (e) {
        body.innerHTML = '<div class="lk-empty">Could not load likes.<br>' + esc(e.message) + "</div>";
      });
    }
  };
})();