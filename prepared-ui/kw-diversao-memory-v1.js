/* kwinstblocks Diversão v1 — jogo local, autocontido, sem rede/conta/rastreamento. */
(() => {
  'use strict';
  const moduleURL = document.currentScript?.src || location.href;
  const start = () => {
    if (document.getElementById('kwDiversaoScreen')) return;
    const nav = document.querySelector('.nav');
    const main = document.querySelector('main');
    if (!nav || !main) return;

    if (!document.querySelector('link[data-kw-diversao-style]')) {
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = new URL('kw-diversao-memory-v1.css', moduleURL).href;
      style.dataset.kwDiversaoStyle = 'true';
      document.head.append(style);
    }

    const oldTab = Array.from(nav.querySelectorAll('button')).find(button => {
      const target = (button.dataset.go || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const label = (button.textContent || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return /conversa|chat/.test(target) || /conversa|chat/.test(label);
    });
    const funTab = oldTab ? oldTab.cloneNode(false) : document.createElement('button');
    funTab.type = 'button';
    funTab.dataset.go = 'diversao';
    funTab.setAttribute('aria-controls', 'kwDiversaoScreen');
    funTab.setAttribute('aria-label', 'Diversão: jogo da memória');
    funTab.innerHTML = '<span aria-hidden="true">🎲</span>Diversão';
    if (oldTab) oldTab.replaceWith(funTab);
    else nav.append(funTab);

    const screen = document.createElement('section');
    screen.className = 'screen fun-screen';
    screen.id = 'kwDiversaoScreen';
    screen.hidden = true;
    screen.innerHTML = `
      <div class="fun-shell">
        <div class="fun-heading"><h1>Diversão</h1><button class="fun-back" type="button" data-fun-back>← Vídeos</button></div>
        <p class="fun-intro">Um joguinho rápido para dar uma pausa. Encontre os pares!</p>
        <div class="fun-panel">
          <div class="fun-stats" aria-label="Placar"><span>Jogadas: <b data-fun-moves>0</b></span><span>Pares: <b data-fun-pairs>0</b>/6</span></div>
          <div class="fun-board" role="group" aria-label="Jogo da memória"></div>
          <p class="fun-message" role="status" aria-live="polite">Toque em duas cartas para começar ✨</p>
          <div class="fun-controls"><button class="secondary" type="button" data-fun-restart>Embaralhar e jogar de novo</button></div>
          <p class="fun-note">Funciona sem internet. Seu placar fica só nesta tela.</p>
        </div>
      </div>`;
    main.append(screen);

    const board = screen.querySelector('.fun-board');
    const movesText = screen.querySelector('[data-fun-moves]');
    const pairsText = screen.querySelector('[data-fun-pairs]');
    const message = screen.querySelector('.fun-message');
    const faces = ['🐱', '🐸', '🦊', '🐼', '🐙', '🦋'];
    let cards = [], opened = [], moves = 0, pairs = 0, locked = false, mismatchTimer = 0;

    function shuffled(items) {
      const result = items.slice();
      for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
      }
      return result;
    }
    function paint() {
      board.replaceChildren();
      cards.forEach((face, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'fun-card';
        card.dataset.index = String(index);
        card.textContent = '✦';
        card.setAttribute('aria-label', `Carta ${index + 1}, virada para baixo`);
        card.setAttribute('aria-pressed', 'false');
        card.addEventListener('click', () => flip(index, card));
        board.append(card);
      });
    }
    function reset() {
      window.clearTimeout(mismatchTimer);
      cards = shuffled(faces.concat(faces));
      opened = []; moves = 0; pairs = 0; locked = false;
      movesText.textContent = '0'; pairsText.textContent = '0';
      message.textContent = 'Toque em duas cartas para começar ✨';
      paint();
    }
    function flip(index, card) {
      if (locked || card.disabled || opened.some(item => item.index === index)) return;
      card.textContent = cards[index];
      card.setAttribute('aria-label', `Carta ${index + 1}, ${cards[index]}`);
      card.setAttribute('aria-pressed', 'true');
      opened.push({ index, card });
      if (opened.length !== 2) return;
      moves++;
      movesText.textContent = String(moves);
      const [first, second] = opened;
      if (cards[first.index] === cards[second.index]) {
        [first.card, second.card].forEach(item => {
          item.classList.add('is-matched'); item.disabled = true;
          item.setAttribute('aria-label', `Par encontrado: ${cards[first.index]}`);
        });
        pairs++; pairsText.textContent = String(pairs); opened = [];
        if (pairs === faces.length) message.textContent = `Você encontrou todos os pares em ${moves} jogadas! 🎉`;
        else message.textContent = 'Par encontrado! Boa ✨';
      } else {
        locked = true;
        message.textContent = 'Quase! Tente mais uma vez.';
        mismatchTimer = window.setTimeout(() => {
          [first, second].forEach(item => {
            item.card.textContent = '✦';
            item.card.setAttribute('aria-label', `Carta ${item.index + 1}, virada para baixo`);
            item.card.setAttribute('aria-pressed', 'false');
          });
          opened = []; locked = false;
          message.textContent = 'Escolha duas cartas para encontrar um par.';
        }, 750);
      }
    }
    function goTo(screenId) {
      document.querySelectorAll('.screen').forEach(item => { item.hidden = item.id !== screenId; });
      nav.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === funTab));
      window.scrollTo(0, 0);
    }
    funTab.addEventListener('click', () => {
      const feed = document.querySelector('.video-feed:not([hidden])');
      if (feed) feed.querySelector('.feed-close')?.click();
      goTo(screen.id);
    });
    screen.querySelector('[data-fun-restart]').addEventListener('click', reset);
    screen.querySelector('[data-fun-back]').addEventListener('click', () => {
      const videoTab = nav.querySelector('button[data-go="videos"]');
      if (videoTab) videoTab.click();
      else goTo('videos');
    });
    reset();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
