/* notify.js - send a notification to another user (same format videos.html uses)
   Include AFTER the firebase scripts:  <script src="notify.js"></script>
   Firestore path: notifications/{receiverUid}/items/{id}
   Types: like | comment | share | save | follow | profile_view
   Usage:
     Notify.send("comment", ownerUid, { videoId, text, unique:false })
     Notify.send("profile_view", targetUid)                                  */
(function () {
  function small(p) {
    return /^(https?:|data:image\/)/i.test(p || "") && p.length < 40000 ? p : "";
  }
  window.Notify = {
    async send(type, toUid, o) {
      try {
        const me = firebase.auth().currentUser;
        if (!me || !toUid || toUid === me.uid) return;          // never notify yourself
        o = o || {};
        let name = o.fromName || me.displayName || "", photo = o.fromPhoto;
        if (!name || photo === undefined) {
          try {
            const s = await firebase.database().ref("users/" + me.uid).once("value"), m = s.val() || {};
            name = name || m.name || (me.email ? me.email.split("@")[0] : "User");
            if (photo === undefined) photo = m.photo || me.photoURL || "";
          } catch (e) { name = name || "User"; photo = photo || ""; }
        }
        const data = {
          type: type, fromUid: me.uid, fromName: name, fromPhoto: small(photo),
          videoId: o.videoId || "", text: String(o.text || "").slice(0, 120),
          t: firebase.firestore.FieldValue.serverTimestamp(), read: false
        };
        const col = firebase.firestore().collection("notifications").doc(toUid).collection("items");
        if (o.unique === false) await col.add(data);
        else await col.doc([type, o.videoId || "x", me.uid].join("_")).set(data);   // one per person + action + video
      } catch (e) { console.warn("Notify failed:", e.message); }
    }
  };
})();