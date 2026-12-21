// Knightfall — chess site: board, engine bots, clocks, review, puzzles, online play
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const FILES = 'abcdefgh';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').slice(0, n || 20);

  // ======================= i18n =======================
  const L = {
    en: { play: 'Play', online: 'Play online', puzzles: 'Puzzles', history: 'My games', settings: 'Settings', vsComputer: 'Play the computer', passPlay: 'Pass and play', chooseBot: 'Choose an opponent', color: 'I play', white: 'White', black: 'Black', random: 'Random', time: 'Time control', none: 'No clock', start: 'Play', moves: 'Moves', resign: 'Resign', draw: 'Offer draw', undo: 'Take back', hint: 'Hint', flip: 'Flip board', newGame: 'New game', review: 'Game review', rematch: 'Rematch', copyPgn: 'Copy PGN', copied: 'Copied', analysis: 'Evaluation bar',
      wins: 'wins', checkmate: 'by checkmate', resignation: 'by resignation', timeout: 'on time', stalemate: 'Draw by stalemate', repetition: 'Draw by repetition', material: 'Draw by insufficient material', fifty: 'Draw by the 50-move rule', agreed: 'Draw by agreement', abandon: 'opponent left', youWin: 'You won!', youLose: 'You lost', drawn: 'Draw',
      thinking: 'Thinking…', yourMove: 'Your move', theirMove: 'Opponent to move', toMove: 'to move', check: 'Check!',
      reviewing: 'Analysing game…', accuracy: 'Accuracy', best: 'Best', excellent: 'Excellent', good: 'Good', inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder', bestWas: 'Best was',
      puzzleTitle: 'Find the best move', mateIn: 'Mate in', solved: 'Solved!', wrong: 'Not the move — try again', next: 'Next puzzle', retry: 'Retry', showSol: 'Show solution', streak: 'Streak', puzzleRating: 'Puzzle rating', whiteToMove: 'White to move', blackToMove: 'Black to move',
      name: 'Name', rating: 'Rating', createSeek: 'Create a challenge', openSeeks: 'Open challenges', accept: 'Accept', cancel: 'Cancel', waiting: 'Waiting for an opponent…', noSeeks: 'No open challenges right now. Create one and share this page with a friend.', onlineOff: 'Online play connects when this page is opened from its claude.ai link while signed in. You can still play the computer and pass-and-play.', spectate: 'Watch', opponentLeft: 'Your opponent left the game.', claimWin: 'Claim win', drawOffered: 'Your opponent offers a draw', acceptDraw: 'Accept', decline: 'Decline', rematchAsked: 'Opponent wants a rematch', connecting: 'Connecting…', onlineNow: 'online', inGame: 'In game', watching: 'Watching',
      board: 'Board theme', sound: 'Sounds', coords: 'Show coordinates', dots: 'Show legal moves', autoQueen: 'Always promote to queen', animation: 'Piece animation', language: 'Language', autoFlip: 'Flip board after each move (pass and play)', fast: 'Fast', normal: 'Normal', off: 'Off',
      noGames: 'No games yet.', vs: 'vs', played: 'Games', won: 'Won', lost: 'Lost', drew: 'Drawn', lvl: 'Level', promote: 'Promote to', you: 'You', guest: 'Guest', rightClick: 'Right-click to draw arrows and highlight squares.', tagline: 'Play chess against the computer, friends, or solve puzzles.', puzzleOf: 'Puzzle', of: 'of', hintTxt: 'Hint shown on the board', botRating: 'Vs computer', daily: 'Daily puzzle', practice: 'Practice', dailyStreak: 'Daily streak', dailyFailed: 'Missed today — try practice', solvedCount: 'Solved', aborted: 'Game aborted', oppGone: 'Opponent disconnected — they have 30 seconds to come back', leaderboard: 'Leaderboard', serverOff: 'Cannot reach the game server. Retrying…', solveDaily: 'Solve today\'s puzzle', lockedTxt: 'Secret — beat Sivanek Bot or The Rulemaker to unlock', madeup: 'by a rule he just made up', yourrule: 'by your own made-up rule', send: 'Send', powerWeek: '⚡ Power Week — limited time!', powerWeekTxt: 'Create a Power match: both players get the Rulemaker’s powers, once each. Just for fun — ratings don’t change.', endsIn: 'Ends in', powerMatch: 'Power match', pwNote: 'Power match: each power once per game · unrated', yourPowers: 'Stolen powers', rulebook: 'The Rulebook', writeRule: 'Write your own rule…', rbBanish: 'Rule: banish a piece', rbSkip: 'Rule: he skips a turn', rbFinal: 'FINAL RULE (win)', pickTarget: 'Pick one of the opponent’s pieces (not the king)', powerFail: 'That would be an illegal position — try another piece', extraMove: 'Time frozen — you get two moves in a row!', noRating: 'Powers used: no rating change', powersUnlocked: 'You stole his powers! Use them against any bot.', rulebookUnlocked: 'You took his Rulebook! Write your own rules and talk back.', counterQ: 'The Rulemaker invokes a rule:', counterYes: 'Use counter-rule!', counterNo: 'Accept defeat', counterReady: 'Counter-rule ready: you can cancel one of his made-up checkmates.', counterUsed: 'Counter-rule used this game.', talkTo: 'Talk back to The Rulemaker…', defaultRule: 'My rule beats your rule.', rmHit: 'HEY! Those are MY powers!|You stole that from me!|Ouch! Give that back!|Who said you could use black holes?!|That is copyright infringement of my powers!', rmOutraged: 'You can\'t write rules! Only I write rules!|MY RULEBOOK! You\'re using MY rulebook!|That rule is not in the rulebook… oh wait, it is now.|NOOO! Rule 1: you may not make rules!', rmCountered: 'WHAT?! A counter-rule?! That\'s… that\'s my trick!|You can\'t cancel MY rule with MY rulebook!|My power… it\'s fading… I can\'t think straight!', rpSorry: 'Apology received. Apology rejected.|Sorry is not a chess move.', rpCheat: 'I\'m not cheating. I\'m INNOVATING.|Cheating? I wrote the rules, so it\'s legal.', rpRule: 'My rules, my game.|Rule 47: I am always right.|Every rule is a good rule if I made it.', rpLaugh: 'Stop laughing! New rule: laughing is illegal.|You won\'t laugh after my black hole.', rpInsult: 'Rude! I\'m adding that to the rulebook as a penalty.|Says the one who almost lost to a made-up rule.', rpHi: 'Hello, future loser.|Oh, it\'s you again. The rulebook thief.', rpPower: 'My powers are stronger than yours. I had them first.|Black holes are a privilege, not a right.', rpQuestion: 'I don\'t answer questions. New rule.|The answer is: I win.', rpDefault: 'Interesting. Irrelevant, but interesting.|I\'ll pretend I didn\'t hear that.|Hmm. Writing that down in the rulebook… under "nonsense".|Talk is cheap. Black holes are free.', rmPass: 'Go ahead, I\'ll skip. I don\'t need moves.|Hmph. Take another one.|I\'m saving my power…|Move again, I\'m busy inventing rules.', rmAngry: 'WHAT?! Who taught you that?!|That bishop move is ILLEGAL in my rulebook!|I\'m SO angry my rules stopped working!|This is not fair! I demand a rematch NOW!|My black holes won\'t open! WHAT DID YOU DO?!|I\'m telling everyone you cheated!|Stop smiling at the screen!|My powers… GONE! Because of a BISHOP?!', rmCalm: '…fine. You may checkmate me now. I hate this.', rmWait: 'NO checkmate yet! You have to listen to me first!', rules: 'New rule: knights are illegal. Checkmate!|New rule: whoever moves first loses. Checkmate!|New rule: my king is invisible. Checkmate!|New rule: kings may not stand on light squares. Checkmate!|New rule: it is my birthday, so I win. Checkmate!|New rule: pawns can fly now. Checkmate!', unlocked: 'Secret bot unlocked: Lolgys Bot (10000)!', publisher: 'by Spect Games' },
    cs: { play: 'Hrát', online: 'Hrát online', puzzles: 'Úlohy', history: 'Moje partie', settings: 'Nastavení', vsComputer: 'Hrát proti počítači', passPlay: 'Hra na jednom zařízení', chooseBot: 'Vyber soupeře', color: 'Hraji za', white: 'Bílé', black: 'Černé', random: 'Náhodně', time: 'Tempo', none: 'Bez hodin', start: 'Hrát', moves: 'Tahy', resign: 'Vzdát', draw: 'Nabídnout remízu', undo: 'Vrátit tah', hint: 'Nápověda', flip: 'Otočit šachovnici', newGame: 'Nová partie', review: 'Rozbor partie', rematch: 'Odveta', copyPgn: 'Kopírovat PGN', copied: 'Zkopírováno', analysis: 'Ukazatel hodnocení',
      wins: 'vyhrávají', checkmate: 'matem', resignation: 'vzdáním', timeout: 'na čas', stalemate: 'Remíza patem', repetition: 'Remíza opakováním', material: 'Remíza pro nedostatek materiálu', fifty: 'Remíza pravidlem 50 tahů', agreed: 'Remíza dohodou', abandon: 'soupeř odešel', youWin: 'Vyhrál jsi!', youLose: 'Prohrál jsi', drawn: 'Remíza',
      thinking: 'Přemýšlím…', yourMove: 'Jsi na tahu', theirMove: 'Na tahu je soupeř', toMove: 'na tahu', check: 'Šach!',
      reviewing: 'Analyzuji partii…', accuracy: 'Přesnost', best: 'Nejlepší', excellent: 'Výborný', good: 'Dobrý', inaccuracy: 'Nepřesnost', mistake: 'Chyba', blunder: 'Hrubá chyba', bestWas: 'Nejlepší bylo',
      puzzleTitle: 'Najdi nejlepší tah', mateIn: 'Mat v', solved: 'Vyřešeno!', wrong: 'To není ono — zkus to znovu', next: 'Další úloha', retry: 'Znovu', showSol: 'Ukázat řešení', streak: 'Série', puzzleRating: 'Rating úloh', whiteToMove: 'Bílý na tahu', blackToMove: 'Černý na tahu',
      name: 'Jméno', rating: 'Rating', createSeek: 'Vytvořit výzvu', openSeeks: 'Otevřené výzvy', accept: 'Přijmout', cancel: 'Zrušit', waiting: 'Čekám na soupeře…', noSeeks: 'Teď tu nejsou žádné výzvy. Vytvoř jednu a pošli tuhle stránku kamarádovi.', onlineOff: 'Online hra se připojí, když stránku otevřeš z jejího odkazu na claude.ai a jsi přihlášený. Proti počítači a na jednom zařízení se dá hrát vždy.', spectate: 'Sledovat', opponentLeft: 'Soupeř opustil partii.', claimWin: 'Přiznat výhru', drawOffered: 'Soupeř nabízí remízu', acceptDraw: 'Přijmout', decline: 'Odmítnout', rematchAsked: 'Soupeř chce odvetu', connecting: 'Připojuji…', onlineNow: 'online', inGame: 'Ve hře', watching: 'Sleduješ',
      board: 'Vzhled šachovnice', sound: 'Zvuky', coords: 'Zobrazit souřadnice', dots: 'Zobrazit možné tahy', autoQueen: 'Vždy proměnit v dámu', animation: 'Animace figur', language: 'Jazyk', autoFlip: 'Otáčet šachovnici po každém tahu (na jednom zařízení)', fast: 'Rychlá', normal: 'Normální', off: 'Vypnuto',
      noGames: 'Zatím žádné partie.', vs: 'vs', played: 'Partie', won: 'Výhry', lost: 'Prohry', drew: 'Remízy', lvl: 'Úroveň', promote: 'Proměnit v', you: 'Ty', guest: 'Host', rightClick: 'Pravým tlačítkem kreslíš šipky a značíš pole.', tagline: 'Hraj šachy proti počítači, s kamarády, nebo řeš úlohy.', puzzleOf: 'Úloha', of: 'z', hintTxt: 'Nápověda je na šachovnici', botRating: 'Proti počítači', daily: 'Úloha dne', practice: 'Trénink', dailyStreak: 'Denní série', dailyFailed: 'Dnes nevyšlo — zkus trénink', solvedCount: 'Vyřešeno', aborted: 'Partie zrušena', oppGone: 'Soupeř se odpojil — má 30 sekund na návrat', leaderboard: 'Žebříček', serverOff: 'Nelze se spojit se serverem. Zkouším znovu…', solveDaily: 'Vyřešit dnešní úlohu', lockedTxt: 'Tajný — poraz Sivanek Bota nebo Rulemakera a odemkni ho', madeup: 'pravidlem, které si právě vymyslel', yourrule: 'tvým vlastním vymyšleným pravidlem', send: 'Odeslat', powerWeek: '⚡ Týden sil — jen omezenou dobu!', powerWeekTxt: 'Vytvoř Silový zápas: oba hráči dostanou síly Rulemakera, každou jednou. Jen pro zábavu — rating se nemění.', endsIn: 'Končí za', powerMatch: 'Silový zápas', pwNote: 'Silový zápas: každá síla jednou za partii · bez ratingu', yourPowers: 'Ukradené síly', rulebook: 'Kniha pravidel', writeRule: 'Napiš vlastní pravidlo…', rbBanish: 'Pravidlo: vyhoď figuru', rbSkip: 'Pravidlo: vynechá tah', rbFinal: 'KONEČNÉ PRAVIDLO (výhra)', pickTarget: 'Vyber soupeřovu figuru (ne krále)', powerFail: 'To by byla nepovolená pozice — zkus jinou figuru', extraMove: 'Čas zamrzl — táhneš dvakrát po sobě!', noRating: 'Použity síly: rating se nemění', powersUnlocked: 'Ukradl jsi jeho síly! Použij je proti jakémukoli botovi.', rulebookUnlocked: 'Získal jsi jeho Knihu pravidel! Piš vlastní pravidla a odpovídej mu.', counterQ: 'Rulemaker vyhlašuje pravidlo:', counterYes: 'Použít protipravidlo!', counterNo: 'Přijmout porážku', counterReady: 'Protipravidlo připraveno: můžeš zrušit jeden jeho vymyšlený mat.', counterUsed: 'Protipravidlo v této partii použito.', talkTo: 'Odpověz Rulemakerovi…', defaultRule: 'Moje pravidlo poráží tvoje pravidlo.', rmHit: 'HEJ! To jsou MOJE síly!|Tos mi ukradl!|Au! Vrať mi to!|Kdo ti dovolil používat černé díry?!|To je porušení autorských práv na moje síly!', rmOutraged: 'Ty nesmíš psát pravidla! Pravidla píšu jen já!|MOJE KNIHA PRAVIDEL! Používáš MOJI knihu!|Tohle pravidlo v knize není… aha, teď už je.|NEEE! Pravidlo 1: ty nesmíš vymýšlet pravidla!', rmCountered: 'COŽE?! Protipravidlo?! To je… to je můj trik!|Nemůžeš zrušit MOJE pravidlo MOJÍ knihou!|Moje síla… slábne… nemůžu se soustředit!', rpSorry: 'Omluva přijata. Omluva zamítnuta.|Promiň není šachový tah.', rpCheat: 'Já nepodvádím. Já INOVUJU.|Podvod? Pravidla jsem napsal já, takže je to legální.', rpRule: 'Moje pravidla, moje hra.|Pravidlo 47: mám vždycky pravdu.|Každé pravidlo je dobré, když ho vymyslím já.', rpLaugh: 'Přestaň se smát! Nové pravidlo: smích je zakázaný.|Po mojí černé díře se smát nebudeš.', rpInsult: 'Drzost! Přidávám to do knihy jako trest.|Říká ten, kdo skoro prohrál s vymyšleným pravidlem.', rpHi: 'Ahoj, budoucí poražený.|Á, zase ty. Zloděj knihy pravidel.', rpPower: 'Moje síly jsou silnější než tvoje. Měl jsem je první.|Černé díry jsou výsada, ne právo.', rpQuestion: 'Na otázky neodpovídám. Nové pravidlo.|Odpověď zní: vyhraju já.', rpDefault: 'Zajímavé. Nepodstatné, ale zajímavé.|Budu dělat, že jsem to neslyšel.|Hmm. Zapisuju to do knihy… pod „nesmysly“.|Mluvit je levné. Černé díry jsou zdarma.', rmPass: 'Klidně, já tah vynechám. Nepotřebuju tahy.|Hmpf. Táhni znovu.|Šetřím si síly…|Táhni zase, vymýšlím pravidla.', rmAngry: 'COŽE?! Kdo tě to naučil?!|Tenhle tah střelcem je v mých pravidlech ZAKÁZANÝ!|Jsem tak naštvaný, že mi přestala fungovat pravidla!|To není fér! Chci odvetu HNED!|Moje černé díry se neotevřou! CO JSI UDĚLAL?!|Všem řeknu, že podvádíš!|Přestaň se smát do obrazovky!|Moje síly… PRYČ! Kvůli STŘELCI?!', rmCalm: '…no dobře. Teď mi můžeš dát mat. Nesnáším to.', rmWait: 'Ještě žádný mat! Nejdřív mě musíš vyslechnout!', rules: 'Nové pravidlo: jezdci jsou zakázaní. Mat!|Nové pravidlo: kdo táhne první, prohrál. Mat!|Nové pravidlo: můj král je neviditelný. Mat!|Nové pravidlo: králové nesmí stát na bílých polích. Mat!|Nové pravidlo: mám narozeniny, takže vyhrávám. Mat!|Nové pravidlo: pěšci teď umí létat. Mat!', unlocked: 'Odemčen tajný bot: Lolgys Bot (10000)!', publisher: 'od Spect Games' }
  };
  let lang = 'en';
  const t = k => (L[lang] && L[lang][k]) || L.en[k] || k;
  function applyLang() { document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t)); document.documentElement.lang = lang; }

  // ======================= profile =======================
  const KEY = 'knightfall_v1';
  const P = {
    d: null, db: null, uid: null,
    def() { return { name: 'Player' + Math.floor(1000 + Math.random() * 9000), rating: 1200, ogames: 0, brating: 800, bgames: 0, prating: 1000, pgames: 0, daily: {}, dstreak: 0, dlast: '', token: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''), streak: 0, best: 0, w: 0, l: 0, dr: 0, games: [], solved: [], upd: 0,
      s: { lang: (navigator.language || 'en').slice(0, 2) === 'cs' || (navigator.language || '').slice(0, 2) === 'sk' ? 'cs' : 'en', theme: 'walnut', sound: true, coords: true, dots: true, autoQ: false, anim: 'normal', autoFlip: false, evalBar: true, bot: 3, color: 'w', tc: 'none', otc: '5+0', ocol: 'r' } }; },
    load() { let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} this.d = Object.assign(this.def(), d || {}); this.d.s = Object.assign(this.def().s, (d && d.s) || {}); lang = this.d.s.lang; },
    save() { this.d.upd = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) {} clearTimeout(this._t); this._t = setTimeout(() => this.push(), 1500); },
    async connect() {
      try {
        const c = window.claude; if (!c || !c.use) return;
        const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
        const uid = await user.id(); if (!uid) return; this.db = db; this.uid = uid;
        const snap = await db.doc('data/users/' + uid + '/profile').get();
        if (snap.exists) { const r = snap.data(); if (r && r.json) { const rem = JSON.parse(r.json); if ((rem.upd || 0) > (this.d.upd || 0)) { this.d = Object.assign(this.def(), rem); this.d.s = Object.assign(this.def().s, rem.s || {}); lang = this.d.s.lang; applyLang(); applySettings(); renderSide(); } } }
      } catch (e) {}
    },
    async push() { if (!this.db || !this.uid || this.busy) return; this.busy = true; try { await this.db.doc('data/users/' + this.uid + '/profile').set({ json: JSON.stringify(this.d) }); } catch (e) {} this.busy = false; }
  };

  // ======================= sound =======================
  const SND = {
    ac: null,
    init() { if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume().catch(() => {}); return; } try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} },
    play(kind) {
      if (!P.d.s.sound || !this.ac) return;
      const ac = this.ac, t0 = ac.currentTime;
      const knock = (f, g, d, delay) => {
        const len = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
        const src = ac.createBufferSource(); src.buffer = buf; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 3;
        const gn = ac.createGain(); gn.gain.value = g; src.connect(bp); bp.connect(gn); gn.connect(ac.destination); src.start(t0 + (delay || 0));
      };
      const tone = (f, d, g, delay) => { const o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = f; gn.gain.setValueAtTime(g, t0 + (delay || 0)); gn.gain.exponentialRampToValueAtTime(.001, t0 + (delay || 0) + d); o.connect(gn); gn.connect(ac.destination); o.start(t0 + (delay || 0)); o.stop(t0 + (delay || 0) + d + .05); };
      if (kind === 'move') knock(900, 1.6, .07);
      else if (kind === 'capture') { knock(1300, 2, .08); knock(700, 1.2, .06, .03); }
      else if (kind === 'castle') { knock(900, 1.4, .06); knock(900, 1.4, .06, .09); }
      else if (kind === 'check') { knock(1000, 1.6, .07); tone(880, .15, .12, .02); }
      else if (kind === 'start') { tone(523, .12, .15); tone(784, .2, .15, .1); }
      else if (kind === 'end') { tone(784, .15, .15); tone(523, .3, .15, .12); }
      else if (kind === 'low') tone(1200, .08, .12);
      else if (kind === 'hole') { const o = ac.createOscillator(), gn = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(400, t0); o.frequency.exponentialRampToValueAtTime(30, t0 + 1.2); gn.gain.setValueAtTime(.12, t0); gn.gain.exponentialRampToValueAtTime(.001, t0 + 1.3); o.connect(gn); gn.connect(ac.destination); o.start(t0); o.stop(t0 + 1.35); knock(120, 2.5, .6, .9); }
      else if (kind === 'zap') { knock(3000, 3, .25); knock(200, 3, .5, .05); tone(1800, .1, .1); }
      else if (kind === 'blast') { knock(150, 3, .8); knock(600, 2, .4, .05); }
      else if (kind === 'good') { tone(660, .1, .15); tone(990, .18, .15, .08); }
      else if (kind === 'bad') tone(220, .2, .15);
    }
  };

  // ======================= engine =======================
  const SF_URL = window.KF_ENGINE || 'https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js';
  class Engine {
    constructor() {
      this.q = []; this.cur = null; this.ready = false; this.failed = false;
      const fail = () => { if (this.ready) return; this.failed = true; if (this.cur) { const c = this.cur; this.cur = null; this.q.unshift(c); } this.next(); };
      try {
        const src = URL.createObjectURL(new Blob(['importScripts(' + JSON.stringify(SF_URL) + ');'], { type: 'text/javascript' }));
        this.w = new Worker(src);
        this.w.onmessage = e => this.line(String(e.data));
        this.w.onerror = fail;
        this.w.postMessage('uci');
        this.boot = setTimeout(fail, 12000);
      } catch (e) { this.failed = true; }
    }
    get ok() { return this.ready && !this.failed; }
    line(s) {
      if (s.startsWith('uciok')) { this.ready = true; clearTimeout(this.boot); this.next(); return; }
      const c = this.cur; if (!c) return;
      if (s.startsWith('info') && s.includes(' pv ')) {
        const m = s.match(/score (cp|mate) (-?\d+)/), pv = s.split(' pv ')[1];
        if (m) { c.res.type = m[1]; c.res.val = +m[2]; c.res.pv = pv ? pv.split(' ') : []; if (c.onInfo) c.onInfo(c.res); }
      } else if (s.startsWith('bestmove')) { c.res.best = s.split(' ')[1]; this.cur = null; clearTimeout(c.timer); c.resolve(c.res); this.next(); }
    }
    run(fen, o) { return new Promise(resolve => { this.q.push({ fen, o: o || {}, resolve, res: {} }); this.next(); }); }
    next() {
      if (this.cur || !this.q.length) return;
      if (!this.ready && !this.failed) return; // wait for the engine to load
      const c = this.cur = this.q.shift();
      if (this.failed) { fbRun(c.fen, c.o.fallbackDepth || 2).then(r => { this.cur = null; c.resolve(r); this.next(); }); return; }
      const hash = c.o.hash || 16; if (hash !== this.hash) { this.hash = hash; this.w.postMessage('setoption name Hash value ' + hash); }
      this.w.postMessage('setoption name Skill Level value ' + (c.o.skill == null ? 20 : c.o.skill));
      this.w.postMessage('position fen ' + c.fen);
      this.w.postMessage('go ' + (c.o.depth ? 'depth ' + c.o.depth : 'movetime ' + (c.o.time || 500)));
      c.timer = setTimeout(() => { if (this.cur === c) this.w.postMessage('stop'); }, (c.o.time || 3000) + 4000);
    }
    clear() { this.q.forEach(c => c.resolve(null)); this.q = []; if (this.cur && this.ok) this.w.postMessage('stop'); }
  }
  // tiny fallback search if the worker cannot start
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  function evalBoard(g) { let s = 0; g.board().forEach((row, r) => row.forEach((p, c) => { if (!p) return; const ctr = (3.5 - Math.abs(3.5 - c)) + (3.5 - Math.abs(3.5 - r)); const adv = p.type === 'p' ? (p.color === 'w' ? 6 - r : r - 1) * 6 : 0; s += (p.color === 'w' ? 1 : -1) * (VAL[p.type] + (p.type === 'k' ? 0 : ctr * 4) + adv); })); return s; }
  function fallbackSearch(fen, depth) {
    const g = new Chess(fen), side = g.turn() === 'w' ? 1 : -1;
    const ab = (d, a, b) => { if (g.in_checkmate()) return -99999; if (g.game_over()) return 0; if (!d) return side * evalBoard(g) * (g.turn() === (side === 1 ? 'w' : 'b') ? 1 : -1); let best = -1e9; for (const m of g.moves({ verbose: true }).sort((x, y) => (y.captured ? VAL[y.captured] : 0) - (x.captured ? VAL[x.captured] : 0))) { g.move(m); const v = -ab(d - 1, -b, -a); g.undo(); if (v > best) best = v; if (v > a) a = v; if (a >= b) break; } return best; };
    let best = null, bv = -1e9; const ms = g.moves({ verbose: true }).sort(() => Math.random() - .5);
    for (const m of ms) { g.move(m); const v = -ab(depth - 1, -1e9, -bv); g.undo(); if (v > bv) { bv = v; best = m; } }
    return { best: best ? best.from + best.to + (best.promotion || '') : '(none)', type: 'cp', val: bv };
  }
  // backup engine runs in its own worker so the page never freezes while it thinks
  let FB = null, fbQ = [], fbBusy = null;
  function fbRun(fen, depth) {
    return new Promise(resolve => { fbQ.push({ fen, depth, resolve }); fbNext(); });
  }
  function fbNext() {
    if (fbBusy || !fbQ.length) return;
    const job = fbBusy = fbQ.shift();
    if (FB === null) {
      try {
        const src = 'importScripts(' + JSON.stringify(new URL('js/chess.js', location.href).href) + ');\nconst VAL=' + JSON.stringify(VAL) + ';\n' + evalBoard.toString() + '\n' + fallbackSearch.toString() + '\nonmessage=e=>postMessage(fallbackSearch(e.data.fen,e.data.depth));';
        FB = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
        FB.onmessage = e => { const j = fbBusy; fbBusy = null; clearTimeout(j.t); j.resolve(e.data); fbNext(); };
        FB.onerror = () => { FB = false; const j = fbBusy; if (j) { fbBusy = null; clearTimeout(j.t); j.resolve(fallbackSearch(j.fen, 1)); } fbNext(); };
      } catch (e) { FB = false; }
    }
    if (!FB) { fbBusy = null; setTimeout(() => { job.resolve(fallbackSearch(job.fen, Math.min(2, job.depth))); fbNext(); }, 0); return; }
    job.t = setTimeout(() => { if (fbBusy === job) { fbBusy = null; job.resolve(fallbackSearch(job.fen, 1)); fbNext(); } }, 20000);
    FB.postMessage({ fen: job.fen, depth: job.depth });
  }
  let ENG = null, ANA = null;
  const eng = () => ENG || (ENG = new Engine());
  const ana = () => ANA || (ANA = new Engine());

  // Elo: K is higher while a rating is new
  function elo(mine, opp, score, games) { const k = games < 20 ? 40 : mine >= 2400 ? 10 : 20; return Math.round(k * (score - 1 / (1 + Math.pow(10, (opp - mine) / 400)))); }
  // bots
  const BOTS = [
    { n: 'The Rulemaker', r: -1000, rulemaker: true, white: true, col: '#ff5a2a', id: 'rulemaker' },
    { n: 'Kay', r: 0, kay: true, col: '#ff9ec4' },
    { n: 'Blunder Bob', r: 1, worst: true, col: '#c9b8a0' },
    { n: 'Pip', r: 250, skill: 0, depth: 1, blunder: .45, col: '#9ad1a0' },
    { n: 'Martha', r: 500, skill: 1, depth: 1, blunder: .28, col: '#f4c06b' },
    { n: 'Tom', r: 800, skill: 3, depth: 2, blunder: .16, col: '#7fb6f0' },
    { n: 'Nora', r: 1000, skill: 5, depth: 3, blunder: .09, col: '#e59bd4' },
    { n: 'Victor', r: 1250, skill: 7, depth: 5, blunder: .05, col: '#f08d72' },
    { n: 'Lily', r: 1500, skill: 10, depth: 7, blunder: .02, col: '#b2a1f5' },
    { n: 'Henry', r: 1800, skill: 13, depth: 9, blunder: 0, col: '#79d6c8' },
    { n: 'Grace', r: 2100, skill: 16, depth: 11, blunder: 0, col: '#f0d36e' },
    { n: 'Upocenec Bot', r: 2400, skill: 18, depth: 13, blunder: 0, col: '#6fd08c' },
    { n: 'The Professor', r: 2500, skill: 19, depth: 14, blunder: 0, col: '#cfcfcf' },
    { n: 'Maximum', r: 3000, skill: 20, time: 1500, blunder: 0, col: '#ff6b5a' },
    { n: 'Pibylik Bot', r: 3000, skill: 20, time: 2000, hash: 32, blunder: 0, col: '#5ec8ff' },
    { n: 'Sivanek Bot', r: 4000, skill: 20, time: 6000, hash: 64, blunder: 0, col: '#ffd34d', boss: true, id: 'sivanek' },
    { n: 'Lolgys Bot', r: 10000, skill: 20, time: 10000, hash: 128, blunder: 0, col: '#c04dff', boss: true, secret: true, id: 'lolgys' }
  ];
  const TCS = [['none', 0, 0], ['1+0', 1, 0], ['3+0', 3, 0], ['3+2', 3, 2], ['5+0', 5, 0], ['10+0', 10, 0], ['15+10', 15, 10], ['30+0', 30, 0]];
  const tcOf = id => { const r = TCS.find(x => x[0] === id) || TCS[0]; return { id: r[0], base: r[1] * 60000, inc: r[2] * 1000 }; };

  // ======================= board =======================
  const B = { orient: 'w', fen: null, sel: null, legal: [], drag: null, arrows: [], marks: new Set(), last: null, pieces: {}, el: null, interactive: () => false, onMove: null, hint: null };
  function sqName(r, c) { return B.orient === 'w' ? FILES[c] + (8 - r) : FILES[7 - c] + (r + 1); }
  function sqRC(sq) { const f = FILES.indexOf(sq[0]), rk = +sq[1]; return B.orient === 'w' ? [8 - rk, f] : [rk - 1, 7 - f]; }
  function buildBoard() {
    const sqs = $('sqs'); sqs.innerHTML = '';
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const d = document.createElement('div'); const sq = sqName(r, c); d.dataset.sq = sq;
      d.className = 'sq ' + (((FILES.indexOf(sq[0]) + +sq[1]) % 2) ? 'lt' : 'dk');
      if (c === 0) { const s = document.createElement('span'); s.className = 'cr'; s.textContent = sq[1]; d.appendChild(s); }
      if (r === 7) { const s = document.createElement('span'); s.className = 'cf'; s.textContent = sq[0]; d.appendChild(s); }
      sqs.appendChild(d);
    }
    $('pcs').innerHTML = ''; B.pieces = {};
    if (B.fen) setPosition(B.fen, null, false);
  }
  function placeEl(el, sq) { const [r, c] = sqRC(sq); el.style.transform = `translate(${c * 100}%,${r * 100}%)`; el.dataset.sq = sq; }
  function pieceEl(code) { const el = document.createElement('div'); el.className = 'pc'; el.dataset.p = code; el.style.backgroundImage = `url("${PIECES[code]}")`; $('pcs').appendChild(el); return el; }
  function boardMap(fen) { const g = new Chess(fen), m = {}; g.board().forEach((row, r) => row.forEach((p, c) => { if (p) m[FILES[c] + (8 - r)] = p.color + p.type; })); return m; }
  // set the position; if mv (verbose chess.js move) given, animate it
  function setPosition(fen, mv, animate) {
    B.fen = fen;
    const want = boardMap(fen), have = B.pieces;
    const pcs = $('pcs'); pcs.classList.toggle('noanim', !animate || P.d.s.anim === 'off'); pcs.dataset.speed = P.d.s.anim;
    if (mv && animate) {
      const take = sq => { const e = have[sq]; if (e) { delete have[sq]; return e; } return null; };
      let capSq = mv.flags && mv.flags.includes('e') ? mv.to[0] + mv.from[1] : mv.to;
      const cap = take(capSq); if (cap) { cap.classList.add('gone'); setTimeout(() => cap.remove(), 160); }
      const e = take(mv.from); if (e) { have[mv.to] = e; placeEl(e, mv.to); }
      if (mv.flags && (mv.flags.includes('k') || mv.flags.includes('q'))) { const rk = mv.to[1], rf = mv.flags.includes('k') ? 'h' + rk : 'a' + rk, rt = mv.flags.includes('k') ? 'f' + rk : 'd' + rk; const re = take(rf); if (re) { have[rt] = re; placeEl(re, rt); } }
    } else if (mv && !animate) { /* fallthrough to reconcile */ }
    // reconcile
    for (const sq in have) if (have[sq].dataset.p !== want[sq]) { have[sq].remove(); delete have[sq]; }
    for (const sq in want) if (!have[sq]) { const e = pieceEl(want[sq]); placeEl(e, sq); have[sq] = e; }
    for (const sq in have) placeEl(have[sq], sq);
    B.last = mv ? [mv.from, mv.to] : B.last;
    paintSquares();
  }
  function paintSquares() {
    const g = B.fen ? new Chess(B.fen) : null;
    let chk = null;
    if (g && g.in_check()) { const turn = g.turn(); g.board().forEach((row, r) => row.forEach((p, c) => { if (p && p.type === 'k' && p.color === turn) chk = FILES[c] + (8 - r); })); }
    document.querySelectorAll('#sqs .sq').forEach(d => {
      const sq = d.dataset.sq;
      d.classList.toggle('last', !!B.last && B.last.includes(sq));
      d.classList.toggle('sel', B.sel === sq);
      d.classList.toggle('chk', chk === sq);
      d.classList.toggle('mark', B.marks.has(sq));
      const lg = B.legal.find(m => m.to === sq);
      d.classList.toggle('dot', !!lg && P.d.s.dots && !lg.captured);
      d.classList.toggle('ring', !!lg && P.d.s.dots && !!lg.captured);
    });
    drawArrows();
  }
  function drawArrows() {
    const svg = $('arrows'); let h = '<defs><marker id="ah" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="rgba(255,170,0,.85)"/></marker><marker id="ahb" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="rgba(60,170,255,.85)"/></marker></defs>';
    const line = (a, b, cls) => { const [r1, c1] = sqRC(a), [r2, c2] = sqRC(b); const x1 = c1 + .5, y1 = r1 + .5, x2 = c2 + .5, y2 = r2 + .5, L2 = Math.hypot(x2 - x1, y2 - y1), sx = x2 - (x2 - x1) / L2 * .35, sy = y2 - (y2 - y1) / L2 * .35; return `<line x1="${x1}" y1="${y1}" x2="${sx}" y2="${sy}" class="${cls}" marker-end="url(#${cls === 'hint' ? 'ahb' : 'ah'})"/>`; };
    for (const [a, b] of B.arrows) h += line(a, b, 'usr');
    if (B.hint) h += line(B.hint[0], B.hint[1], 'hint');
    svg.innerHTML = h;
  }
  function sqFromEvent(ev) {
    const rc = $('board').getBoundingClientRect(), x = (ev.clientX - rc.left) / rc.width, y = (ev.clientY - rc.top) / rc.height;
    if (x < 0 || y < 0 || x >= 1 || y >= 1) return null;
    return sqName(Math.floor(y * 8), Math.floor(x * 8));
  }
  function selectSq(sq) {
    B.sel = sq; const g = new Chess(B.fen); B.legal = sq ? g.moves({ square: sq, verbose: true }) : []; paintSquares();
  }
  function bindBoard() {
    const bd = $('board');
    bd.addEventListener('contextmenu', e => e.preventDefault());
    bd.addEventListener('pointerdown', ev => {
      SND.init();
      if (ev.target.closest && ev.target.closest('#promo')) return;
      if (!$('promo').hidden) { $('promo').hidden = true; const e = B.pieces[B.sel]; if (e && B.sel) placeEl(e, B.sel); selectSq(null); return; }
      const sq = sqFromEvent(ev); if (!sq) return;
      if (ev.button === 2) { B.rdown = sq; return; }
      if (ev.button !== 0) return;
      if (S.pick) { powerTarget(sq); return; }
      if (B.arrows.length || B.marks.size) { B.arrows = []; B.marks.clear(); }
      const g = new Chess(B.fen), p = g.get(sq);
      // click-move to target
      if (B.sel && B.legal.some(m => m.to === sq)) { tryMove(B.sel, sq); return; }
      if (p && B.interactive(p.color)) {
        selectSq(sq);
        const el = B.pieces[sq]; if (!el) return;
        const rc = bd.getBoundingClientRect();
        B.drag = { sq, el, rc, moved: false, x0: ev.clientX, y0: ev.clientY, wasSel: B.sel === sq };
        bd.setPointerCapture(ev.pointerId);
      } else { selectSq(null); }
    });
    bd.addEventListener('pointermove', ev => {
      const d = B.drag; if (!d) return;
      if (!d.moved && Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 4) return;
      d.moved = true; d.el.classList.add('drag');
      const s = d.rc.width / 8, x = ev.clientX - d.rc.left - s / 2, y = ev.clientY - d.rc.top - s / 2;
      d.el.style.transform = `translate(${x}px,${y}px)`;
      const over = sqFromEvent(ev); if (over !== B.hovSq) { if (B.hovEl) B.hovEl.classList.remove('hov'); B.hovSq = over; B.hovEl = over ? document.querySelector(`#sqs [data-sq="${over}"]`) : null; if (B.hovEl) B.hovEl.classList.add('hov'); }
    });
    bd.addEventListener('pointerup', ev => {
      if (ev.target.closest && ev.target.closest('#promo')) return;
      if (ev.button === 2) {
        const sq = sqFromEvent(ev); if (!sq || !B.rdown) return;
        if (sq === B.rdown) { B.marks.has(sq) ? B.marks.delete(sq) : B.marks.add(sq); }
        else { const i = B.arrows.findIndex(a => a[0] === B.rdown && a[1] === sq); if (i >= 0) B.arrows.splice(i, 1); else B.arrows.push([B.rdown, sq]); }
        B.rdown = null; paintSquares(); return;
      }
      const d = B.drag; B.drag = null; if (B.hovEl) B.hovEl.classList.remove('hov'); B.hovEl = null; B.hovSq = null;
      if (!d) return;
      d.el.classList.remove('drag');
      const sq = sqFromEvent(ev);
      if (d.moved) { if (sq && sq !== d.sq && B.legal.some(m => m.to === sq)) { d.el.style.transition = 'none'; const [r, c] = sqRC(sq); d.el.style.transform = `translate(${c * 100}%,${r * 100}%)`; void d.el.offsetWidth; d.el.style.transition = ''; tryMove(d.sq, sq); } else { placeEl(d.el, d.sq); } }
    });
  }
  function tryMove(from, to) {
    const mvs = B.legal.filter(m => m.from === from && m.to === to);
    if (!mvs.length) return;
    if (mvs[0].promotion) {
      if (P.d.s.autoQ) return commit(from, to, 'q');
      return askPromotion(from, to, mvs[0].color);
    }
    commit(from, to);
  }
  function commit(from, to, promo) { selectSq(null); B.hint = null; if (B.onMove) B.onMove(from, to, promo); }
  function askPromotion(from, to, color) {
    const ov = $('promo'); ov.innerHTML = ''; ov.hidden = false; B.sel = from;
    const [r, c] = sqRC(to); ov.style.left = (c * 12.5) + '%'; ov.style.top = r < 4 ? '0' : '50%';
    ['q', 'r', 'b', 'n'].forEach(p => { const b = document.createElement('button'); b.style.backgroundImage = `url("${PIECES[color + p]}")`; b.setAttribute('aria-label', p); b.onclick = () => { ov.hidden = true; commit(from, to, p); }; ov.appendChild(b); });
    const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.onclick = () => { ov.hidden = true; const e = B.pieces[from]; if (e) placeEl(e, from); }; ov.appendChild(x);
  }

  // ======================= game state =======================
  const S = {
    mode: null, g: new Chess(), hist: [], fens: [], view: null, players: { w: {}, b: {} }, me: 'w', over: null, clock: null, bot: null, thinking: false,
    review: null, puzzle: null, net: null, evalCache: {}
  };
  function curFen() { return S.view == null ? S.g.fen() : S.fens[S.view]; }
  function newGame(o) {
    stopClock(); eng().clear();
    rmStop(); S.rm = null; S.pw = { used: {}, rb: {}, counter: false, extra: false }; S.pick = null; S.netPower = false; S.usedPowers = false; S.srv = false; S.illegal = false; S.madeRule = null; S.mode = o.mode; S.g = new Chess(o.fen || undefined); S.hist = []; S.fens = [S.g.fen()]; S.view = null; S.over = null; S.review = null; S.thinking = false; S.drawOffer = null;
    S.players = o.players; S.me = o.me || 'w'; S.bot = o.bot || null; S.netId = o.netId || null;
    B.orient = o.orient || S.me; B.last = null; B.arrows = []; B.marks.clear(); B.hint = null;
    const tc = tcOf(o.tc || 'none'); S.tc = tc;
    S.clock = tc.base ? { w: tc.base, b: tc.base, inc: tc.inc, running: false, at: 0, low: { w: false, b: false } } : null;
    buildBoard(); setPosition(S.g.fen(), null, false);
    $('gameOver').hidden = true;
    showPanel('game'); renderGame();
    SND.init(); SND.play('start');
    updateEval();
    if (S.mode === 'bot' && S.g.turn() !== S.me) setTimeout(botMove, 500);
  }
  B.interactive = color => {
    if (S.over || S.view != null || S.thinking) return false;
    if (S.mode === 'puzzle') return S.puzzle && !S.puzzle.done && color === S.g.turn() && color === S.puzzle.side;
    if (!S.mode || S.mode === 'review' || S.mode === 'spectate') return false;
    if (color !== S.g.turn()) return false;
    if (S.mode === 'local') return true;
    return color === S.me;
  };
  B.onMove = (from, to, promo) => {
    if (S.mode === 'puzzle') return puzzleMove(from, to, promo);
    if (rmBlocksMate(from, to, promo)) return;
    playMove({ from, to, promotion: promo || 'q' }, 'me');
  };
  function playMove(m, src) {
    const mv = S.g.move(m); if (!mv) return null;
    S.hist.push(mv); S.fens.push(S.g.fen()); S.view = null;
    // clock
    if (S.clock && !S.srv) {
      const c = S.clock, mover = mv.color;
      if (c.running) { c[mover] -= performance.now() - c.at; c[mover] += c.inc; }
      if (S.hist.length >= 2 || S.mode === 'online') { c.running = true; }
      c.at = performance.now();
      if (src === 'net' && S.netClk) { c.w = S.netClk[0]; c.b = S.netClk[1]; }
    }
    setPosition(S.g.fen(), mv, true);
    SND.play(S.g.in_check() ? 'check' : mv.flags.includes('k') || mv.flags.includes('q') ? 'castle' : mv.captured ? 'capture' : 'move');
    if (S.mode === 'local' && P.d.s.autoFlip && !S.g.game_over()) { B.orient = S.g.turn(); setTimeout(() => { buildBoard(); }, 250); }
    checkEnd();
    renderGame(); updateEval();
    if (S.mode === 'online' && src === 'me') NET.sendMoves();
    if (S.mode === 'bot' && !S.over && S.g.turn() !== S.me) setTimeout(botMove, 250);
    return mv;
  }
  function checkEnd() {
    if (S.srv) return; // the server decides results
    const g = S.g; let r = null;
    if (g.in_checkmate()) r = { w: g.turn() === 'w' ? 'b' : 'w', why: 'checkmate' };
    else if (g.in_stalemate()) r = { w: 'd', why: 'stalemate' };
    else if (g.in_threefold_repetition()) r = { w: 'd', why: 'repetition' };
    else if (g.insufficient_material()) r = { w: 'd', why: 'material' };
    else if (g.in_draw()) r = { w: 'd', why: 'fifty' };
    if (r) endGame(r);
  }
  function endGame(r) {
    if (S.over) return;
    S.over = r; stopClock(); S.thinking = false; if (S.rm && S.rm.iv) { clearInterval(S.rm.iv); S.rm.iv = null; }
    SND.play('end');
    // record
    const meRes = S.mode === 'local' || S.mode === 'spectate' ? null : r.w === 'd' ? 'd' : r.w === S.me ? 'w' : 'l';
    if (S.mode === 'bot' || S.mode === 'online' || S.mode === 'local') {
      if (meRes && r.why !== 'aborted') { P.d[meRes === 'w' ? 'w' : meRes === 'l' ? 'l' : 'dr']++; }
      const sc = meRes === 'w' ? 1 : meRes === 'd' ? .5 : 0, opp = S.players[S.me === 'w' ? 'b' : 'w'];
      if (S.mode === 'online' && meRes && r.why !== 'aborted') {
        if (S.srv) { if (r.ratings && r.ratings[S.me]) { r.delta = r.ratings[S.me].delta; P.d.rating = r.ratings[S.me].new; } }
        else { r.delta = elo(P.d.rating, +opp.rating || 1200, sc, P.d.ogames); P.d.rating = Math.max(100, P.d.rating + r.delta); }
        P.d.ogames++;
      }
      if (S.mode === 'bot' && meRes === 'w' && (S.bot.id === 'sivanek' || S.bot.id === 'rulemaker') && !P.d.unlock) { P.d.unlock = true; r.unlocked = true; }
      if (S.mode === 'bot' && meRes === 'w' && S.bot.id === 'rulemaker') { P.d.rmWins = (P.d.rmWins || 0) + 1; if (P.d.rmWins === 1) r.gotPowers = true; if (P.d.rmWins === 2) r.gotBook = true; }
      if (S.mode === 'bot' && meRes && S.hist.length >= 2 && !S.usedPowers) { r.delta = elo(P.d.brating, +opp.rating, sc, P.d.bgames); P.d.brating = Math.max(100, P.d.brating + r.delta); P.d.bgames++; r.bot = true; }
      P.d.games.unshift({ d: Date.now(), m: S.mode, w: S.players.w.name, b: S.players.b.name, res: r.w === 'd' ? '½-½' : r.w === 'w' ? '1-0' : '0-1', why: r.why, me: S.me, mv: S.hist.map(m => m.from + m.to + (m.promotion || '')), tc: S.tc ? S.tc.id : 'none', start: S.fens[0] });
      P.d.games = P.d.games.slice(0, 40); P.save();
    }
    if (S.mode !== 'puzzle') setTimeout(() => showGameOver(meRes), 400);
    renderGame();
  }
  function resultText(r) {
    if (r.w === 'd') return t(r.why);
    return (r.w === 'w' ? t('white') : t('black')) + ' ' + t('wins') + ' ' + t(r.why);
  }
  function showGameOver(meRes) {
    const r = S.over; if (!r) return;
    const ov = $('gameOver'); ov.hidden = false;
    $('goTitle').textContent = meRes === 'w' ? t('youWin') : meRes === 'l' ? t('youLose') : r.w === 'd' ? t('drawn') : (r.w === 'w' ? t('white') : t('black')) + ' ' + t('wins');
    $('goSub').textContent = (r.why === 'madeup' && S.madeRule ? '“' + S.madeRule + '” — ' : r.why === 'yourrule' && S.myRule ? '“' + S.myRule + '” — ' : '') + resultText(r) + (r.delta != null ? ` · ${t(r.bot ? 'botRating' : 'rating')} ${r.bot ? P.d.brating : P.d.rating} (${r.delta >= 0 ? '+' : ''}${r.delta})` : '');
    renderSide();
    ov.dataset.res = meRes || 'n';
    $('goRematch').hidden = !(S.mode === 'bot' || S.mode === 'online' || S.mode === 'local');
    const un = [r.unlocked && t('unlocked'), r.gotPowers && t('powersUnlocked'), r.gotBook && t('rulebookUnlocked'), S.usedPowers && S.mode === 'bot' && t('noRating')].filter(Boolean);
    $('goUnlock').hidden = !un.length; $('goUnlock').textContent = un.join(' · ');
    $('goReview').hidden = S.hist.length < 2 || !!S.illegal;
  }
  // clocks
  let clockTimer = null;
  function stopClock() { if (S.clock) { const c = S.clock; if (c.running) { c[S.g.turn()] -= performance.now() - c.at; c.running = false; } } }
  function clockVal(side) { const c = S.clock; if (!c) return null; let v = c[side]; if (c.running && !S.over && S.g.turn() === side) v -= performance.now() - c.at; return Math.max(0, v); }
  function fmtClock(ms) { if (ms == null) return ''; const s = ms / 1000; if (s < 20) return Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0'); const m = Math.floor(s / 60), ss = Math.floor(s % 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); }
  function tickClocks() {
    if (!S.clock || S.over) return;
    for (const side of ['w', 'b']) {
      const v = clockVal(side), el = $(barOf(side) + 'Clock');
      if (el) { el.textContent = fmtClock(v); el.classList.toggle('run', S.clock.running && S.g.turn() === side); el.classList.toggle('low', v < 20000); }
      if (v < 10000 && !S.clock.low[side] && S.clock.running && S.g.turn() === side && side === S.me) { S.clock.low[side] = true; SND.play('low'); }
      if (v <= 0 && S.clock.running && S.g.turn() === side) {
        if (S.mode === 'online') { if (!S.srv) NET.flag(side); }
        else { const other = side === 'w' ? 'b' : 'w'; const g = new Chess(S.g.fen()); const onlyKing = g.board().flat().filter(p => p && p.color === other).length === 1; endGame({ w: onlyKing ? 'd' : other, why: onlyKing ? 'material' : 'timeout' }); }
      }
    }
  }
  function barOf(side) { return side === B.orient ? 'bot' : 'top'; }

  // bot
  // Blunder Bob: picks the move that hands the most material to the opponent, never mates on purpose
  function worstMove(g) {
    const ms = g.moves({ verbose: true });
    if (Math.random() < .2) return ms[Math.floor(Math.random() * ms.length)];
    let best = [], bs = -1e9;
    for (const m of ms) {
      g.move(m);
      let score = 0;
      if (g.in_checkmate()) score = -1e6;
      else { let give = 0; for (const r of g.moves({ verbose: true })) { let v = r.captured ? VAL[r.captured] : 0; if (r.san.includes('#')) v = 5000; if (v > give) give = v; } score = give - (m.captured ? VAL[m.captured] : 0) + Math.random() * 30; }
      g.undo();
      if (score > bs) { bs = score; best = [m]; } else if (score === bs) best.push(m);
    }
    return best[Math.floor(Math.random() * best.length)];
  }
  // Kay doesn't know the rules: teleports a piece to a random square (never leaves his own king in check)
  function kayIllegal(fen, avoid) {
    const g = new Chess(fen), me = g.turn(), opp = me === 'w' ? 'b' : 'w', own = [];
    g.board().forEach((row, r) => row.forEach((p, c) => { if (p && p.color === me && p.type !== 'k') own.push(FILES[c] + (8 - r)); }));
    for (let i = 0; i < 80 && own.length; i++) {
      const from = own[Math.floor(Math.random() * own.length)], to = FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
      const p = g.get(from), tg = g.get(to);
      if (to === from || (avoid && avoid.includes(to)) || (tg && (tg.color === me || tg.type === 'k')) || (p.type === 'p' && (to[1] === '1' || to[1] === '8'))) continue;
      if (g.moves({ square: from, verbose: true }).some(m => m.to === to)) continue; // that would be a legal move — Kay wants chaos
      const ng = new Chess(fen); ng.remove(from); ng.remove(to); ng.put(p, to);
      const f = ng.fen().split(' ');
      // castling rights stay only where king and rook are still home
      const home = (sq, pc) => { const x = ng.get(sq); return x && x.type === pc[1] && x.color === pc[0]; };
      f[2] = [['K', 'e1', 'h1', 'w'], ['Q', 'e1', 'a1', 'w'], ['k', 'e8', 'h8', 'b'], ['q', 'e8', 'a8', 'b']].filter(([c, k, rk, col]) => f[2].includes(c) && home(k, col + 'k') && home(rk, col + 'r')).map(x => x[0]).join('') || '-';
      f[3] = '-';
      if (new Chess(f.join(' ')).in_check()) continue; // Kay's own king may not be left in check
      f[1] = opp; f[4] = '0'; if (me === 'b') f[5] = String(+f[5] + 1);
      const nf = f.join(' '); if (!new Chess().validate_fen(nf).valid) continue;
      return { from, to, piece: p.type, color: me, captured: tg ? tg.type : undefined, fen: nf };
    }
    return null;
  }
  function kayMove(avoid) {
    const ill = Math.random() < .75 ? kayIllegal(S.g.fen(), avoid) : null;
    if (!ill) { let ms = S.g.moves({ verbose: true }); if (avoid) { const f = ms.filter(m => !avoid.includes(m.to)); if (f.length) ms = f; } const m = ms[Math.floor(Math.random() * ms.length)]; return playMove({ from: m.from, to: m.to, promotion: 'q' }, 'bot'); }
    const mv = { from: ill.from, to: ill.to, color: ill.color, piece: ill.piece, captured: ill.captured, flags: '', illegal: true, san: (ill.piece === 'p' ? '' : ill.piece.toUpperCase()) + ill.from + '→' + ill.to + '⁉' };
    if (S.clock && S.clock.running) { S.clock[ill.color] -= performance.now() - S.clock.at; S.clock[ill.color] += S.clock.inc; }
    if (S.clock) { if (S.hist.length >= 1) S.clock.running = true; S.clock.at = performance.now(); }
    S.illegal = true; S.g = new Chess(ill.fen); S.hist.push(mv); S.fens.push(ill.fen); S.view = null;
    setPosition(ill.fen, mv, true); SND.play(S.g.in_check() ? 'check' : mv.captured ? 'capture' : 'move');
    toast('Kay: ' + mv.san);
    checkEnd(); renderGame(); updateEval();
  }
  // ================= The Rulemaker & powers =================
  const ABIL = { blackhole: 'BLACK HOLE!!', thunder: 'THUNDER STRIKE!!', inferno: 'INFERNO BURST!!', beam: 'SPIRIT BEAM!!', meteor: 'METEOR SHOWER!!', possess: 'POSSESSION!!', clone: 'MIRROR CLONE!!', freeze: 'TIME FREEZE!!' };
  const ZAP = ['blackhole', 'thunder', 'inferno', 'beam'];
  const PLAYER_POWERS = ['blackhole', 'thunder', 'inferno', 'beam', 'meteor', 'possess', 'freeze'];
  const TARGETED = ['blackhole', 'thunder', 'inferno', 'beam', 'possess', 'rule'];
  let bubbleT = null;
  function say(txt, ms) { const b = $('rant'); b.textContent = txt; b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); clearTimeout(bubbleT); if (ms !== 0) bubbleT = setTimeout(() => b.hidden = true, ms || 3500); }
  function lines(k) { return t(k).split('|'); }
  function pickLine(k) { const l = lines(k); return l[Math.floor(Math.random() * l.length)]; }
  function vsRM() { return S.mode === 'bot' && S.bot && S.bot.rulemaker; }
  function rmStop() { if (S.rm && S.rm.iv) clearInterval(S.rm.iv); $('rant').hidden = true; $('counter').hidden = true; }
  function turnFen(g, side) { const f = g.fen().split(' '); const was = f[1]; f[1] = side; f[3] = '-'; f[4] = String(+f[4] + 1); if (was === 'b' && side === 'w') f[5] = String(+f[5] + 1); return f.join(' '); }
  function okFen(fen) { if (!new Chess().validate_fen(fen).valid) return false; const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; return !new Chess(f.join(' ')).in_check(); }
  // apply a special (non-chess) action for `mv.color`; the turn passes as the fen says
  function specialCommit(fen, mv) {
    const side = mv.color;
    if (S.clock) { if (S.clock.running) { S.clock[side] -= performance.now() - S.clock.at; S.clock[side] += S.clock.inc; } if (S.hist.length >= 1) S.clock.running = true; S.clock.at = performance.now(); }
    S.illegal = true; S.g = new Chess(fen); S.hist.push(mv); S.fens.push(fen); S.view = null;
    setPosition(fen, mv.from && !mv.super && !mv.pass ? mv : null, !!(mv.from && !mv.super && !mv.pass));
    checkEnd(); renderGame(); updateEval();
    if (S.mode === 'bot' && !S.over && S.g.turn() !== S.me) setTimeout(botMove, 500);
  }
  function passTurn(side, quiet) {
    const g = S.g; if (g.in_check()) return false;
    if (!quiet && side !== S.me && vsRM()) say(pickLine('rmPass'));
    specialCommit(turnFen(g, side === 'w' ? 'b' : 'w'), { color: side, pass: true, from: null, to: null, flags: '', san: side === S.me ? '…' : '…' });
    return true;
  }
  // animation for one or more squares
  function playFx(kind, squares, cb, label) {
    const bd = $('board'), els = [];
    for (const sq of squares) {
      const [r, c] = sqRC(sq), fx = document.createElement('div');
      fx.className = 'fx fx-' + kind; fx.style.left = (kind === 'beam' ? 0 : c * 12.5) + '%'; fx.style.top = (r * 12.5) + '%';
      bd.appendChild(fx); els.push(fx);
      const pe = B.pieces[sq]; if (pe && kind !== 'clone') setTimeout(() => pe.classList.add('gone-' + (kind === 'meteor' ? 'inferno' : kind)), kind === 'blackhole' ? 250 : kind === 'meteor' ? 600 : 350);
    }
    if (kind === 'freeze') bd.classList.add('frozen');
    const ban = document.createElement('div'); ban.className = 'banner b-' + kind; ban.innerHTML = '<span></span>'; ban.firstChild.textContent = label || ABIL[kind]; $('boardBox').appendChild(ban);
    bd.classList.add('shake');
    SND.play(kind === 'thunder' ? 'zap' : kind === 'blackhole' ? 'hole' : kind === 'freeze' || kind === 'clone' || kind === 'possess' || kind === 'rule' ? 'hole' : 'blast');
    setTimeout(() => { els.forEach(e => e.remove()); ban.remove(); bd.classList.remove('shake'); bd.classList.remove('frozen'); cb(); }, kind === 'freeze' ? 1900 : 1500);
  }
  function piecesOf(g, color, filt) { const out = []; g.board().forEach((row, r) => row.forEach((p, c) => { const sq = FILES[c] + (8 - r); if (p && p.color === color && p.type !== 'k' && (!filt || filt(p, sq))) out.push({ sq, p }); })); return out; }
  // perform an ability for `side`. o: {sq, avoid, best}. cb(ok) after commit
  function ability(side, kind, o, cb) {
    o = o || {}; cb = cb || (() => {});
    const vic = side === 'w' ? 'b' : 'w', g = new Chess(S.g.fen()), avoid = o.avoid || [];
    const pickTarget = () => {
      if (o.sq) { const p = g.get(o.sq); return p && p.color === vic && p.type !== 'k' ? { sq: o.sq, p } : null; }
      const ts = piecesOf(g, vic, (p, sq) => !avoid.includes(sq)).sort((a, b) => VAL[b.p.type] - VAL[a.p.type]);
      if (!ts.length) return null; return o.best ? ts[0] : ts[Math.floor(Math.random() * Math.min(4, ts.length))];
    };
    let squares = [], rec = null, label = null;
    if (ZAP.includes(kind) || kind === 'rule') {
      const tg = pickTarget(); if (!tg) return cb(false);
      g.remove(tg.sq); squares = [tg.sq]; rec = { from: tg.sq, captured: tg.p.type, san: (kind === 'rule' ? 'RULE' : ABIL[kind].replace(/!+/, '')) + ' ' + tg.sq + '⁉' };
      if (kind === 'rule') label = 'NEW RULE!!';
    } else if (kind === 'meteor') {
      let ps = piecesOf(g, vic, (p, sq) => p.type === 'p' && !avoid.includes(sq));
      if (!ps.length) return ability(side, 'thunder', o, cb);
      ps = ps.sort(() => Math.random() - .5).slice(0, 2); ps.forEach(x => g.remove(x.sq)); squares = ps.map(x => x.sq);
      rec = { from: squares[0], captured: 'p', san: 'METEOR ' + squares.join('+') + '⁉' };
    } else if (kind === 'possess') {
      const tg = pickTarget(); if (!tg) return cb(false);
      g.remove(tg.sq); g.put({ type: tg.p.type, color: side }, tg.sq); squares = [tg.sq]; rec = { from: tg.sq, san: 'POSSESSION ' + tg.sq + '⁉' };
    } else if (kind === 'clone') {
      const mine = piecesOf(g, side, p => p.type !== 'p'); const empt = [];
      g.board().forEach((row, r) => row.forEach((p, c) => { if (!p && r > 0 && r < 7) empt.push(FILES[c] + (8 - r)); }));
      if (!mine.length || !empt.length) return ability(side, 'thunder', o, cb);
      const src = mine[Math.floor(Math.random() * mine.length)], dst = empt[Math.floor(Math.random() * empt.length)];
      g.put({ type: src.p.type, color: side }, dst); squares = [dst]; rec = { from: dst, san: 'CLONE ' + src.p.type.toUpperCase() + dst + '⁉' };
    } else if (kind === 'freeze') {
      // two moves in a row (the first must not give check)
      const m1s = g.moves({ verbose: true }).filter(m => !/[+#]/.test(m.san)); if (!m1s.length) return ability(side, 'thunder', o, cb);
      const m1 = m1s[Math.floor(Math.random() * m1s.length)]; g.move(m1);
      const g2 = new Chess(turnFen(g, side)); const m2s = g2.moves({ verbose: true }); if (!m2s.length) return ability(side, 'thunder', o, cb);
      const m2 = m2s[Math.floor(Math.random() * m2s.length)]; g2.move(m2);
      const nf = g2.fen(); if (!okFen(nf)) return ability(side, 'thunder', o, cb);
      S.thinking = true;
      return playFx('freeze', [], () => { S.thinking = false; if (S.over) return; specialCommit(nf, { color: side, super: true, illegal: true, flags: '', from: null, to: null, san: 'FREEZE ' + m1.san + ' ' + m2.san + '⁉' }); cb(true); });
    }
    const nf = turnFen(g, vic);
    if (!okFen(nf)) return cb(false);
    S.thinking = true; renderStatus();
    playFx(kind, squares, () => {
      S.thinking = false; if (S.mode !== 'bot' || S.over) return;
      specialCommit(nf, Object.assign({ color: side, super: true, illegal: true, flags: '', to: rec.from }, rec));
      cb(true);
    }, label);
  }
  // ---- the Rulemaker's turn
  function rmRandomAbility(avoid) { const ks = Object.keys(ABIL); ability('b', ks[Math.floor(Math.random() * ks.length)], { avoid }, ok => { if (!ok) passTurn('b'); }); }
  function rmDoom() {
    const kinds = ['blackhole', 'thunder', 'inferno', 'beam', 'meteor', 'possess'];
    ability('b', kinds[Math.floor(Math.random() * kinds.length)], { best: true }, () => {
      setTimeout(() => {
        if (S.over) return;
        const rule = pickLine('rules'); say(rule, 0); S.madeRule = rule;
        if (P.d.rmWins >= 2 && !S.pw.counter) return askCounter(rule);
        finalRule();
      }, 500);
    });
  }
  function finalRule() {
    const ban = document.createElement('div'); ban.className = 'banner b-final'; ban.innerHTML = '<span>FINAL RULE!!</span>'; $('boardBox').appendChild(ban); setTimeout(() => ban.remove(), 1600);
    SND.play('blast'); endGame({ w: 'b', why: 'madeup' });
  }
  function askCounter(rule) {
    S.thinking = true; const box = $('counter'); box.hidden = false;
    $('ctrText').textContent = '“' + rule + '”';
    $('ctrYes').onclick = () => {
      box.hidden = true; S.thinking = false; S.pw.counter = true; S.rm.rattled = true;
      const ban = document.createElement('div'); ban.className = 'banner b-rule'; ban.innerHTML = '<span>COUNTER RULE!!</span>'; $('boardBox').appendChild(ban); setTimeout(() => ban.remove(), 1600);
      SND.play('zap'); setTimeout(() => say(pickLine('rmCountered'), 5000), 700); renderGame();
    };
    $('ctrNo').onclick = () => { box.hidden = true; S.thinking = false; finalRule(); };
  }
  function rmAnger() {
    const R = S.rm; R.angry = true; R.until = performance.now() + 60000;
    const tick = () => {
      if (S.over || S.mode !== 'bot') return rmStop();
      const left = Math.ceil((R.until - performance.now()) / 1000);
      if (left <= 0) { clearInterval(R.iv); R.iv = null; say(t('rmCalm'), 6000); return; }
      say(pickLine('rmAngry') + '  (' + left + 's)', 0);
    };
    tick(); R.iv = setInterval(tick, 4000);
  }
  function rulemakerTurn() {
    const R = S.rm || (S.rm = {});
    if (R.rattled) { const m = worstMove(new Chess(S.g.fen())); if (m) playMove({ from: m.from, to: m.to, promotion: 'q' }, 'bot'); return; }
    const mine = S.hist.filter(m => m.color === 'w' && !m.super && !m.pass);
    const first = mine[0];
    if (first && first.piece === 'n' && first.from === 'g1' && first.to === 'f3') {
      if (!R.angry) {
        const after = mine.slice(1), e4 = after.findIndex(m => m.piece === 'p' && m.to === 'e4'), bi = after.findIndex(m => m.piece === 'b' && m.from === 'c1');
        if (e4 >= 0 && bi > e4) rmAnger();
        else if (after.length < 3) { if (!passTurn('b')) rmDoom(); return; }
        else return rmDoom();
      }
      const ms = S.g.moves({ verbose: true }); const m = ms[Math.floor(Math.random() * ms.length)];
      return playMove({ from: m.from, to: m.to, promotion: 'q' }, 'bot');
    }
    const opened = first && first.piece === 'n' && first.from === 'b1' && first.to === 'c3';
    const weak = opened && mine.slice(1, 3).some(m => m.piece === 'p' && m.to === 'e4');
    if (weak) { const m = worstMove(new Chess(S.g.fen())); if (m) playMove({ from: m.from, to: m.to, promotion: 'q' }, 'bot'); return; }
    if (opened && mine.length < 3) { const avoid = ['c3', 'e2', 'e3', 'e4']; return Math.random() < .55 ? rmRandomAbility(avoid) : kayMove(avoid); }
    rmDoom();
  }
  function rmBlocksMate(from, to, promo) {
    const R = S.rm; if (!(vsRM() && R && R.angry && performance.now() < R.until)) return false;
    const g = new Chess(S.g.fen()); const m = g.move({ from, to, promotion: promo || 'q' });
    if (!m || !g.in_checkmate()) return false;
    setPosition(S.g.fen(), null, false); SND.play('bad');
    say(t('rmWait') + ' (' + Math.ceil((R.until - performance.now()) / 1000) + 's)', 3000);
    return true;
  }
  // ---- your stolen powers & rulebook
  function onlinePower() { return S.mode === 'online' && S.srv && S.netPower; }
  function canUsePower() { return (S.mode === 'bot' || onlinePower()) && !S.over && S.view == null && !S.thinking && S.g.turn() === S.me && $('counter').hidden; }
  function usePower(kind) {
    if (!canUsePower() || S.pw.used[kind]) return;
    if (onlinePower()) { if (kind === 'freeze' || kind === 'meteor') { NET.sendPower(kind); return; } S.pick = S.pick === kind ? null : kind; renderPowers(); if (S.pick) toast(t('pickTarget')); return; }
    if (kind === 'freeze') { S.pw.used.freeze = true; S.usedPowers = true; S.pw.extra = true; playFx('freeze', [], () => { toast(t('extraMove')); renderGame(); }); if (vsRM()) say(pickLine('rmHit')); return; }
    if (kind === 'meteor') { S.pw.used.meteor = true; S.usedPowers = true; ability(S.me, 'meteor', {}, ok => { if (!ok) { S.pw.used.meteor = false; toast(t('powerFail')); } else if (vsRM()) say(pickLine('rmHit')); renderGame(); }); return; }
    S.pick = S.pick === kind ? null : kind; renderPowers(); if (S.pick) toast(t('pickTarget'));
  }
  function powerTarget(sq) {
    const kind = S.pick; S.pick = null;
    const p = new Chess(S.g.fen()).get(sq);
    if (!p || p.color === S.me || p.type === 'k') { toast(t('pickTarget')); renderPowers(); return; }
    if (onlinePower()) { NET.sendPower(kind, sq); renderPowers(); return; }
    const rbKey = kind === 'rule' ? 'banish' : null;
    ability(S.me, kind, { sq }, ok => {
      if (!ok) { toast(t('powerFail')); renderPowers(); return; }
      if (rbKey) S.pw.rb[rbKey] = true; else S.pw.used[kind] = true; S.usedPowers = true;
      if (vsRM()) say(pickLine(kind === 'rule' ? 'rmOutraged' : 'rmHit'));
      renderGame();
    });
  }
  function ruleText() { const v = clean($('rbRule').value, 80).trim(); return v || t('defaultRule'); }
  function announceRule(txt) { const ban = document.createElement('div'); ban.className = 'banner b-rule'; ban.innerHTML = '<span>NEW RULE!!</span>'; $('boardBox').appendChild(ban); setTimeout(() => ban.remove(), 1600); SND.play('hole'); toast('📜 ' + txt); }
  function useRule(what) {
    if (!canUsePower() || S.pw.rb[what]) return;
    const txt = ruleText();
    if (what === 'banish') { S.pick = 'rule'; renderPowers(); toast(t('pickTarget')); return; }
    if (what === 'skip') { S.pw.rb.skip = true; S.usedPowers = true; S.pw.extra = true; announceRule(txt); if (vsRM()) setTimeout(() => say(pickLine('rmOutraged')), 800); renderGame(); return; }
    if (what === 'final' && vsRM()) { S.pw.rb.final = true; S.usedPowers = true; announceRule(txt); S.myRule = txt; setTimeout(() => { say(pickLine('rmOutraged'), 6000); endGame({ w: S.me, why: 'yourrule' }); }, 900); }
  }
  function renderPowers() {
    const box = $('powerBox'); if (!box) return;
    const show = (S.mode === 'bot' && (P.d.rmWins || 0) >= 1) || onlinePower();
    box.hidden = !show; if (!show) return;
    const ok = canUsePower(), list = $('powerList'); list.innerHTML = '';
    PLAYER_POWERS.forEach(k => {
      const b = document.createElement('button'); b.className = 'pw pw-' + k + (S.pick === k ? ' on' : '');
      b.textContent = ABIL[k].replace(/!+/, ''); b.disabled = !ok || !!S.pw.used[k];
      b.onclick = () => usePower(k); list.appendChild(b);
    });
    $('pwNote').hidden = !onlinePower();
    const rb = (P.d.rmWins || 0) >= 2 && S.mode === 'bot'; $('rbBox').hidden = !rb;
    if (rb) {
      $('rbBanish').disabled = !ok || !!S.pw.rb.banish; $('rbBanish').classList.toggle('on', S.pick === 'rule');
      $('rbSkip').disabled = !ok || !!S.pw.rb.skip;
      $('rbFinal').hidden = !vsRM(); $('rbFinal').disabled = !ok || !!S.pw.rb.final;
      $('ctrInfo').textContent = vsRM() ? (S.pw.counter ? t('counterUsed') : t('counterReady')) : '';
    }
    $('talkForm').hidden = !(rb && vsRM());
  }
  // talking back to the Rulemaker
  function rmReply(txt) {
    const s2 = txt.toLowerCase(), R = S.rm || {};
    const pairs = [[/sorry|promi|omlouv/, 'rpSorry'], [/cheat|podv|fake|unfair|nefér/, 'rpCheat'], [/rule|pravid/, 'rpRule'], [/lol|haha|xd|😂/, 'rpLaugh'], [/lose|prohr|bad|noob|trash|špatn/, 'rpInsult'], [/hi\b|hello|hey|ahoj|čau|cau/, 'rpHi'], [/power|black ?hole|síl|moc/, 'rpPower'], [/\?/, 'rpQuestion']];
    let key = 'rpDefault'; for (const [re, k] of pairs) if (re.test(s2)) { key = k; break; }
    if (R.angry && performance.now() < R.until) key = 'rmAngry';
    return pickLine(key);
  }
  async function botMove() {
    if (S.mode !== 'bot' || S.over || S.g.turn() === S.me) return;
    const bot = S.bot;
    if (S.pw && S.pw.extra) { S.pw.extra = false; if (passTurn(S.g.turn(), true)) return; }
    if (bot.rulemaker) {
      S.thinking = true; renderStatus(); const fen0 = S.g.fen();
      setTimeout(() => { if (S.mode !== 'bot' || S.g.fen() !== fen0 || S.over) return; S.thinking = false; rulemakerTurn(); }, 700 + Math.random() * 600);
      return;
    }
    if (bot.kay) {
      S.thinking = true; renderStatus(); const fen0 = S.g.fen();
      setTimeout(() => { if (S.mode !== 'bot' || S.g.fen() !== fen0 || S.over) return; S.thinking = false; kayMove(); }, 500 + Math.random() * 700);
      return;
    }
    if (bot.worst) {
      S.thinking = true; renderStatus(); const fen0 = S.g.fen();
      setTimeout(() => { if (S.mode !== 'bot' || S.g.fen() !== fen0 || S.over) return; const m = worstMove(new Chess(fen0)); S.thinking = false; if (m) playMove({ from: m.from, to: m.to, promotion: m.promotion || 'q' }, 'bot'); }, 400 + Math.random() * 700);
      return;
    } S.thinking = true; renderStatus();
    const fen = S.g.fen(), t0 = performance.now();
    let tm = bot.time;
    if (tm && S.clock) { const left = clockVal(S.g.turn()); tm = Math.max(150, Math.min(tm, left / 35 + S.clock.inc * .8)); }
    let res = await eng().run(fen, tm ? { skill: bot.skill, time: tm, hash: bot.hash, fallbackDepth: 3 } : { skill: bot.skill, depth: bot.depth, fallbackDepth: Math.min(3, bot.depth) });
    if (S.mode !== 'bot' || S.g.fen() !== fen || S.over) return;
    let uci = res && res.best;
    const legal = S.g.moves({ verbose: true });
    if (!uci || uci === '(none)' || Math.random() < bot.blunder) { const caps = legal.filter(m => m.captured); const pool = Math.random() < .5 && caps.length ? caps : legal; const m = pool[Math.floor(Math.random() * pool.length)]; uci = m.from + m.to + (m.promotion || ''); }
    // think a human-ish amount of time
    const used = performance.now() - t0, wait = Math.max(0, (bot.time ? 200 : S.clock ? Math.min(1800, 300 + Math.random() * 900) : 350 + Math.random() * 500) - used);
    setTimeout(() => {
      if (S.mode !== 'bot' || S.g.fen() !== fen || S.over) return;
      S.thinking = false; playMove({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }, 'bot');
    }, wait);
  }
  function undo() {
    if (S.mode !== 'bot' && S.mode !== 'local') return;
    if (S.over || S.thinking) return;
    const n = S.mode === 'bot' ? (S.g.turn() === S.me ? 2 : 1) : 1;
    for (let i = 0; i < n && S.hist.length; i++) { if (!S.illegal) S.g.undo(); S.hist.pop(); S.fens.pop(); }
    if (S.illegal) { S.g = new Chess(S.fens[S.fens.length - 1]); S.illegal = S.hist.some(m => m.illegal); }
    const lm = S.hist[S.hist.length - 1]; B.last = lm ? [lm.from, lm.to] : null;
    setPosition(S.g.fen(), null, false); renderGame(); updateEval();
  }
  async function hint() {
    if (S.over || S.mode === 'online') return;
    const fen = S.g.fen(); const r = await ana().run(fen, { time: 1200, skill: 20 });
    if (r && r.best && S.g.fen() === fen) { B.hint = [r.best.slice(0, 2), r.best.slice(2, 4)]; drawArrows(); toast(t('hintTxt')); }
  }

  // eval bar
  let evalSeq = 0;
  async function updateEval() {
    const on = P.d.s.evalBar && (S.mode === 'bot' || S.mode === 'local' || S.mode === 'review' || (S.mode === 'online' && S.over) || S.mode === 'spectate');
    $('evalBar').hidden = !on; $('boardCol').classList.toggle('noeval', !on); if (!on) return;
    const fen = curFen(), id = ++evalSeq;
    if (S.evalCache[fen]) return showEval(S.evalCache[fen]);
    if (document.hidden) return;
    ana().clear();
    if (S.mode === 'bot' && !S.over && S.view == null && S.g.turn() !== S.me) return; // let the bot think alone
    const r = await ana().run(fen, { time: 350, skill: 20, fallbackDepth: 2 });
    if (!r || id !== evalSeq) return;
    const g = new Chess(fen), sgn = g.turn() === 'w' ? 1 : -1;
    const e = g.in_checkmate() ? { mate: 0, w: g.turn() === 'w' ? -1 : 1 } : r.type === 'mate' ? { mate: r.val * sgn } : { cp: (r.val || 0) * sgn };
    S.evalCache[fen] = e; showEval(e);
  }
  function showEval(e) {
    let pct, txt;
    if (e.mate != null) { const s = e.mate === 0 ? e.w : Math.sign(e.mate); pct = s > 0 ? 100 : 0; txt = 'M' + Math.abs(e.mate || 0); }
    else { pct = 50 + 50 * (2 / (1 + Math.exp(-.004 * e.cp)) - 1); txt = (e.cp > 0 ? '+' : '') + (e.cp / 100).toFixed(1); }
    const flip = B.orient === 'b';
    $('evalFill').style.height = (flip ? 100 - pct : pct) + '%';
    $('evalBar').classList.toggle('flip', flip);
    $('evalTxt').textContent = txt; $('evalTxt').className = pct >= 50 ? 'w' : 'b';
  }

  // review
  async function runReview() {
    if (S.hist.length < 2) return;
    const fens = S.fens.slice(), n = fens.length;
    S.review = { busy: true, evals: [], done: 0 };
    showPanel('game'); renderGame();
    const evals = [];
    for (let i = 0; i < n; i++) {
      if (S.evalCache[fens[i]] && S.evalCache[fens[i]].best !== undefined) { evals.push(S.evalCache[fens[i]]); continue; }
      const g = new Chess(fens[i]);
      if (g.game_over()) { const e = g.in_checkmate() ? { mate: 0, w: g.turn() === 'w' ? -1 : 1, best: null } : { cp: 0, best: null }; evals.push(e); continue; }
      const r = await ana().run(fens[i], { time: 220, skill: 20, fallbackDepth: 2 });
      const sgn = g.turn() === 'w' ? 1 : -1;
      const e = r ? (r.type === 'mate' ? { mate: r.val * sgn, best: r.best } : { cp: (r.val || 0) * sgn, best: r.best }) : { cp: 0, best: null };
      S.evalCache[fens[i]] = e; evals.push(e);
      S.review.done = i + 1; renderReviewProgress(i + 1, n);
    }
    const wp = e => e.mate != null ? (e.mate === 0 ? (e.w > 0 ? 100 : 0) : e.mate > 0 ? 100 : 0) : 50 + 50 * (2 / (1 + Math.exp(-.00368208 * e.cp)) - 1);
    const cls = [], acc = { w: [], b: [] };
    for (let i = 0; i < S.hist.length; i++) {
      const mv = S.hist[i], side = mv.color, before = wp(evals[i]), after = wp(evals[i + 1]);
      const loss = side === 'w' ? before - after : after - before;
      const uci = mv.from + mv.to + (mv.promotion || '');
      const a = clamp(103.1668 * Math.exp(-.04354 * Math.max(0, loss)) - 3.1669, 0, 100); acc[side].push(a);
      let c = uci === evals[i].best ? 'best' : loss < 2 ? 'excellent' : loss < 5 ? 'good' : loss < 10 ? 'inaccuracy' : loss < 20 ? 'mistake' : 'blunder';
      cls.push({ c, best: evals[i].best });
    }
    const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
    S.review = { busy: false, evals, cls, acc: { w: avg(acc.w), b: avg(acc.b) }, wp: evals.map(wp) };
    if (S.mode !== 'review' && S.over) S.mode = S.mode; // keep mode
    renderGame(); updateEval();
  }
  function renderReviewProgress(i, n) { const el = $('revProg'); if (el) el.style.width = (i / n * 100) + '%'; }

  // ======================= puzzles =======================
  // puzzle bank: generated daily set + classics. Each has fen, n (mate in n) and line (uci, player and reply moves) or keys.
  const ALLPZ = (window.DAILY || []).concat(PUZZLES.map(p => Object.assign({ classic: true }, p)));
  ALLPZ.forEach((p, i) => { let h = 0; for (const ch of p.fen) h = (h * 31 + ch.charCodeAt(0)) >>> 0; p.id = i; p.r = p.r || Math.round((p.classic ? 450 : 700) + (p.n - 1) * 420 + (h % 300)); });
  const DAILY_LIST = ALLPZ.filter(p => !p.classic).length ? ALLPZ.filter(p => !p.classic) : ALLPZ;
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dayNum(ds) { const [y, m, d] = ds.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); }
  function dailyPuzzle(ds) { const n = DAILY_LIST.length, k = (dayNum(ds) * 7919) % n; return DAILY_LIST[(k + n) % n]; }
  function startPuzzle(pz, kind) {
    if (typeof pz === 'number') pz = ALLPZ[((pz % ALLPZ.length) + ALLPZ.length) % ALLPZ.length];
    const side = pz.fen.split(' ')[1];
    newGame({ mode: 'puzzle', fen: pz.fen, players: { w: { name: t('white') }, b: { name: t('black') } }, me: side, orient: side });
    S.puzzle = { pz, side, step: 0, done: false, failed: false, kind: kind || 'practice', date: kind === 'daily' ? today() : null };
    showPanel('puzzles'); renderPuzzle();
  }
  function startDaily() { startPuzzle(dailyPuzzle(today()), 'daily'); }
  function startPractice() {
    // pick an unsolved puzzle near my puzzle rating
    const pool = ALLPZ.filter(p => !P.d.solved.includes(p.id) && p !== (S.puzzle && S.puzzle.pz));
    const list = pool.length ? pool : ALLPZ;
    list.sort((a, b) => Math.abs(a.r - P.d.prating) - Math.abs(b.r - P.d.prating));
    startPuzzle(list[Math.floor(Math.random() * Math.min(8, list.length))], 'practice');
  }
  function puzzleFail() {
    const pz = S.puzzle; if (pz.penal) return; pz.penal = true; pz.failed = true;
    const d = elo(P.d.prating, pz.pz.r, 0, P.d.pgames); P.d.prating = Math.max(100, P.d.prating + d); P.d.pgames++; P.d.streak = 0; pz.delta = d;
    if (pz.kind === 'daily') P.d.daily[pz.date] = 'failed';
    P.save();
  }
  function puzzleMove(from, to, promo) {
    const pz = S.puzzle, uci = from + to + (promo || '');
    const g = new Chess(S.g.fen()); const test = g.move({ from, to, promotion: promo || 'q' });
    if (!test) return;
    const want = pz.pz.line ? pz.pz.line[pz.step * 2] : null;
    const ok = g.in_checkmate() || (want && want.slice(0, 4) === uci.slice(0, 4)) || (!want && pz.step === 0 && (pz.pz.keys || []).some(k => k.slice(0, 4) === uci.slice(0, 4)));
    if (!ok) {
      setPosition(S.g.fen(), null, false);
      SND.play('bad'); $('pzMsg').textContent = t('wrong'); $('pzMsg').className = 'bad';
      puzzleFail(); renderPuzzle(); return;
    }
    playMove({ from, to, promotion: promo || (want && want[4]) || 'q' }, 'me');
    pz.step++;
    if (S.g.in_checkmate()) {
      pz.done = true; SND.play('good');
      if (!pz.failed) { const d = elo(P.d.prating, pz.pz.r, 1, P.d.pgames); P.d.prating += d; P.d.pgames++; pz.delta = d; P.d.streak++; P.d.best = Math.max(P.d.best, P.d.streak); }
      if (!P.d.solved.includes(pz.pz.id)) P.d.solved.push(pz.pz.id);
      if (pz.kind === 'daily' && P.d.daily[pz.date] !== 'failed') {
        if (!P.d.daily[pz.date]) { const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0'); P.d.dstreak = P.d.dlast === yd ? P.d.dstreak + 1 : 1; P.d.dlast = pz.date; }
        P.d.daily[pz.date] = 'solved';
      }
      P.save(); renderPuzzle(); $('pzMsg').textContent = t('solved') + (pz.delta != null ? ` ${pz.delta >= 0 ? '+' : ''}${pz.delta}` : ''); $('pzMsg').className = 'good';
      return;
    }
    // opponent reply: the solution line's reply, or a random defence
    S.thinking = true;
    setTimeout(() => {
      S.thinking = false;
      const rep = pz.pz.line && pz.step * 2 - 1 < pz.pz.line.length ? pz.pz.line[pz.step * 2 - 1] : null;
      let m = rep ? { from: rep.slice(0, 2), to: rep.slice(2, 4), promotion: rep[4] || 'q' } : null;
      if (!m || !new Chess(S.g.fen()).move(m)) { const ms = S.g.moves({ verbose: true }); m = ms[Math.floor(Math.random() * ms.length)]; pz.pz = Object.assign({}, pz.pz, { line: null }); }
      if (m) playMove(m, 'bot'); renderPuzzle();
    }, 450);
  }
  function showSolution() {
    const pz = S.puzzle; if (!pz || pz.done) return;
    puzzleFail();
    const want = pz.pz.line ? pz.pz.line[pz.step * 2] : (pz.step === 0 && pz.pz.keys ? pz.pz.keys[0] : null);
    let mv = want;
    if (!mv) { const g = new Chess(S.g.fen()); const m = g.moves({ verbose: true }).find(x => { g.move(x); const ok = g.in_checkmate(); g.undo(); return ok; }); if (m) mv = m.from + m.to; }
    if (mv) { B.hint = [mv.slice(0, 2), mv.slice(2, 4)]; drawArrows(); }
    renderPuzzle();
  }

  // ======================= UI rendering =======================
  let panel = 'play';
  function showPanel(p) {
    panel = p; $('panel').scrollLeft = 0;
    document.querySelectorAll('.pane').forEach(e => e.hidden = e.dataset.pane !== p);
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.nav === p || (p === 'game' && b.dataset.nav === (S.mode === 'online' || S.mode === 'spectate' ? 'online' : S.mode === 'puzzle' ? 'puzzles' : 'play'))));
    if (p === 'play') renderPlay();
    if (p === 'online') NET.render();
    if (p === 'puzzles') renderPuzzle();
    if (p === 'history') renderHistory();
    if (p === 'settings') renderSettings();
  }
  function renderSide() {
    $('meName').textContent = P.d.name; $('meRating').textContent = P.d.rating; $('meBot').textContent = P.d.brating; $('mePz').textContent = P.d.prating;
    $('setName').value = P.d.name;
  }
  // player bars
  function material(fen) {
    const g = new Chess(fen), cnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    g.board().flat().forEach(p => { if (p && p.type !== 'k') cnt[p.color][p.type]++; });
    const s0 = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }; new Chess(S.fens[0] || undefined).board().flat().forEach(p => { if (p && p.type !== 'k') s0[p.color][p.type]++; });
    const cap = { w: [], b: [] };
    for (const side of ['w', 'b']) { const opp = side === 'w' ? 'b' : 'w'; for (const k of ['q', 'r', 'b', 'n', 'p']) for (let i = cnt[opp][k]; i < s0[opp][k]; i++) cap[side].push(opp + k); }
    const sc = s => Object.entries(cnt[s]).reduce((a, [k, v]) => a + v * { p: 1, n: 3, b: 3, r: 5, q: 9 }[k], 0);
    return { cap, diff: sc('w') - sc('b') };
  }
  function renderBars() {
    const fen = curFen(), mat = material(fen);
    for (const side of ['w', 'b']) {
      const pos = barOf(side), p = S.players[side] || {};
      $(pos + 'Name').textContent = p.name || (side === 'w' ? t('white') : t('black'));
      $(pos + 'Rate').textContent = p.rating ? '(' + p.rating + ')' : '';
      $(pos + 'Ava').style.background = p.col || (side === 'w' ? '#e9e4d8' : '#2b2b2b');
      $(pos + 'Ava').textContent = (p.name || '?').slice(0, 1).toUpperCase(); $(pos + 'Ava').style.color = side === 'w' && !p.col ? '#222' : '#111';
      const cap = $(pos + 'Cap'); cap.innerHTML = '';
      mat.cap[side].forEach(c => { const i = document.createElement('i'); i.style.backgroundImage = `url("${PIECES[c]}")`; cap.appendChild(i); });
      const d = side === 'w' ? mat.diff : -mat.diff; if (d > 0) { const s = document.createElement('span'); s.textContent = '+' + d; cap.appendChild(s); }
      const clk = $(pos + 'Clock'); clk.hidden = !S.clock; if (S.clock) clk.textContent = fmtClock(clockVal(side));
      $(pos + 'Bar').classList.toggle('turn', !S.over && S.g.turn() === side && !!S.mode);
    }
  }
  function renderStatus() {
    const el = $('status'); if (!el) return;
    let s = '';
    if (S.over) s = resultText(S.over);
    else if (S.mode === 'bot') s = S.thinking ? (S.bot.n + ': ' + t('thinking')) : S.g.turn() === S.me ? t('yourMove') : '';
    else if (S.mode === 'online') s = S.g.turn() === S.me ? t('yourMove') : t('theirMove');
    else if (S.mode) s = (S.g.turn() === 'w' ? t('white') : t('black')) + ' ' + t('toMove');
    if (!S.over && S.g.in_check()) s += ' · ' + t('check');
    el.textContent = s;
  }
  function renderGame() {
    renderBars(); renderStatus(); $('panel').scrollLeft = 0;
    // moves
    const ml = $('moveList'); ml.innerHTML = '';
    const rv = S.review && !S.review.busy ? S.review : null;
    for (let i = 0; i < S.hist.length; i += 2) {
      const row = document.createElement('div'); row.className = 'mrow';
      const n = document.createElement('span'); n.className = 'mn'; n.textContent = (i / 2 + 1) + '.'; row.appendChild(n);
      for (let j = i; j < i + 2 && j < S.hist.length; j++) {
        const b = document.createElement('button'); b.className = 'mv'; b.textContent = S.hist[j].san;
        if ((S.view == null && j === S.hist.length - 1) || S.view === j + 1) b.classList.add('cur');
        if (rv) { const c = rv.cls[j].c; b.dataset.c = c; b.title = t(c); }
        b.onclick = () => goView(j + 1);
        row.appendChild(b);
      }
      ml.appendChild(row);
    }
    if (S.view == null) ml.scrollTop = ml.scrollHeight;
    // controls
    const live = S.mode && !S.over;
    $('bUndo').hidden = !(live && (S.mode === 'bot' || S.mode === 'local'));
    $('bHint').hidden = !(live && (S.mode === 'bot' || S.mode === 'local'));
    $('bResign').hidden = !(live && (S.mode === 'bot' || S.mode === 'online'));
    $('bDraw').hidden = !(live && S.mode === 'online');
    $('bReview').hidden = !(S.over && S.hist.length > 1 && !S.review && !S.illegal);
    $('bNew').hidden = !S.over && S.mode !== 'review';
    $('bRematch').hidden = !(S.over && (S.mode === 'bot' || S.mode === 'online' || S.mode === 'local'));
    renderPowers();
    // review summary
    const rs = $('revBox');
    if (S.review) {
      rs.hidden = false;
      if (S.review.busy) { rs.innerHTML = `<div>${esc(t('reviewing'))}</div><div class="pbar2"><i id="revProg" style="width:${S.review.done / S.fens.length * 100}%"></i></div>`; }
      else {
        const r = S.review, cnt = s => { const o = {}; r.cls.forEach((c, i) => { if (S.hist[i].color === s) o[c.c] = (o[c.c] || 0) + 1; }); return o; };
        const cw = cnt('w'), cb = cnt('b');
        let h = `<div class="acc"><div><b>${r.acc.w.toFixed(1)}</b><small>${esc(S.players.w.name)}</small></div><span>${esc(t('accuracy'))}</span><div><b>${r.acc.b.toFixed(1)}</b><small>${esc(S.players.b.name)}</small></div></div>`;
        h += '<svg class="graph" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M0,30 ' + r.wp.map((v, i) => `L${(i / Math.max(1, r.wp.length - 1) * 100).toFixed(2)},${(30 - v * .3).toFixed(2)}`).join(' ') + ' L100,30 Z" fill="#f2efe6"/><line x1="0" y1="15" x2="100" y2="15" stroke="#888" stroke-width=".3"/></svg>';
        h += '<table class="ctab">' + ['best', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder'].map(c => `<tr data-c="${c}"><td>${cw[c] || 0}</td><th>${esc(t(c))}</th><td>${cb[c] || 0}</td></tr>`).join('') + '</table>';
        const v = S.view != null ? S.view : S.hist.length; if (v > 0) { const c = r.cls[v - 1]; const mv = S.hist[v - 1]; h += `<p class="mvnote" data-c="${c.c}"><b>${esc(mv.san)}</b> — ${esc(t(c.c))}${c.c !== 'best' && c.best ? ' · ' + esc(t('bestWas')) + ' ' + esc(uciToSan(S.fens[v - 1], c.best)) : ''}</p>`; }
        rs.innerHTML = h;
      }
    } else rs.hidden = true;
    $('reviewHint').hidden = !(S.review && !S.review.busy);
  }
  function uciToSan(fen, uci) { const g = new Chess(fen); const m = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); return m ? m.san : uci; }
  function goView(i) {
    if (i < 0) i = 0; if (i >= S.fens.length - 1) i = null;
    S.view = i;
    const fen = curFen(), idx = i == null ? S.hist.length : i, mv = S.hist[idx - 1];
    B.last = mv ? [mv.from, mv.to] : null;
    setPosition(fen, null, false);
    if (S.review && !S.review.busy && mv) { const c = S.review.cls[idx - 1]; B.hint = c.c !== 'best' && c.best ? [c.best.slice(0, 2), c.best.slice(2, 4)] : null; drawArrows(); }
    renderGame(); updateEval();
  }

  // ---------- play panel ----------
  function renderPlay() {
    const s = P.d.s;
    const bl = $('botList'); bl.innerHTML = '';
    BOTS.forEach((b, i) => {
      const locked = b.secret && !P.d.unlock;
      const el = document.createElement('button'); el.className = 'bot' + (s.bot === i ? ' on' : '') + (b.boss ? ' boss' : '') + (b.secret ? ' secret' : '') + (locked ? ' locked' : '');
      if (locked) { el.innerHTML = `<span class="ava">?</span><b>???</b><small>${esc(t('lockedTxt'))}</small>`; el.onclick = () => toast(t('lockedTxt')); bl.appendChild(el); return; }
      el.innerHTML = `<span class="ava" style="background:${b.col}">${esc(b.n[0])}</span><b>${esc(b.n)}</b><small>${b.r}</small>`;
      el.onclick = () => { s.bot = i; P.save(); renderPlay(); };
      bl.appendChild(el);
    });
    if (!BOTS[s.bot] || (BOTS[s.bot].secret && !P.d.unlock)) s.bot = 3; const b = BOTS[s.bot]; $('botPick').textContent = b.n + ' · ' + b.r + ' · ' + t('botRating') + ': ' + P.d.brating;
    seg($('colSeg'), [['w', t('white')], ['r', t('random')], ['b', t('black')]], s.color, v => { s.color = v; P.save(); });
    sel($('tcSel'), TCS.map(x => [x[0], x[0] === 'none' ? t('none') : x[0]]), s.tc, v => { s.tc = v; P.save(); });
  }
  function seg(el, opts, val, cb) { el.innerHTML = ''; opts.forEach(([v, l]) => { const b = document.createElement('button'); b.textContent = l; b.className = v === val ? 'on' : ''; b.onclick = () => { cb(v); [...el.children].forEach(x => x.className = x === b ? 'on' : ''); }; el.appendChild(b); }); }
  function sel(el, opts, val, cb) { el.innerHTML = ''; opts.forEach(([v, l]) => { const o = new Option(l, v); o.selected = v === val; el.add(o); }); el.onchange = () => cb(el.value); }
  function startBot() {
    const s = P.d.s, bot = BOTS[s.bot], me = bot.white ? 'w' : s.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : s.color;
    const pl = { w: {}, b: {} }; pl[me] = { name: P.d.name, rating: P.d.rating }; pl[me === 'w' ? 'b' : 'w'] = { name: bot.n, rating: bot.r, col: bot.col };
    newGame({ mode: 'bot', me, players: pl, bot, tc: s.tc });
  }
  function startLocal() { newGame({ mode: 'local', me: 'w', players: { w: { name: t('white') }, b: { name: t('black') } }, tc: P.d.s.tc }); }

  // ---------- puzzles panel ----------
  function renderPuzzle() {
    renderSide(); $('pzRating').textContent = P.d.prating; $('pzStreak').textContent = P.d.streak; $('pzDStreak').textContent = P.d.dstreak;
    const ds = today(), st = P.d.daily[ds];
    $('dailyDate').textContent = new Date().toLocaleDateString(lang === 'cs' ? 'cs-CZ' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('dailyState').textContent = st === 'solved' ? '✓ ' + t('solved') : st === 'failed' ? t('dailyFailed') : t('mateIn') + ' ' + dailyPuzzle(ds).n;
    $('dailyCard').dataset.st = st || '';
    const pz = S.puzzle, on = pz && S.mode === 'puzzle';
    $('pzBox').hidden = !on;
    if (on) {
      $('pzTitle').textContent = (pz.kind === 'daily' ? t('daily') : t('practice')) + (pz.pz.name ? ' · ' + pz.pz.name : '') + ' · ' + pz.pz.r;
      $('pzSub').textContent = (pz.side === 'w' ? t('whiteToMove') : t('blackToMove')) + ' · ' + t('mateIn') + ' ' + pz.pz.n;
      if (!pz.done && !pz.failed) { $('pzMsg').textContent = t('puzzleTitle'); $('pzMsg').className = ''; }
      $('pzSol').hidden = pz.done;
    }
    $('pzCount').textContent = P.d.solved.length + ' / ' + ALLPZ.length;
  }

  // ---------- history ----------
  function renderHistory() {
    const el = $('histList'); el.innerHTML = '';
    $('hStats').textContent = `${t('played')}: ${P.d.w + P.d.l + P.d.dr} · ${t('won')}: ${P.d.w} · ${t('lost')}: ${P.d.l} · ${t('drew')}: ${P.d.dr} · ${t('rating')}: ${P.d.rating} · ${t('botRating')}: ${P.d.brating} · ${t('puzzleRating')}: ${P.d.prating}`;
    if (!P.d.games.length) { el.innerHTML = `<p class="note">${esc(t('noGames'))}</p>`; return; }
    P.d.games.forEach((gm, i) => {
      const b = document.createElement('button'); b.className = 'hrow';
      const meWon = gm.res === '½-½' ? 'd' : (gm.res === '1-0') === (gm.me === 'w') ? 'w' : 'l';
      b.dataset.r = gm.m === 'local' ? 'd' : meWon;
      b.innerHTML = `<b>${esc(gm.w)} ${esc(t('vs'))} ${esc(gm.b)}</b><span>${esc(gm.res)} · ${esc(t(gm.why) || gm.why)} · ${Math.ceil(gm.mv.length / 2)} ${esc(t('moves').toLowerCase())} · ${new Date(gm.d).toLocaleDateString()}</span>`;
      b.onclick = () => openSaved(gm);
      el.appendChild(b);
    });
  }
  function openSaved(gm) {
    stopClock(); eng().clear();
    S.mode = 'review'; S.g = new Chess(gm.start || undefined); S.hist = []; S.fens = [S.g.fen()]; S.over = { w: gm.res === '1-0' ? 'w' : gm.res === '0-1' ? 'b' : 'd', why: gm.why }; S.review = null; S.clock = null; S.me = gm.me;
    for (const u of gm.mv) { const m = S.g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); if (!m) break; S.hist.push(m); S.fens.push(S.g.fen()); }
    S.players = { w: { name: gm.w }, b: { name: gm.b } }; B.orient = gm.me || 'w'; S.view = null;
    const lm = S.hist[S.hist.length - 1]; B.last = lm ? [lm.from, lm.to] : null;
    buildBoard(); setPosition(S.g.fen(), null, false); $('gameOver').hidden = true;
    showPanel('game'); renderGame(); updateEval();
  }
  function pgn() {
    if (S.illegal) return S.hist.map((m, i) => (i % 2 ? '' : (i / 2 + 1) + '. ') + m.san).join(' ');
    const g = new Chess(S.fens[0]); S.hist.forEach(m => g.move(m.san));
    g.header('Event', 'Knightfall ' + (S.mode || ''), 'Site', 'Knightfall', 'Date', new Date().toISOString().slice(0, 10).replace(/-/g, '.'), 'White', S.players.w.name || 'White', 'Black', S.players.b.name || 'Black', 'Result', S.over ? (S.over.w === 'd' ? '1/2-1/2' : S.over.w === 'w' ? '1-0' : '0-1') : '*');
    return g.pgn();
  }

  // ---------- settings ----------
  const THEMES = { walnut: ['#f0d9b5', '#b58863'], green: ['#ebecd0', '#739552'], ocean: ['#dee3e6', '#8ca2ad'], coral: ['#f4e1cf', '#d17a5c'], slate: ['#c9cfd6', '#5d6d7e'], purple: ['#e8e2f2', '#8877b7'] };
  function applySettings() {
    const s = P.d.s, th = THEMES[s.theme] || THEMES.walnut;
    document.documentElement.style.setProperty('--lt', th[0]); document.documentElement.style.setProperty('--dk', th[1]);
    $('board').classList.toggle('nocoords', !s.coords);
    if (B.fen) paintSquares();
  }
  function renderSettings() {
    const s = P.d.s;
    const th = $('themeList'); th.innerHTML = '';
    for (const k in THEMES) { const b = document.createElement('button'); b.className = 'theme' + (s.theme === k ? ' on' : ''); b.style.background = `conic-gradient(${THEMES[k][1]} 0 25%, ${THEMES[k][0]} 0 50%, ${THEMES[k][1]} 0 75%, ${THEMES[k][0]} 0)`; b.title = k; b.setAttribute('aria-label', k); b.onclick = () => { s.theme = k; P.save(); applySettings(); renderSettings(); }; th.appendChild(b); }
    sel($('langSel'), [['en', 'English'], ['cs', 'Čeština']], s.lang, v => { s.lang = v; lang = v; P.save(); applyLang(); showPanel('settings'); renderGame(); });
    sel($('animSel'), [['fast', t('fast')], ['normal', t('normal')], ['off', t('off')]], s.anim, v => { s.anim = v; P.save(); });
    const chk = (id, k) => { $(id).checked = !!s[k]; $(id).onchange = e => { s[k] = e.target.checked; P.save(); applySettings(); if (k === 'evalBar') updateEval(); }; };
    chk('stSound', 'sound'); chk('stCoords', 'coords'); chk('stDots', 'dots'); chk('stAutoQ', 'autoQ'); chk('stFlip', 'autoFlip'); chk('stEval', 'evalBar');
  }

  let toastT;
  function toast(m) { const el = $('toast'); el.textContent = m; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200); }

  // ======================= online =======================
  const ROOMNET = {
    room: null, myId: null, status: 'connecting', seek: null, g: null, gid: null, role: null, peers: [], seen: {}, gn: 0,
    async init() {
      try {
        const c = window.claude; if (!c || !c.use) { this.status = 'off'; return this.render(); }
        const to = setTimeout(() => { if (!this.room) { this.status = 'off'; this.render(); } }, 15000);
        const room = await c.use('room'); clearTimeout(to);
        if (!room) { this.status = 'off'; return this.render(); }
        this.room = room; this.status = 'on';
        room.onPeers(ch => { for (const p of ch.peers) if (p.sameTab) this.myId = p.peer; if (panel === 'online') this.render(); $('onlineCount').textContent = ch.peers.length > 1 ? ch.peers.length + ' ' + t('onlineNow') : ''; }, () => { this.status = 'off'; this.render(); });
        this.pres();
      } catch (e) { this.status = 'off'; this.render(); }
    },
    pres() { if (this.room) this.room.presence({ nm: clean(P.d.name, 18), rt: P.d.rating, seek: this.seek, gm: this.gid && this.role !== 'spec' ? { id: this.gid, w: S.players.w.name, b: S.players.b.name } : null }).catch(() => {}); },
    seeks() { return this.room ? this.room.peers().filter(p => p.presence && p.presence.seek && p.presence.seek.id).map(p => ({ peer: p.peer, mine: p.sameTab, nm: clean(p.presence.nm, 18), rt: +p.presence.rt || 1200, ...p.presence.seek })) : []; },
    games() { return this.room ? this.room.peers().filter(p => p.presence && p.presence.gm && p.presence.gm.id && !p.sameTab).map(p => ({ id: String(p.presence.gm.id).replace(/[^a-z0-9]/g, ''), w: clean(p.presence.gm.w, 18), b: clean(p.presence.gm.b, 18) })) : []; },
    async createSeek() {
      const id = Math.random().toString(36).slice(2, 8).replace(/[^a-z0-9]/g, 'x');
      this.seek = { id, tc: P.d.s.otc, col: P.d.s.ocol }; this.pres();
      await this.enter(id, 'host'); this.render();
    },
    async cancelSeek() { this.seek = null; await this.leave(); this.render(); },
    async enter(id, role) {
      try {
        if (this.g) await this.leave(true);
        const g = await this.room.join('g-' + id); this.g = g; this.gid = id; this.role = role; this.seen = {}; this.gn = 0; this.myMoves = []; this.res = null; this.dr = null; this.rm = 0;
        g.onPeers(ch => this.onGame(ch), () => this.leave());
        this.gpres();
      } catch (e) { toast(t('onlineOff')); }
    },
    async leave(silent) { const g = this.g; this.g = null; this.gid = null; this.role = null; this.seek = null; if (g) { try { await g.leave(); } catch (e) {} } this.pres(); if (!silent) this.render(); },
    gpres(extra) {
      if (!this.g) return;
      const p = { nm: clean(P.d.name, 18), rt: P.d.rating, role: this.role, mv: this.myMoves || [], gn: this.gn, res: this.res, dr: this.dr, rm: this.rm };
      if (this.role === 'host') p.cfg = this.cfg || null;
      if (this.clk) p.clk = this.clk;
      Object.assign(p, extra || {});
      this.g.presence(p).catch(() => {});
    },
    host() { return this.peers.find(p => p.presence && p.presence.role === 'host'); },
    opp() { return this.peers.find(p => !p.sameTab && p.presence && (p.presence.role === 'host' || p.presence.role === 'guest') && p.presence.role !== this.role); },
    onGame(ch) {
      this.peers = ch.peers.slice();
      for (const p of ch.peers) if (p.sameTab) this.myId = p.peer;
      const host = this.host(), opp = this.opp();
      // host: start when a guest arrives
      if (this.role === 'host' && !this.cfg && opp) {
        const sk = this.seek || { tc: '5+0', col: 'r' };
        const hostCol = sk.col === 'r' ? (Math.random() < .5 ? 'w' : 'b') : sk.col;
        this.cfg = { w: hostCol === 'w' ? this.myId : opp.peer, b: hostCol === 'b' ? this.myId : opp.peer, tc: sk.tc, gn: 1 };
        this.seek = null; this.pres(); this.gpres();
      }
      if (this.role === 'host' && this.cfg && opp && !this.cfg[this.cfg.w === this.myId ? 'b' : 'w']) {}
      const cfg = this.role === 'host' ? this.cfg : host && host.presence.cfg;
      if (cfg && cfg.gn !== this.gn && (this.role !== 'guest' || (cfg.w === this.myId || cfg.b === this.myId)) && (this.role !== 'spec' || true)) this.startGame(cfg);
      if (S.mode === 'online' || S.mode === 'spectate') this.sync();
      if (panel === 'online' || panel === 'game') { if (S.mode !== 'online' && S.mode !== 'spectate') this.render(); }
      // opponent left
      if (S.mode === 'online' && !S.over && !opp) { if (!this.leftAt) { this.leftAt = Date.now(); toast(t('opponentLeft')); renderNetBox(); } } else this.leftAt = null;
      renderNetBox();
    },
    startGame(cfg) {
      this.gn = cfg.gn; this.myMoves = []; this.res = null; this.dr = null; this.clk = null; this.cfgNow = cfg;
      const me = cfg.w === this.myId ? 'w' : cfg.b === this.myId ? 'b' : null;
      const nameOf = id => { const p = this.peers.find(x => x.peer === id); return p ? { name: clean(p.presence.nm, 18) || t('guest'), rating: +p.presence.rt || 1200 } : { name: '…' }; };
      newGame({ mode: me ? 'online' : 'spectate', me: me || 'w', players: { w: nameOf(cfg.w), b: nameOf(cfg.b) }, tc: TCS.some(x => x[0] === cfg.tc) ? cfg.tc : '5+0' });
      if (me) this.role = this.role === 'spec' ? 'guest' : this.role;
      this.pres(); this.gpres();
    },
    // pull the longest consistent move list from players
    sync() {
      const cfg = this.cfgNow; if (!cfg) return;
      for (const p of this.peers) {
        if (p.sameTab || !p.presence || (p.presence.role !== 'host' && p.presence.role !== 'guest') || p.presence.gn !== this.gn) continue;
        const mv = Array.isArray(p.presence.mv) ? p.presence.mv.slice(0, 600).map(x => String(x).slice(0, 5)) : [];
        const have = S.hist.length;
        if (mv.length > have) {
          let ok = true; for (let i = 0; i < have; i++) { const h = S.hist[i]; if (mv[i] !== h.from + h.to + (h.promotion || '')) { ok = false; break; } }
          if (ok) for (let i = have; i < mv.length; i++) {
            const u = mv[i]; const clk = p.presence.clk;
            S.netClk = Array.isArray(clk) && i === mv.length - 1 ? [+clk[0] || 0, +clk[1] || 0] : null;
            if (!playMove({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }, 'net')) break;
            this.myMoves = S.hist.map(h => h.from + h.to + (h.promotion || ''));
          }
        }
        // results
        const r = p.presence.res;
        if (r && !S.over && ['w', 'b', 'd'].includes(r.w) && ['resignation', 'timeout', 'agreed', 'abandon', 'checkmate', 'stalemate', 'repetition', 'material', 'fifty'].includes(r.why)) { endGame({ w: r.w, why: r.why }); this.res = r; }
        // draw offers
        if (S.mode === 'online' && !S.over && p.presence.dr != null && p.presence.dr === S.hist.length && this.dr !== S.hist.length) S.drawOffer = true; else if (p.presence.dr == null) S.drawOffer = false;
        if (S.mode === 'online' && S.over && p.presence.rm === this.gn) { S.rmAsk = true; if (this.rm === this.gn && this.role === 'host') this.rematchNow(); }
      }
      renderNetBox();
    },
    sendMoves() {
      this.myMoves = S.hist.map(h => h.from + h.to + (h.promotion || ''));
      this.clk = S.clock ? [Math.round(S.clock.w), Math.round(S.clock.b)] : null;
      this.dr = null;
      if (S.over) this.res = { w: S.over.w, why: S.over.why };
      this.gpres();
    },
    flag(side) { if (S.over) return; const other = side === 'w' ? 'b' : 'w'; const g = new Chess(S.g.fen()); const onlyKing = g.board().flat().filter(p => p && p.color === other).length === 1; this.res = { w: onlyKing ? 'd' : other, why: onlyKing ? 'material' : 'timeout' }; endGame(this.res); this.gpres(); },
    resign() { if (S.over) return; this.res = { w: S.me === 'w' ? 'b' : 'w', why: 'resignation' }; endGame(this.res); this.gpres(); },
    offerDraw() { this.dr = S.hist.length; this.gpres(); toast('½'); },
    acceptDraw() { this.res = { w: 'd', why: 'agreed' }; endGame(this.res); S.drawOffer = false; this.gpres(); },
    claimWin() { this.res = { w: S.me, why: 'abandon' }; endGame(this.res); this.gpres(); },
    rematch() { this.rm = this.gn; this.gpres(); if (this.role === 'host' && S.rmAsk) this.rematchNow(); renderNetBox(); },
    rematchNow() { const c = this.cfg; this.cfg = { w: c.b, b: c.w, tc: c.tc, gn: c.gn + 1 }; S.rmAsk = false; this.rm = 0; this.gpres(); this.startGame(this.cfg); },
    render() {
      const el = $('netBody'); if (!el) return;
      el.innerHTML = '';
      const nm = document.createElement('div'); nm.className = 'note';
      if (this.status === 'off') { nm.textContent = t('onlineOff'); el.appendChild(nm); return; }
      if (!this.room) { nm.textContent = t('connecting'); el.appendChild(nm); return; }
      // create
      const box = document.createElement('div'); box.className = 'card2';
      box.innerHTML = `<h3>${esc(t('createSeek'))}</h3><label>${esc(t('time'))}<select id="oTc"></select></label><div class="seg" id="oCol"></div>`;
      el.appendChild(box);
      sel($('oTc'), TCS.filter(x => x[0] !== 'none').map(x => [x[0], x[0]]), P.d.s.otc, v => { P.d.s.otc = v; P.save(); });
      seg($('oCol'), [['w', t('white')], ['r', t('random')], ['b', t('black')]], P.d.s.ocol, v => { P.d.s.ocol = v; P.save(); });
      const go = document.createElement('button'); go.className = 'primary';
      if (this.seek) { go.textContent = t('cancel'); go.className = ''; go.onclick = () => this.cancelSeek(); const w = document.createElement('p'); w.className = 'wait'; w.textContent = t('waiting'); box.appendChild(w); }
      else { go.textContent = t('createSeek'); go.onclick = () => this.createSeek(); go.disabled = !!(this.g && S.mode === 'online' && !S.over); }
      box.appendChild(go);
      // list
      const ls = document.createElement('div'); ls.className = 'card2';
      ls.innerHTML = `<h3>${esc(t('openSeeks'))}</h3>`;
      const seeks = this.seeks().filter(s => !s.mine);
      if (!seeks.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = t('noSeeks'); ls.appendChild(p); }
      seeks.forEach(s => {
        const r = document.createElement('div'); r.className = 'srow';
        const a = document.createElement('div'); const b = document.createElement('b'); b.textContent = s.nm + ' (' + s.rt + ')'; const sm = document.createElement('small'); sm.textContent = (TCS.some(x => x[0] === s.tc) ? s.tc : '?') + ' · ' + (s.col === 'w' ? t('white') : s.col === 'b' ? t('black') : t('random'));
        a.append(b, sm);
        const btn = document.createElement('button'); btn.className = 'primary'; btn.textContent = t('accept'); btn.onclick = () => this.enter(String(s.id).replace(/[^a-z0-9]/g, '').slice(0, 12), 'guest');
        r.append(a, btn); ls.appendChild(r);
      });
      const games = this.games();
      if (games.length) { const h = document.createElement('h3'); h.textContent = t('inGame'); ls.appendChild(h); const seen = new Set(); games.forEach(gm => { if (seen.has(gm.id)) return; seen.add(gm.id); const r = document.createElement('div'); r.className = 'srow'; const b = document.createElement('b'); b.textContent = gm.w + ' – ' + gm.b; const btn = document.createElement('button'); btn.textContent = t('spectate'); btn.onclick = () => this.enter(gm.id, 'spec'); r.append(b, btn); ls.appendChild(r); }); }
      el.appendChild(ls);
    }
  };
  let NET = ROOMNET;
  // ---------- dedicated game server (for your own website) ----------
  const SNET = {
    srv: true, ws: null, status: 'connecting', me: null, lobby: { seeks: [], games: [], online: 0 }, board: [], gid: null, leftAt: null, tries: 0,
    url() { const v = String(window.KF_SERVER || ''); return v === 'auto' ? (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws' : v; },
    init() { this.connect(); },
    connect() {
      try { this.ws = new WebSocket(this.url()); } catch (e) { this.status = 'off'; this.render(); return this.retry(); }
      this.ws.onopen = () => { this.status = 'on'; this.tries = 0; this.send({ t: 'hello', token: P.d.token, name: P.d.name }); this.render(); };
      this.ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } try { this.on(m); } catch (x) { console.error(x); } };
      this.ws.onclose = () => { this.status = 'off'; this.render(); this.retry(); };
    },
    retry() { clearTimeout(this.rt); this.rt = setTimeout(() => this.connect(), Math.min(10000, 1000 * (++this.tries))); },
    send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); },
    pres() { this.send({ t: 'name', name: P.d.name }); },
    on(m) {
      switch (m.t) {
        case 'welcome': this.me = m.me; P.d.rating = m.me.rating; P.save(); renderSide(); this.board = m.leaderboard || []; this.render(); break;
        case 'me': this.me = m.me; break;
        case 'lobby': this.lobby = m; $('onlineCount').textContent = m.online > 1 ? m.online + ' ' + t('onlineNow') : ''; if (panel === 'online') this.render(); break;
        case 'leaderboard': this.board = m.list || []; if (panel === 'online') this.render(); break;
        case 'start': this.startFrom(m); break;
        case 'move': if (m.gid === this.gid) this.onMove(m); break;
        case 'end': if (m.gid !== this.gid) return; this.syncClock(m.clock); endGame({ w: m.result.w, why: m.result.why, ratings: m.result.ratings }); this.send({ t: 'leaderboard' }); break;
        case 'drawOffer': if (m.gid === this.gid && S.mode === 'online' && m.by !== S.me) { S.drawOffer = true; renderNetBox(); } break;
        case 'drawDeclined': S.drawOffer = false; renderNetBox(); break;
        case 'rematchOffer': if (m.gid === this.gid && m.by !== S.me) { S.rmAsk = true; renderNetBox(); } break;
        case 'fx': if (m.gid === this.gid) { S.pw.used[m.by === S.me ? 'freeze' : 'oppFreeze'] = true; playFx('freeze', [], () => { if (m.by === S.me) toast(t('extraMove')); renderGame(); }); } break;
        case 'powerFail': toast(t('powerFail')); renderGame(); break;
        case 'gone': if (m.gid === this.gid && m.side !== S.me) { this.leftAt = Date.now(); renderNetBox(); } break;
        case 'back': if (m.gid === this.gid) { this.leftAt = null; renderNetBox(); } break;
      }
    },
    startFrom(m) {
      this.gid = m.gid; this.leftAt = null;
      newGame({ mode: m.you ? 'online' : 'spectate', me: m.you || 'w', players: { w: m.w, b: m.b }, tc: TCS.some(x => x[0] === m.tc) ? m.tc : '5+0' });
      S.srv = true; S.drawOffer = false; S.rmAsk = false; S.netPower = !!m.power;
      if (m.used && m.you) { S.pw.used = Object.assign({}, m.used[m.you]); }
      (m.moves || []).forEach((u, i) => {
        const fen = m.fens && m.fens[i];
        if (u[0] === '!') { const [kind, sqs] = u.slice(1).split(':'); const col = S.g.turn(); if (fen) { S.g = new Chess(fen); S.illegal = true; } S.hist.push({ color: col, super: true, illegal: true, flags: '', from: (sqs || '').split(',')[0] || null, to: null, san: (ABIL[kind] || kind).replace(/!+/, '') + ' ' + (sqs || '') + '⁉' }); S.fens.push(S.g.fen()); return; }
        const mv = S.g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); if (!mv) return;
        S.hist.push(mv); if (fen && fen.split(' ')[1] !== S.g.turn()) { S.g = new Chess(fen); S.illegal = true; } S.fens.push(S.g.fen());
      });
      const lm = S.hist[S.hist.length - 1]; B.last = lm ? [lm.from, lm.to] : null; setPosition(S.g.fen(), null, false);
      this.syncClock(m.clock);
      if (m.result) endGame({ w: m.result.w, why: m.result.why, ratings: m.result.ratings });
      renderGame(); updateEval();
    },
    syncClock(c) { if (!S.clock || !c) return; S.clock.w = c.w; S.clock.b = c.b; S.clock.at = performance.now(); S.clock.running = S.hist.length >= 2 && !S.over; },
    onMove(m) {
      if (m.uci[0] === '!' && m.ply === S.hist.length + 1) {
        // a power: animate, then take the server's position
        const fx = m.fx || {}, col = fx.by || S.g.turn();
        if (fx.by === S.me) S.pw.used[fx.kind] = true;
        S.thinking = true;
        playFx(fx.kind, fx.sqs || [], () => {
          S.thinking = false;
          S.illegal = true; S.g = new Chess(m.fen); S.hist.push({ color: col, super: true, illegal: true, flags: '', from: (fx.sqs || [])[0] || null, to: null, san: (ABIL[fx.kind] || '').replace(/!+/, '') + ' ' + (fx.sqs || []).join('+') + '⁉' }); S.fens.push(m.fen); S.view = null;
          setPosition(m.fen, null, false); this.syncClock(m.clock); renderGame();
        });
        return;
      }
      if (m.ply === S.hist.length + 1) playMove({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), promotion: m.uci[4] || 'q' }, 'net');
      else if (m.ply !== S.hist.length) { this.send({ t: 'watch', gid: this.gid }); return; }
      // Time Freeze extra move: the server's position says whose turn it is
      if (m.fen && m.fen.split(' ')[1] !== S.g.turn()) { S.g = new Chess(m.fen); S.illegal = true; S.fens[S.fens.length - 1] = m.fen; setPosition(m.fen, null, false); }
      this.syncClock(m.clock); renderBars(); renderGame();
    },
    sendPower(kind, sq) { this.send({ t: 'power', gid: this.gid, kind, sq: sq || '', ply: S.hist.length }); },
    sendMoves() { const h = S.hist[S.hist.length - 1]; this.send({ t: 'move', gid: this.gid, uci: h.from + h.to + (h.promotion || ''), ply: S.hist.length - 1 }); },
    resign() { this.send({ t: 'resign', gid: this.gid }); },
    offerDraw() { this.send({ t: 'draw', gid: this.gid }); toast('½'); },
    acceptDraw() { S.drawOffer = false; this.send({ t: 'draw', gid: this.gid }); },
    decline() { this.send({ t: 'decline', gid: this.gid }); },
    rematch() { this.send({ t: 'rematch', gid: this.gid }); },
    claimWin() {}, flag() {},
    leave() { if (S.mode === 'spectate') this.send({ t: 'unwatch', gid: this.gid }); this.gid = null; },
    render() {
      const el = $('netBody'); if (!el) return; el.innerHTML = '';
      if (this.status !== 'on') { const p = document.createElement('p'); p.className = 'note'; p.textContent = this.status === 'off' ? t('serverOff') : t('connecting'); el.appendChild(p); }
      const mine = this.lobby.seeks.some(x => x.mine);
      const box = document.createElement('div'); box.className = 'card2';
      const ev = this.lobby.event || {};
      if (ev.active) { const e = document.createElement('div'); e.className = 'event'; const left = ev.ends - Date.now(), d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5); e.innerHTML = `<b>${esc(t('powerWeek'))}</b><span>${esc(t('powerWeekTxt'))}</span><small>${esc(t('endsIn'))} ${d}d ${h}h</small>`; el.appendChild(e); }
      box.innerHTML = `<h3>${esc(t('createSeek'))}</h3><label>${esc(t('time'))}<select id="oTc"></select></label><div class="seg" id="oCol"></div>` + (ev.active ? `<label class="chk2"><input type="checkbox" id="oPower"${P.d.s.opower ? ' checked' : ''}> ${esc(t('powerMatch'))}</label>` : '');
      el.appendChild(box);
      sel($('oTc'), TCS.filter(x => x[0] !== 'none').map(x => [x[0], x[0]]), P.d.s.otc, v => { P.d.s.otc = v; P.save(); });
      seg($('oCol'), [['w', t('white')], ['r', t('random')], ['b', t('black')]], P.d.s.ocol, v => { P.d.s.ocol = v; P.save(); });
      if ($('oPower')) $('oPower').onchange = e => { P.d.s.opower = e.target.checked; P.save(); };
      const go = document.createElement('button');
      if (mine) { go.textContent = t('cancel'); go.onclick = () => this.send({ t: 'cancel' }); const w = document.createElement('p'); w.className = 'wait'; w.textContent = t('waiting'); box.appendChild(w); }
      else { go.className = 'primary'; go.textContent = t('createSeek'); go.disabled = this.status !== 'on' || (S.mode === 'online' && !S.over); go.onclick = () => this.send({ t: 'seek', tc: P.d.s.otc, col: P.d.s.ocol, power: !!(ev.active && P.d.s.opower) }); }
      box.appendChild(go);
      const ls = document.createElement('div'); ls.className = 'card2'; ls.innerHTML = `<h3>${esc(t('openSeeks'))}</h3>`;
      const others = this.lobby.seeks.filter(x => !x.mine);
      if (!others.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = t('noSeeks'); ls.appendChild(p); }
      others.forEach(x => { const r = document.createElement('div'); r.className = 'srow'; const a = document.createElement('div'); const b = document.createElement('b'); b.textContent = x.name + ' (' + x.rating + ')'; const sm = document.createElement('small'); sm.textContent = x.tc + ' · ' + (x.col === 'w' ? t('white') : x.col === 'b' ? t('black') : t('random')) + (x.power ? ' · ⚡ ' + t('powerMatch') : ''); a.append(b, sm); const btn = document.createElement('button'); btn.className = 'primary'; btn.textContent = t('accept'); btn.onclick = () => this.send({ t: 'accept', id: x.id }); r.append(a, btn); ls.appendChild(r); });
      if (this.lobby.games.length) { const h = document.createElement('h3'); h.textContent = t('inGame'); ls.appendChild(h); this.lobby.games.forEach(gm => { const r = document.createElement('div'); r.className = 'srow'; const b = document.createElement('b'); b.textContent = `${gm.w.name} (${gm.w.rating}) – ${gm.b.name} (${gm.b.rating}) · ${gm.tc}${gm.power ? ' · ⚡' : ''}`; const btn = document.createElement('button'); btn.textContent = t('spectate'); btn.onclick = () => this.send({ t: 'watch', gid: gm.id }); r.append(b, btn); ls.appendChild(r); }); }
      el.appendChild(ls);
      const lb = document.createElement('div'); lb.className = 'card2'; lb.innerHTML = `<h3>${esc(t('leaderboard'))}</h3>`;
      const tb = document.createElement('table'); tb.className = 'lb';
      this.board.forEach((x, i) => { const r = tb.insertRow(); if (this.me && x.name === this.me.name) r.className = 'me'; [i + 1, x.name, x.rating, `${x.w}/${x.d}/${x.l}`].forEach(v => { const c = r.insertCell(); c.textContent = v; }); });
      if (!this.board.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = '—'; lb.appendChild(p); } else lb.appendChild(tb);
      el.appendChild(lb);
    }
  };
  function renderNetBox() {
    const el = $('netBox'); if (!el) return;
    el.innerHTML = ''; el.hidden = !(S.mode === 'online' || S.mode === 'spectate');
    if (el.hidden) return;
    if (S.mode === 'spectate') { el.textContent = t('watching'); return; }
    if (S.drawOffer && !S.over) { const p = document.createElement('p'); p.textContent = t('drawOffered'); const a = document.createElement('button'); a.className = 'primary'; a.textContent = t('acceptDraw'); a.onclick = () => NET.acceptDraw(); const d = document.createElement('button'); d.textContent = t('decline'); d.onclick = () => { S.drawOffer = false; if (NET.decline) NET.decline(); renderNetBox(); }; el.append(p, a, d); }
    if (NET.leftAt && !S.over && NET.srv) { const p = document.createElement('p'); p.textContent = t('oppGone'); el.appendChild(p); }
    else if (NET.leftAt && !S.over) { const p = document.createElement('p'); p.textContent = t('opponentLeft'); const b = document.createElement('button'); b.textContent = t('claimWin'); b.disabled = Date.now() - NET.leftAt < 20000; b.onclick = () => NET.claimWin(); el.append(p, b); if (b.disabled) setTimeout(renderNetBox, 20500 - (Date.now() - NET.leftAt)); }
    if (S.over && S.rmAsk) { const p = document.createElement('p'); p.textContent = t('rematchAsked'); el.appendChild(p); }
  }

  // ======================= boot =======================
  function boot() {
    P.load(); applyLang(); applySettings(); renderSide();
    // start screen
    ['br', 'bn', 'bk', 'bq', 'wp', 'wn', 'wk', 'wb'].forEach((c, i) => { const e = document.querySelectorAll('#splashBoard i')[i]; if (e) e.style.backgroundImage = `url("${PIECES[c]}")`; });
    $('rbBanish').onclick = () => useRule('banish'); $('rbSkip').onclick = () => useRule('skip'); $('rbFinal').onclick = () => useRule('final');
    $('talkForm').onsubmit = e => { e.preventDefault(); const v = clean($('talkIn').value, 120).trim(); if (!v || !vsRM()) return; $('talkIn').value = ''; toast(t('you') + ': ' + v); setTimeout(() => say(rmReply(v), 4500), 700); };
    $('rbRule').placeholder = t('writeRule'); $('talkIn').placeholder = t('talkTo');
    $('splashPlay').onclick = () => { SND.init(); SND.play('start'); $('splash').classList.add('out'); setTimeout(() => $('splash').hidden = true, 400); };
    buildBoard(); bindBoard();
    B.fen = new Chess().fen(); setPosition(B.fen, null, false);
    document.querySelectorAll('#nav button').forEach(b => b.onclick = () => showPanel(b.dataset.nav));
    $('startBot').onclick = startBot; $('startLocal').onclick = startLocal;
    $('bFlip').onclick = () => { B.orient = B.orient === 'w' ? 'b' : 'w'; buildBoard(); renderBars(); updateEval(); };
    $('bUndo').onclick = undo; $('bHint').onclick = hint;
    $('bResign').onclick = () => { if (S.mode === 'online') NET.resign(); else if (S.mode === 'bot') endGame({ w: S.me === 'w' ? 'b' : 'w', why: 'resignation' }); };
    $('bDraw').onclick = () => NET.offerDraw();
    $('bReview').onclick = () => { $('gameOver').hidden = true; runReview(); };
    $('goReview').onclick = () => { $('gameOver').hidden = true; runReview(); };
    const rematch = () => { $('gameOver').hidden = true; if (S.mode === 'bot') { const me = S.me === 'w' ? 'b' : 'w'; const pl = { w: S.players.b, b: S.players.w }; newGame({ mode: 'bot', me, players: pl, bot: S.bot, tc: S.tc.id }); } else if (S.mode === 'local') startLocal(); else if (S.mode === 'online') NET.rematch(); };
    $('bRematch').onclick = rematch; $('goRematch').onclick = rematch;
    $('bNew').onclick = () => { if (S.mode === 'online' || S.mode === 'spectate') NET.leave(); showPanel('play'); };
    $('goClose').onclick = () => $('gameOver').hidden = true;
    $('bPgn').onclick = () => { try { navigator.clipboard.writeText(pgn()).then(() => toast(t('copied')), () => toast('PGN')); } catch (e) { } };
    $('pzNext').onclick = startPractice; $('dailyBtn').onclick = startDaily;
    $('pzStart').onclick = startPractice;
    $('pzSol').onclick = showSolution;
    $('pzRetry').onclick = () => { if (S.puzzle) startPuzzle(S.puzzle.pz, S.puzzle.kind); };
    $('setName').onchange = e => { const v = clean(e.target.value, 18).trim(); if (v) { P.d.name = v; P.save(); renderSide(); NET.pres(); } };
    document.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.key === 'ArrowLeft') { goView((S.view == null ? S.hist.length : S.view) - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { if (S.view != null) goView(S.view + 1); e.preventDefault(); }
      if (e.key === 'f') $('bFlip').click();
    });
    setInterval(tickClocks, 100);
    const hot = window.claude && window.claude.hot;
    if (hot && hot.ready) { hot.snapshot(() => ({ panel })); hot.ready(d => showPanel(d && d.panel && d.panel !== 'game' ? d.panel : 'play')); } else showPanel('play');
    if (window.KF_SERVER) NET = SNET; else P.connect(); NET.init();
    window.KF = { S, B, get NET() { return NET; }, P, newGame, startPuzzle, playMove, ALLPZ, dailyPuzzle, today, ability };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
