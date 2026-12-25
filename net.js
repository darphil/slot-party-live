// Связь экрана ведущего и телефонов через Firebase Realtime Database.
// rooms/КОД/pub      — что сейчас происходит на экране ведущего (строка JSON)
// rooms/КОД/seats/N  — кто занял место игрока N: { c: «устройство|значок|имя», on: на связи }
// rooms/КОД/answers/N — последний ответ игрока N: { k: раунд, v: выбор, a: ставка }
window.PartyNet = (() => {
  'use strict';
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // без похожих символов I, L, O, 0, 1
  let db = null;

  function open() {
    if (!db) {
      firebase.initializeApp({ databaseURL: window.SLOT_PARTY_DB });
      db = firebase.database();
    }
    return db;
  }

  function randomText(length) {
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    return Array.from(bytes, b => CODE_CHARS[b % CODE_CHARS.length]).join('');
  }

  // Место хранит «устройство|значок|имя» одной строкой
  function readSeat(text) {
    const [client = '', icon = '', name = ''] = String(text || '').split('|');
    return { client, icon: icon.slice(0, 4), name: name.trim().slice(0, 20) };
  }
  const writeSeat = (client, icon, name) => [client, icon, name.replace(/\|/g, ' ').trim().slice(0, 20)].join('|');

  return {
    readSeat,
    writeSeat,
    ready: () => Boolean(window.SLOT_PARTY_DB),
    newCode: () => randomText(5),
    newId: () => randomText(8),
    isCode: text => /^[A-Z2-9]{5}$/.test(text),
    room: code => open().ref('rooms/' + code),
    onConnection: callback => open().ref('.info/connected').on('value', snap => callback(snap.val() === true))
  };
})();
