// Put into every build except previews (see vite.config.ts): it runs before the game. When the game
// moved from yourplace3d.github.io to mindmacher.com, a browser's progress stayed behind on the old
// address, because a browser keeps each site's store apart. The old address now forwards here and
// brings that progress along at the end of the link: `#<place>!carry:<base64url of a JSON object>`
// (tools/site/forwarder.html). The carried part is taken off the address at once.
//
// Whether the carried game is taken:
// - No game here, or one that is untouched (no home, no delivery, not saved online): yes. Someone who
//   came back by a mindmacher.com link and began to play before opening the old address still gets
//   their game.
// - The player asked for it from the start screen: yes, unless there is a home here or the game is saved
//   online, or the carried game is no further on than the one here. Asked means `?bringover=1` in the
//   address and the note the start screen left in this tab before it sent the player to the old address
//   (`3da-bring-ask`): the address alone is not enough, or a link someone posts could replace the game of
//   whoever opens it. The start screen's line that asked ("Bring your game over") is gone (the owner, 20
//   December 2026: nobody is to fetch a game by hand), so only a page opened before that can still ask.
//   The rule stays for such a page and can go with the forwarder.
// - Otherwise the game here stays as it is: a game played here is never replaced unasked.
// A carried game comes as a whole, in place of what is here; only today's visit and the language picked
// here are kept. `3da-brought` (for this tab) and `3da-bring` were what that line read; nothing reads
// them now.
(function () {
  var MARK = '!carry:';
  var h = location.hash;
  var at = h.lastIndexOf(MARK);
  var query = location.search.replace(/^\?/, '').split('&').filter(Boolean);
  var back = query.indexOf('bringover=1') >= 0;
  if (at < 0 && !back) return;
  // the note is read once: it is this tab's, so only the start screen here can have left it
  var asked = false;
  try {
    asked = back && window.sessionStorage.getItem('3da-bring-ask') === '1';
    window.sessionStorage.removeItem('3da-bring-ask');
  } catch (e) {
    /* no store for the tab: nobody asked */
  }
  var data = at < 0 ? '' : h.slice(at + MARK.length);
  var rest = at < 0 ? h : h.slice(0, at);
  if (rest === '#') rest = '';
  var kept = query.filter(function (p) { return p !== 'bringover=1'; }).join('&');
  try {
    history.replaceState(null, '', location.pathname + (kept ? '?' + kept : '') + rest);
  } catch (e) {
    /* the address keeps the carried part; the game reads the place before it */
  }
  var ours = function (k) {
    return k === 'drive-it-3d' || (k.indexOf('3da-') === 0 && k.indexOf('3da-preview') !== 0);
  };
  /** how far a game is: its homes and deliveries, and whether it is saved online */
  var read = function (get) {
    var homes = 0;
    var delivered = 0;
    var odd = false;
    try {
      var hs = JSON.parse(get('3da-homes') || '{}');
      homes = hs && Array.isArray(hs.h) ? hs.h.length : hs && Array.isArray(hs.homes) ? hs.homes.length : 0;
    } catch (e) {
      odd = true;
    }
    try {
      var s = JSON.parse(get('drive-it-3d') || '{}');
      delivered = s && typeof s.delivered === 'number' && s.delivered > 0 ? s.delivered : 0;
    } catch (e) {
      odd = true;
    }
    // a game that cannot be read is taken for one worth keeping
    return { homes: homes, delivered: delivered, saved: get('3da-save-code') !== null, odd: odd };
  };
  try {
    var store = window.localStorage;
    var said = function (what) {
      if (!asked) return;
      try {
        window.sessionStorage.setItem('3da-brought', what);
      } catch (e) {
        /* nothing is said */
      }
    };
    var got = null;
    if (data) {
      var b64 = data.replace(/-/g, '+').replace(/_/g, '/');
      var bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
      var bytes = new Uint8Array(bin.length);
      for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
      got = JSON.parse(new TextDecoder().decode(bytes));
      if (!got || typeof got !== 'object') got = null;
    }
    var mine = read(function (k) { return store.getItem(k); });
    var theirs = got ? read(function (k) { return typeof got[k] === 'string' ? got[k] : null; }) : null;
    var untouched = !mine.saved && !mine.odd && mine.homes === 0 && mine.delivered === 0;
    // asked for: only a game that is further on than the one here is worth the swap
    var ahead = theirs && (theirs.homes > 0 || theirs.delivered > mine.delivered);
    var take = !!got && (untouched || (asked && !mine.saved && !mine.odd && mine.homes === 0 && ahead));
    if (!take) {
      if (asked && !mine.saved && mine.homes === 0) {
        said('none');
        store.setItem('3da-bring', 'none');
      }
      return;
    }
    var before = {};
    var i, k;
    for (i = 0; i < store.length; i++) {
      k = store.key(i);
      if (k && ours(k)) before[k] = store.getItem(k);
    }
    // a tester's private key belongs to this browser: it is never taken away, and never written over
    var KEY = '3da-full-key';
    var put = function (game) {
      for (var n = store.length - 1; n >= 0; n--) {
        var key = store.key(n);
        if (key && ours(key) && key !== KEY) store.removeItem(key);
      }
      for (var name in game) {
        if (!Object.prototype.hasOwnProperty.call(game, name) || !ours(name) || typeof game[name] !== 'string') continue;
        if (name !== KEY || store.getItem(KEY) === null) store.setItem(name, game[name]);
      }
    };
    try {
      put(got);
      // a visit counted here today is not counted again, and the language picked here stays
      var day = before['3da-visit-day'];
      if (day && !(store.getItem('3da-visit-day') > day)) store.setItem('3da-visit-day', day);
      if (before['3da-lang'] && store.getItem('3da-lang') === null) store.setItem('3da-lang', before['3da-lang']);
      store.setItem('3da-bring', 'done');
      said('yes');
    } catch (e) {
      // a full store: the game here goes back as it was
      try {
        put(before);
      } catch (e2) {
        /* what could be written stays */
      }
    }
  } catch (e) {
    /* nothing carried: the game starts as it is here */
  }
})();
