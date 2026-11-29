// Put into every build except previews (see vite.config.ts): it runs before the game. When the game
// moved from yourplace3d.github.io to mindmacher.com, a browser's progress stayed behind on the old
// address, because a browser keeps each site's store apart. The old address now forwards here and
// brings that progress along at the end of the link: `#<place>!carry:<base64url of a JSON object>`
// (tools/site/forwarder.html). It is written only when this browser has no game here yet, so a game
// played here is never overwritten, and the carried part is taken off the address at once.
(function () {
  var MARK = '!carry:';
  var h = location.hash;
  var at = h.lastIndexOf(MARK);
  if (at < 0) return;
  var data = h.slice(at + MARK.length);
  var rest = h.slice(0, at);
  if (rest === '#') rest = '';
  try {
    history.replaceState(null, '', location.pathname + location.search + rest);
  } catch (e) {
    /* the address keeps the carried part; the game reads the place before it */
  }
  try {
    var store = window.localStorage;
    var has = false;
    for (var i = 0; i < store.length; i++) {
      var k = store.key(i);
      if (k === 'drive-it-3d' || k === '3da-save-code') has = true;
    }
    if (has) return;
    var b64 = data.replace(/-/g, '+').replace(/_/g, '/');
    var bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
    var bytes = new Uint8Array(bin.length);
    for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
    var got = JSON.parse(new TextDecoder().decode(bytes));
    if (!got || typeof got !== 'object') return;
    for (var key in got) {
      if (!Object.prototype.hasOwnProperty.call(got, key)) continue;
      var ok = key === 'drive-it-3d' || (key.indexOf('3da-') === 0 && key.indexOf('3da-preview') !== 0);
      if (ok && typeof got[key] === 'string' && store.getItem(key) === null) store.setItem(key, got[key]);
    }
  } catch (e) {
    /* nothing carried: the game starts fresh here */
  }
})();
