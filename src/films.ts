import { T, lang } from './i18n';
import { groups, type Film } from './filmCues';
import './films.css';

function button(text: string, click: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.onclick = click;
  return b;
}

function read(key: string) {
  try { return localStorage.getItem('3da-film-' + key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem('3da-film-' + key, value); } catch { /* Session memory still works. */ }
}

export function filmPlayer(sound: () => boolean, hold: (active: boolean) => void) {
  const seen = new Set<Film>();
  const reduced = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let automatic = read('auto') === 'yes' || (!reduced && read('auto') !== 'no');
  let active: HTMLDialogElement | undefined;

  function play(id: Film, replay: boolean, parked = false) {
    if (active || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    const dialog = document.createElement('dialog');
    const video = document.createElement('video');
    const caption = document.createElement('div');
    const title = document.createElement('strong');
    const line = document.createElement('span');
    const [name, tip, task] = parked ? T.parkedVanFilm : T.films[id];
    let watchdog = 0;
    function finish() {
      if (active !== dialog) return;
      clearTimeout(watchdog);
      active = undefined;
      video.pause();
      video.removeAttribute('src');
      video.load();
      document.removeEventListener('visibilitychange', finish);
      dialog.close();
      dialog.remove();
      hold(false);
    }
    const fail = () => {
      if (active !== dialog) return;
      if (!replay) return finish();
      clearTimeout(watchdog);
      caption.className = '';
      line.textContent = T.filmUnavailable;
      watchdog = window.setTimeout(finish, 1600);
    };
    dialog.className = 'film-player';
    dialog.setAttribute('aria-label', name);
    dialog.oncancel = finish;
    dialog.onkeydown = e => e.stopPropagation();
    video.playsInline = true;
    video.muted = !sound();
    video.onended = finish;
    video.onerror = fail;
    const audio = button(T.filmSound, () => {
      video.muted = !video.muted;
      audio.setAttribute('aria-pressed', String(!video.muted));
    });
    audio.setAttribute('aria-pressed', String(!video.muted));
    const skip = button(T.filmSkip + ' ›', finish);
    const bar = document.createElement('div');
    bar.append(audio, skip);
    title.textContent = name;
    // The ten new masters already carry English titles. Cover their title band
    // with localized text in other languages. The Keys has a clean master.
    if (id !== 'keys') caption.className = lang === 'en' ? 'embedded' : 'translated';
    caption.append(title, line);
    dialog.append(video, bar, caption);
    document.body.append(dialog);
    active = dialog;
    hold(true);
    dialog.showModal();
    skip.focus();
    document.addEventListener('visibilitychange', finish);
    // A stalled transfer must never keep the road or a timed job locked.
    watchdog = window.setTimeout(fail, replay ? 10000 : 2200);
    video.ontimeupdate = () => {
      if (active !== dialog || video.paused || video.currentTime <= 0) return;
      clearTimeout(watchdog);
      watchdog = window.setTimeout(finish, 2500);
      const text = video.currentTime < 2.2 ? '' : video.currentTime < 5.5 ? tip : task;
      if (line.textContent !== text) line.textContent = text;
    };
    video.src = new URL('films/' + id + '.mp4', document.baseURI).href;
    // Safari can refuse audible playback outside a tap. Retry inline without sound.
    video.play().catch(() => {
      if (active !== dialog) return;
      video.muted = true;
      audio.setAttribute('aria-pressed', 'false');
      video.play().catch(fail);
    });
  }

  function library() {
    const dialog = document.createElement('dialog');
    dialog.className = 'film-library';
    dialog.setAttribute('aria-label', T.filmsTitle);
    const heading = document.createElement('h2');
    heading.textContent = T.filmsTitle;
    const option = document.createElement('label');
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = automatic;
    toggle.onchange = () => {
      automatic = toggle.checked;
      write('auto', automatic ? 'yes' : 'no');
    };
    option.append(toggle, T.filmsAuto);
    dialog.append(button(T.close, () => dialog.close()), heading, option);
    groups.forEach((ids, i) => {
      const h = document.createElement('h3');
      h.textContent = T.filmGroups[i];
      const row = document.createElement('div');
      for (const id of ids) {
        const card = button(T.films[id][0], () => play(id, true));
        const poster = document.createElement('img');
        poster.alt = '';
        poster.src = 'films/' + id + '.jpg';
        card.prepend(poster);
        row.append(card);
      }
      dialog.append(h, row);
    });
    dialog.onkeydown = e => e.stopPropagation();
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }
  return {
    library,
    get active() { return !!active; },
    offer(id: Film, parked = false) {
      if (active || !automatic || seen.has(id) || read(id)) return;
      seen.add(id);
      write(id, '1');
      play(id, false, parked);
    },
  };
}
