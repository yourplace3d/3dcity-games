# The haulage opening: players with a save from before

Written 24 December 2026 by the Claude session "serene-sagan" as a build plan. **Nothing of it is built, and
only the first section is the owner's.** Everything else is this plan's proposal, marked as such, or an open
question for him ([the list](#questions-only-the-owner-can-answer)).

Not to be confused with [players who come back](plan-returning-players.md) of 23 November, which is about rent,
the bank mission and the menu.

**Read, not run.** The code was read on `claude/haulage-opening` at `3e28c7dc` (its source files are those of
`958fc9f2`; the commit after it added a document only). File and line numbers below are from there; each names
the function too, since lines move. Nothing was run, played or measured, no SQL was sent to the database, and the
sizes in days are estimates.

## The owner's word

**The owner, 24 December 2026:** "We will need an implementation of old save games. Choice tree like this, not a
first time seen player or with save game existing before date of release. Either continue play as is or learn
about the story (enter story mode restart fresh or take your riches in your save game and continue ) when
missions played feedback request on those come back players, link to discord offered if possible short message
in game to me or email address"

What that decides:

- Players with a game from before get a choice. Newcomers do not.
- First level: continue to play as it is, or learn about the story.
- Second level, after "learn about the story": restart fresh, or take the riches of the save and continue.
- When the story's missions are played, these players are asked for feedback, with the link to the Discord.

What it leaves open ("if possible", and everything not said): a short message from inside the game or an email
address; what "riches" carries and what the story does with it; whether a fresh start keeps the old game;
whether "as is" is asked again. Earlier, on another subject, he said that importing old saved games "will be an
extra step in losing active players" (20 December, in **Now**): a reason to keep this to two short cards.

## 1. Telling a returning player from a newcomer

### What a browser keeps

Every key is in `localStorage`. The game's own are `drive-it-3d` and everything that starts with `3da-`: that is
exactly the set an online save carries and replaces (`src/cloud.ts` 85–96 `gather`, 225–244 `apply`; the same
test in `src/devEarly.ts` 19 `gameKey`).

| Key | Where | Holds | A date in it? |
| --- | --- | --- | --- |
| `drive-it-3d` | `src/main.ts` 92, 445–448 `save`; `src/playerSave.ts` 3 | cash, deliveries made, the place last started | no |
| `3da-coached` | `src/main.ts` 1523–1530 | `'1'` once the first-time tour is done | no |
| `3da-visit-day` | `src/linkCount.ts` 197–218 `countVisit` | the day of the **last** counted visit | yes, but not the first |
| `3da-story` | `src/game/story.ts` 35, 110–135 | the chapter open, chapters done with their day, `first`: the day the story began | yes (device clock) |
| `3da-homes` | `src/game/homes.ts` 45, 329–346, 381–386 | each home with what was paid and when bought (`at`, ms), the day rent was last paid | yes (device clock) |
| `3da-bank` | `src/game/bank.ts` 14, 59–61 | savings | no |
| `3da-garage` | `src/game/garage.ts` 40, 76–100 | garages bought and cars kept, each with `at` | yes (device clock) |
| `3da-staff` | `src/game/staff.ts` 27, 67–90 | routes, hired drivers (`since`), what they brought today | yes (device clock) |
| `3da-depot`, `3da-company`, `3da-relationships` | `src/game/depot.ts` 24, `company.ts` 40, `relationships.ts` 8 | the depot and its board, the company's record book, people and shops known | days |
| `3da-skill` | `src/game/skill.ts` 31–43, 170 | skill points (the level is worked out from them) | no |
| `3da-trophies` | `src/trophies.ts` 27, 154–158 | each trophy with the day earned, places played | yes (device clock) |
| `3da-points`, `3da-pointsnote`, `3da-rentnotes` | `src/game/homePoints.ts` 27, `src/homesUi.ts` 52–54 | home points, how often two notes were shown | days |
| `3da-events`, `3da-reno`, `3da-mission`, `3da-movein`, `3da-bell`, `3da-banklesson`, `3da-party`, `3da-windows`, `3da-rooms`, `3da-xmas` | `src/game/events.ts` 19, `renovation.ts` 35–37, `moveIn.ts` 18, `doorbell.ts` 22, `bankMission.ts` 16, `party.ts` 22, `windows.ts` 27 and 42, `christmas.ts` 303 | what is under way at the homes and in the missions | some days |
| `3da-owner`, `3da-owner-show` | `src/claims.ts` 22–24 | the owner code under which homes are claimed on the server | no |
| `3da-scores`, `3da-name` | `src/scores.ts` 18–19 | this browser's scoreboard (`at`, ms) and the last name typed | yes (device clock) |
| `3da-save-code`, `-name`, `-at`, `-dirty` | `src/cloud.ts` 20–26 | saving online: the code, the name, the server's time of the **last** upload | last upload only |
| `3da-counted`, `3da-opening-day`, `3da-otto-asks`, `3da-discord` | `src/linkCount.ts` 332, 424, 508; `src/discord.ts` 28 | what was already counted; the day the opening was finished (written only in a game that sends counts, 438–444) | one day |
| settings: `3da-lang`, `3da-sound`, `3da-mode`, `3da-turnview`, `3da-turnview-touch`, `3da-minimap-corner`, `3da-name-tags`, `3da-beaten`, `3da-guess-seen`, `3da-film-*`, `3da-no-saving`, `3da-full-key` | `src/i18n.ts` 34, `sound.ts` 33, `main.ts` 215, 2438–2439, 2998, 1856, `teamUi.ts` 80, `guess.ts` 27, `films.ts` 14–17, `main.ts` 3168–3176, `full.ts` 15 | how the game is set up | no |
| outside the save: `haulage-opening`, `drive-it-3d-route`, `drive-it-3d-fps`, `3da.radio.v1`, `dev-console*` | `src/game/opening.ts` 21, `main.ts` 240 and 258, `radio/preferences.ts` 4, `devEarly.ts` 12–14 | the opening's one record; three settings | no |

**Online saves** (`src/cloud.ts`, Supabase functions `save_get`, `save_put`, `save_delete`) are the same keys
under a save code, nothing more. The server knows `created_at` and `updated_at` of a save
(`docs/supabase/saves_and_rooms.sql`), but `save_get` gives the browser only the name, the data and `updated_at`
(`cloud.ts` 206–212), and `updated_at` moves with every upload.

**Today's "first visit" logic:** `coached()` (`main.ts` 1523–1530) decides the tour (1175–1178) and the short
start screen (`firstLook`, 1537). `countVisit` (`linkCount.ts` 197–218) calls a browser "back" when
`3da-visit-day` or `drive-it-3d` is there. `cloud.ts` 258–260 `hasGame` asks before a device link replaces a
game. The story ticks silently what a player already has (`story.ts` 421–436 `begin`). **No "card for a player
from before" exists** in the code; the build plan lists it under "Later".

### Is there a date to compare with the release?

Not one that can be trusted. No key holds the day a browser was first seen. The dates that exist (the story's
`first`, a home's `at`, a trophy's day, a score's `at`) are the device's own clock, are missing in a save that
never got that far, and `3da-visit-day` and `3da-save-at` are overwritten on every visit.

### Proposed: recognise by what is missing, not by a date

A save from before the release is **a game in the browser with no trace of the opening.** No date is needed, and
it stays right whatever day the opening goes live.

One pure function, read **once as the page opens**: after `cloudArrive` has had its turn (`main.ts` 3181, so that
a game loaded from a device link is judged too) and before any place is started (`main.ts` 3223 on). It must not
run later: the game writes `drive-it-3d` as soon as a place starts, which "would look like an earlier visit"
(the comment at `linkCount.ts` 199).

In this order:

1. The answer is already kept (the new key below): use it.
2. The opening was begun or finished here (`begun(loadRecord())`, `opening.ts` 168), or `3da-opening-day` is
   there (it travels in an online save, so a second device that loads a game whose opening is done is not asked
   again): **in the story**, no card.
3. A game is there: `3da-coached` is `'1'`, or `drive-it-3d` has a delivery or cash, or there is a home
   (`3da-homes`), savings (`3da-bank`), a garage or car (`3da-garage`) or a story (`3da-story`): **from before**,
   the card is due.
4. Anything else: **a newcomer**. Written down at once as such, so that a first visit that ends on a thin map
   with today's tour (`opening.begin()` false, `main.ts` 1162) is not taken for a returning player next time.

A new key, `haulage-returning`, holds the answer: `{ v: 1, choice: 'new' | 'asis' | 'fresh' | 'riches', asked: n,
feedback: '' | 'shown' | 'done' }`. Its name is outside `3da-` for the reason the opening's own key is
(`opening.ts` 10–12): no online save carries it and none replaces it. No day is kept in it.

Two things to know:

- **"Not a first time seen player".** A browser that only looked once (a `3da-visit-day`, a language, nothing
  played) is "seen before" but has nothing to continue and no riches. Proposed: it gets the opening like a
  newcomer, with no card. This is a reading of his sentence, so it is [question 1](#questions-only-the-owner-can-answer).
- **The opening's record at go-live.** For the trial the record lives outside the save. If it stays there when
  the opening is live, a player's online save will not say that the opening was played, apart from
  `3da-opening-day`. That is a decision of the go-live step, not of this plan; rule 2 above works either way.

## 2. What a save holds, and what the story would collide with

**The opening as built today** (`docs/opening-build.md` on the build's branch, "Rules of the trial that are not
decisions") is gentler than its outline: the minus is shown and nothing is taken (`opening.ts` 176–179
`debtText`: "−$750" whatever the cash); the van is a car in the world, not a garage record; the flat is the spot
the visit starts at, not a home record; Otto is a flag in the opening's record, not a hire; the law is off while
it runs (`openingUi.ts` 464 `lawOff`); the stations' cards wait (`openingUi.ts` 233 `offerWait`). Rule 13 there:
with the switch on the opening runs for **any** browser whose record is not done, with or without a save. This
plan replaces that rule with the choice.

| In the save | Entering the story with it: what happens today (read) | Proposed for "take your riches" |
| --- | --- | --- |
| Cash (`drive-it-3d`) | Untouched. From the bank to Otto's line the cash box reads −$750 instead of the real sum (`main.ts` 2079). Otto's rent ($72, `openingUi.ts` 729), his share ($96, 625) and the deliveries' pay are added. | Keep. The gag hides a rich player's cash for one drive: [question 4](#questions-only-the-owner-can-answer). |
| Savings (`3da-bank`) | Untouched. The opening's bank is a card; whether the map's own bank also opens its pay-in screen for a player with cash as they stop there was **not checked**. | Keep; the browser check must look. |
| Homes, rent, home points | Untouched. The day's rent comes in as on any visit. The homes' cards wait while the opening runs (`offersBlocked`, `main.ts` 1197). | Keep. Nothing is given: the inherited flat is not a home record yet. |
| A home's package under way (`3da-reno`) | **Collision.** `openingUi.ts` 450 sets `game.special = null` on every step once the opening was begun, also after it is done: a repair package for a flat is never handed out again while the switch is on. | Lift it once the opening is done. |
| Story chapter (`3da-story`) | **Collision.** `storyQuiet()` (`main.ts` 2928–2934) keeps today's story quiet for a browser that began or finished the opening: a player at chapter 7 would never see chapter 8. The first-home invitation is held back the same way (`main.ts` 2582). | After `done`, the story goes on where it stood. During the opening it stays quiet. |
| Garage and kept cars | Untouched; the garage's panel waits while the opening runs (`tutoring()`, `main.ts` 131). The van is not kept. | Keep. |
| Hired drivers, depot, company | Untouched; quiet while the opening runs (the same `tutoring()`). Whether hired drivers go on earning during the opening was **not checked**. | Keep. Otto is one more voice, not a hire, as built. |
| Skill and level, trophies | Untouched; they go on counting. | Keep. |
| Tour done (`3da-coached`) | Stays `'1'`; the opening shows its own first lines. | Keep. |
| Fines | None while the opening runs, as for everyone. | Keep: a few minutes without fines harm nothing. |
| Homes claimed on the server (`3da-owner`) | Untouched. | Keep. |

### "Take your riches and continue": the smallest rules (proposed)

1. The save is not changed by the choice. The opening plays on top of it, as built.
2. Nothing is taken and nothing is reset. What the story hands out is cash only: the rent, Otto's share, the
   deliveries' pay (about $300 to $500 in all, an estimate from the constants in `opening.ts` 26–41).
3. While the opening runs, what is quiet for a newcomer is quiet for them.
4. When it is done, everything of theirs is back: the story at its chapter, the homes' packages, the cards. This
   needs the two fixes in the table, each with a test that fails before it.
5. When later builds make the flat a home, the van a kept car or Otto a hire, a player with riches gets them **on
   top**, free, and nothing of theirs is replaced or moved (the home town stays where the first home was bought:
   `bank.ts` 27–30). That belongs to those builds; it is written here so that it is not forgotten.

### "Restart fresh": the smallest rules (proposed)

1. **The old game is kept in this browser** under one more key outside the save, `haulage-before`: every game key
   as text, with the four keys of saving online. Proposed: for good, until the player throws it away
   ([question 3](#questions-only-the-owner-can-answer)). An online save is at most 120,000 characters
   (`cloud.ts` 28), so the copy is small beside a browser's store; if it cannot be written, nothing is removed
   and the card says so (as `cloud.ts` 224–255 puts back what it could not replace).
2. Then the progress keys are removed, the settings stay (language, sound, view, name, this browser's
   scoreboard, films seen, what was counted), and the page starts again (`location.reload()`, as after a device
   link, `main.ts` 3181): several modules read their keys once as the page opens.
3. **Saving online goes with the old game.** The fresh game starts with saving off; otherwise its first upload
   would overwrite the old game on the server. The old copy on the server is left alone (the server deletes a
   save not changed for six months, `docs/supabase/saves_limits.sql`; the copy in the browser does not depend on
   it). Homes claimed on the server stay claimed under the old owner code.
4. **The way back** is a line in the menu: "Switch to my old game". It swaps the two: the fresh game goes into
   the slot, the old one comes back, the page starts again. Nothing is ever deleted by a tap.
5. The fresh game is a newcomer's from there on, counted as "fresh".

### "Continue as is": the smallest rules (proposed)

1. Written down once; **the card never comes again.**
2. The opening never starts by itself in this browser (`OpeningUi.wanted`, `openingUi.ts` 241–247, gets one more
   condition). Today's game goes on: tour done, story at its chapter.
3. **It stays reachable:** one line on the menu's first tab, where the Discord line sits (`index.html` 257,
   `main.ts` 2745–2747): "The new story: play it". It opens the second card.
4. A consequence for the go-live step, not for this build: as long as there are "as is" players, today's story
   and its chapters 1 to 3 cannot be taken out of the game.

## 3. The cards

Two levels, as he drew them. Both use the card the game has (`missionCard`, `main.ts` 1226–1262: a title, a
text, two buttons and a third that "answers nothing: the card comes again another time"); it works before a
place is loaded (it only touches `game` when there is one). Whether it lies over the start screen as it should
was not checked: the browser check looks.

**Where in the start flow.** As the page opens, over the start screen, before a city is chosen and before a
place in the address starts by itself (`main.ts` 3223 on). So the answer is known when `opening.wanted` is asked
(981), and "fresh" can start the page again before anything was played.

**Not on a visit that has its own start:** a friend's run (`?c=`), a party (`?p=`), an invitation or a Christmas
wish, a city to guess (`?g=`), a baked page: the list `wanted` already has. Such a visit plays as today, writes
nothing, and the card comes on the next plain visit. **The Christmas run** (until 26 December, `main.ts` 998):
after "as is" it starts as today; after the other two the opening takes the visit's first place, as it does for
everyone (1020–1023).

**Asked how often.** "Carry on as before": never again. "Not now" on the second card: the visit plays as it is,
and the first card comes again on the next visit, three times at most, then it counts as "as is" (proposed).

### The words (drafts, for the owner to change)

| | English | German | Portuguese |
| --- | --- | --- | --- |
| Card 1, over the title | Welcome back | Willkommen zurück | Que bom te ver de novo |
| Card 1, title | The game has a new beginning | Das Spiel hat einen neuen Anfang | O jogo tem um novo começo |
| Card 1, text | A short story now opens the game: you inherit your uncle's haulage company. Your game is still here. | Eine kurze Geschichte eröffnet jetzt das Spiel: Du erbst die Spedition deines Onkels. Dein Spiel ist noch da. | Agora o jogo começa com uma história curta: você herda a transportadora do seu tio. Seu jogo continua aqui. |
| Card 1, first button | Carry on as before | Weiter wie bisher | Continuar como antes |
| Card 1, second button | See the story | Die Geschichte ansehen | Ver a história |
| Card 2, title | How do you want to start it? | Wie willst du sie beginnen? | Como você quer começar? |
| Card 2, text | Start fresh: a new game from zero. Your old game is kept, and the menu takes you back to it. Or bring your game: your money, homes and cars stay, and the story plays on top. | Neu anfangen: ein neues Spiel von null. Dein altes Spiel bleibt erhalten, im Menü kommst du zurück. Oder nimm dein Spiel mit: Geld, Wohnungen und Autos bleiben, die Geschichte kommt dazu. | Começar do zero: um jogo novo. Seu jogo antigo fica guardado, e o menu leva você de volta. Ou traga seu jogo: dinheiro, casas e carros ficam, e a história vem junto. |
| Card 2, first button | Start fresh | Neu anfangen | Começar do zero |
| Card 2, second button | Bring my game | Mein Spiel mitnehmen | Trazer meu jogo |
| Card 2, third button | Not now | Jetzt nicht | Agora não |
| Menu, after "as is" | The new story: play it | Die neue Geschichte: jetzt spielen | A nova história: jogar |
| Menu, after "fresh" | Switch to my old game | Zu meinem alten Spiel wechseln | Trocar pro meu jogo antigo |
| Menu, after a switch back | Switch to my new game | Zu meinem neuen Spiel wechseln | Trocar pro meu jogo novo |
| Before a switch | Switch games? The other one is kept. | Spiel wechseln? Das andere bleibt erhalten. | Trocar de jogo? O outro fica guardado. |
| "Fresh" could not keep the old game | Your old game could not be kept here, so nothing was changed. | Dein altes Spiel konnte hier nicht aufbewahrt werden, deshalb wurde nichts geändert. | Não deu pra guardar seu jogo antigo aqui, então nada mudou. |

"Not now" exists in all three files (`notNow`). The rest are new keys in `src/lang/en.ts`, `de.ts` and `pt.ts`.

## 4. The feedback request

**Who and when.** Players whose choice was "fresh" or "riches", once, after the opening's last card (Otto's
report at home, `openingUi.ts` 615–641 `close`, where `done` is counted). Not in the same moment: that card's
button leads to the next job, and the build's browser check holds that no card comes up for 60 seconds after it.
Proposed: one card at the start of the next visit, or when the first job after the opening has ended, whichever
comes first; and a line on the menu's first tab for as long as it was not answered.

**What exists.** `src/discord.ts`: the invite (`INVITE`, 24), a link that opens it in a new tab and counts the
click once for each browser and place (`inviteLink`, 76–90; `countDiscord`, `linkCount.ts` 250–252), the line on
the menu and on the start screen (`menuLine`, 105–109). The server counts the places "1" to "8" and "menu" and
puts every other word under "other" (`docs/supabase/play_counts_opening.sql`, the line for `discord`); "start"
already lands there (`discord.ts` 11–13). **There is no feedback form and no `mailto:` anywhere in the game**
(searched `src/` and `index.html`; the only "feedback" is the benchmark page's own status line).

**The card's words (drafts).**

| | English | German | Portuguese |
| --- | --- | --- | --- |
| Title | You knew the game before | Du kanntest das Spiel schon | Você já conhecia o jogo |
| Text | How was the new beginning? One sentence helps. | Wie war der neue Anfang? Ein Satz hilft schon. | Como foi o novo começo? Uma frase já ajuda. |
| Discord button | Tell us on Discord | Auf Discord schreiben | Contar no Discord |
| Mail button (b) | Write an email | E-Mail schreiben | Escrever um e-mail |
| Box (c), under it | Stored without your name or anything about you. Please write no names or addresses. | Wird ohne deinen Namen und ohne Angaben zu dir gespeichert. Bitte keine Namen oder Adressen schreiben. | Fica guardado sem seu nome e sem nada sobre você. Não escreva nomes nem endereços. |
| Box (c), button and answers | Send · Thank you. · That did not go through. Discord works too. | Senden · Danke. · Das kam nicht an. Discord geht auch. | Enviar · Obrigado. · Não chegou. No Discord também dá. |
| Third button | Not now | Jetzt nicht | Agora não |

### Three ways for "short message in game to me"

| | (a) Discord link only | (b) An email link | (c) A text box, kept in the database |
| --- | --- | --- | --- |
| What it is | The card with the button above, built on `inviteLink`. | (a) and a second button, a `mailto:` link with a subject line. The address is a constant that hides the button while it is empty, as `INVITE` does. | (a) and a box for up to 500 characters; a new server function stores the text. |
| Cost (estimate) | Half a day. | Half a day more. | One and a half to two days more, and applying the database change. |
| Risk | Needs a Discord account, so few will write; what they write is public there. | The address is readable by anyone in the game's files, for good: spam, and it cannot be taken back. Many browsers have no mail program set up, and the button then does nothing. A reply shows his mail name; a sender shows theirs to him. The game itself stores nothing. | Free text can hold personal things whatever the line under it says, so the game no longer "keeps nothing about the player" without a footnote: the README's sentence on counts (line 507) and any privacy text of the site need a line (the site's own was not read). Anyone with the page's public key can call the function: the daily limit protects the database, not the inbox, and someone can use it up. Somebody has to read the table. |
| Needs from the owner | Nothing new. Perhaps a channel for it. | An address he is willing to show publicly, best one made for the game. **None is written in this plan or in the code until he names it.** | His word for a new table and function; his word to apply it; where he wants to read the messages; how long they are kept. |

Recommended: build (a) in the trial; (c) only on his word, as a second step; (b) only if he names an address.

### (c) as proposed SQL: not applied, not run, needs the owner's word

In the house style of `docs/supabase/` (tables closed, everything through one function, limits inside it). It
would live there as `feedback.sql` with "Proposed only" on top, as `play_counts_opening.sql` does.

```sql
-- Proposed only. Apply separately after the owner's word. Nothing of this is on the server.
-- A short message from a player to the owner, written in the game after the haulage opening.
-- What is kept: the day (UTC), which request it answers, the player's choice (fresh or riches), the language
-- of the game, and the text. No name, no code, no address, no time of day, nothing that ties two messages
-- together. The table is closed; a browser can only add a row through feedback_put().
-- Limits: 3 to 500 characters; 200 messages a day in all (two calls at the same instant may pass it by one);
-- messages older than a year are deleted as new ones come.
begin;

create table public.feedback (
  id bigint generated always as identity primary key,
  day date not null,
  topic text not null check (topic in ('opening-back')),
  choice text not null check (choice in ('', 'fresh', 'riches')),
  lang text not null check (lang in ('en', 'de', 'pt')),
  body text not null check (char_length(body) between 3 and 500)
);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;

-- Answers 'ok', 'no' (not a message the game sends) or 'full' (enough for today).
create function public.feedback_put(topic text, choice text, lang text, body text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  b text := btrim(regexp_replace(coalesce(feedback_put.body, ''), '[[:cntrl:]]+', ' ', 'g'));
  today date := (now() at time zone 'utc')::date;
begin
  if feedback_put.topic is distinct from 'opening-back' then return 'no'; end if;
  if char_length(b) < 3 or char_length(b) > 500 then return 'no'; end if;
  if (select count(*) from public.feedback f where f.day = today) >= 200 then return 'full'; end if;
  delete from public.feedback f where f.day < today - 365;
  insert into public.feedback (day, topic, choice, lang, body) values (
    today, 'opening-back',
    case when feedback_put.choice in ('fresh', 'riches') then feedback_put.choice else '' end,
    case when feedback_put.lang in ('en', 'de', 'pt') then feedback_put.lang else 'en' end,
    b);
  return 'ok';
end $$;
revoke all on function public.feedback_put(text, text, text, text) from public, authenticated;
grant execute on function public.feedback_put(text, text, text, text) to anon;

commit;
```

In the game it would go through `call()` (`cloud.ts` 57–68), with `feedback_put` added to `WRITES` (47) so that
a preview never writes; once for each browser (kept in `haulage-returning`); and where the server answers
anything but "ok" the card says so and points to the Discord.

## 5. Counting, checks, order, questions

### What to count

Counts are a word and a number for the day (`src/linkCount.ts` 1–37). On a preview and the dev server nothing is
sent; each word is listed in the developer console under "Counts (not sent)" (147–152), so **the trial can be
read without any database change.**

Proposed: one new kind, `returning`, with its words listed beside the others in `linkCount.ts` and in
`tests/playCounts.test.ts`:

- `asked` (the first card shown, once a browser), `again` (shown once more), `asis`, `story` (the second card
  opened), `fresh`, `riches`, `later`;
- `menu` (the second card opened from the menu), `swap` (a switch between the old and the fresh game);
- `done-fresh`, `done-riches`: the opening finished by such a player. Without them `opening: done` mixes
  newcomers and players from before;
- `fb-shown`, `fb-discord`, `fb-later`, and with (b) and (c) `fb-mail`, `fb-sent`.

**What needs a database change, on the owner's word:** the live server drops a kind it does not list, so
`returning` counts nothing live until one line of `count_play` is extended, in a file like
`play_counts_opening.sql`, written from the function then on the server, after that file is applied. A click on
the Discord from the feedback card can go through `inviteLink('back', …)` today, but the server puts it under
"other" together with "start"; telling them apart is the same change. (c) is a database change of its own.

### Tests (`npx vitest run`)

- `tests/returning.test.ts`, for the rules module: an empty store is a newcomer; a language and a visit day
  alone are a newcomer (default of question 1); the tour done, a delivery, a home, savings, a garage or a story
  each make "from before"; an opening begun, or `3da-opening-day`, makes "in the story"; a kept answer wins; a
  damaged value never throws.
- Keeping and swapping: after "fresh" the slot holds every game key exactly, the settings are still there, the
  four keys of saving online are in the slot and not in the store, `haulage-*` keys are untouched; a swap and a
  swap back give the first store again, byte for byte; a store that refuses the write changes nothing.
- The two fixes of section 2, each failing before it: the story is not quiet after `done` for "riches"; a
  home's package is offered again after `done`.
- `tests/opening.test.ts`: `wanted` is false after "as is" and for a card not yet answered.
- `tests/playCounts.test.ts`: the new words. The three language files hold the same keys.

### Browser checks

A new `tools/returning-test.mjs` beside `tools/opening-test.mjs` (same stand-in map, same dev server; the
working tree is left alone while it runs), with a seeded old game:

- the first card, its words in the three languages, over the start screen, on a phone 390 px wide (pictures of
  both cards);
- "Carry on as before": today's game, no opening, no card after a reload, the line in the menu, which opens the
  second card;
- "Start fresh": the page starts again, cash 0, the opening at the lawyer, the old game in the slot, saving
  online off; "Switch to my old game" brings back every key;
- "Bring my game": cash, homes, savings and cars unchanged up to `done` apart from what the opening pays; the
  bank's own screen does not get in the way; after `done` the story is at its old chapter and a home's package
  is handed out;
- a friend's run, a party and a city to guess in the address: no card, their own start, and the card on the
  next plain visit; a fresh browser: no card; the switch off: no card and no new key;
- the feedback card once, at the moment chosen, and the click listed under "Counts (not sent)".

`tools/opening-test.mjs` and `tools/first-minute-test.mjs` must pass unchanged with and without the switch.

### The order to build it in (a trial on the preview, behind `?try=haulage`)

On the build's branch or one from it, in its pull request ("trial, preview only, keep open"). Days are
estimates, not measured; about five in all.

1. **The rules, no screen** (one day): `src/game/returning.ts` with the recognition, the list of progress keys
   and settings, keep and swap; its tests. Nothing calls it yet.
2. **A way to fake an old game** (half a day). Three exist or are near: a preview's first visit copies the live
   game's progress into its own store (`tools/preview-storage.js` 5–6), so the owner's own browser **is** a
   player from before on the preview; the developer console loads saved states before anything reads the store
   (`src/devEarly.ts` 33–46, `src/devConsole.ts` "Saved states"); and, new, a word `?first5&try=haulage,oldsave`
   that seeds a small old game in the memory-only store, as `seedCompany` does (`src/companyTrial.ts` 39–61).
   `?try=haulage,again` (`src/openingTrial.ts` 17–22) also forgets `haulage-returning`, but never the slot.
3. **The two cards, the words, the wiring** (one day): after `main.ts` 3181; the condition in `wanted`; the
   menu lines.
4. **Fresh and riches** (one day): the reload, saving online set aside, the two fixes with their tests.
5. **The feedback card, way (a), and the counts' words** (half a day).
6. **The browser check and the phone pictures** (one day). Then the devlog entry, and the lines "For Now" in
   the pull request.
7. **Only on the owner's word, each on its own:** an address for (b); the table for (c); the database line for
   the counts; and, with the go-live step, the same cards without the switch.

### Questions only the owner can answer

Each with the default this plan builds into the trial if he says nothing. A trial rule is not a decision.

1. **Who is "from before"?** A browser that was only seen once and played nothing: card or no card?
   Default: no card; it gets the opening like a newcomer.
2. **"Continue as is": asked once, or again?** Default: once, and a line in the menu keeps the story reachable.
3. **"Restart fresh": is the old game kept, and for how long?** Default: kept in the browser for good, with a
   menu line that switches between the two; saving online stays with the old game.
4. **"Take your riches": does the minus still show for a rich player?** Default: yes, the gag as it is, one
   drive long, nothing taken.
5. **What does the story give a player who has more than the uncle left?** Default: the same cash as everyone
   (rent, Otto's share, pay); and once the flat, the van and Otto become real, they are added on top, free.
6. **What happens to their old story afterwards?** Default: it goes on at the chapter where it stood.
7. **When is feedback asked?** Default: once, at the next visit or after the first job that follows the
   opening, never right on Otto's last card.
8. **A message from inside the game?** It needs a new table: his word for the change and for applying it.
   Default: not built; the Discord button only.
9. **An email address?** Which one may be shown publicly. Default: none; no email button.
10. **May the choices be counted?** One more line in the database's list of words. Default: built, listed on
    the preview, sent nowhere until he says so.
11. **The words** of both cards and the feedback card, in three languages. Default: the drafts above.
12. **A game loaded on a second device after the story was played on the first:** asked again there? Default:
    no, as soon as the game it loads says the opening is done.

## Not checked

Nothing was run. Whether the card lies over the start screen; whether the map's bank opens its own screen during
the opening for a player with cash; whether hired drivers earn while the opening runs; whether the opening's
deliveries bring home points; how big a real old game is in characters; the site's privacy text; the function
`count_play` as it is on the server today. The SQL above was written from the files in `docs/supabase/`, not
tried against a database.
