(function () {
  'use strict';

  var faces = document.getElementById('ht-viewer-faces');
  var count = document.getElementById('ht-viewer-count');
  var label = document.getElementById('ht-viewer-label');
  var status = document.getElementById('ht-viewer-status');
  if (!faces || !count || !label || !status) return;

  var config = window.SITE_CONFIG && window.SITE_CONFIG.supabase;
  var url = config && typeof config.url === 'string' ? config.url.trim() : '';
  var key = config && typeof config.anonKey === 'string' ? config.anonKey.trim() : '';
  var validUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url);
  var validKey = /^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9._-]+)$/.test(key);

  function setStatus(message, state) {
    status.textContent = message;
    status.setAttribute('data-state', state || 'info');
  }

  if (!validUrl || !validKey) {
    count.textContent = '—';
    label.textContent = 'people viewing now';
    setStatus('Add your Supabase Project URL and Publishable key in site-config.js.', 'warning');
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    count.textContent = '—';
    setStatus('Supabase library did not load. Check the browser Console and CSP settings.', 'error');
    return;
  }

  var avatars = [
    { type: 'fire', src: './images/visitor-avatars/fire-boy.png', fallback: '🔥' },
    { type: 'water', src: './images/visitor-avatars/water-girl.png', fallback: '💧' }
  ];
  var handles = ['PixelDrifter', 'WaveRunner', 'BlueComet', 'FireScout', 'QuietCurrent',
    'AquaByte', 'NeonTide', 'CloudVoyager', 'FrostSignal', 'EmberFox', 'CoralQuest',
    'MidnightWave', 'CodeSprite', 'CyanOrbit', 'TidalGhost'];

  function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
  }
  function getSession() {
    var saved;
    try { saved = JSON.parse(sessionStorage.getItem('water-guild-session') || 'null'); } catch (e) {}
    if (saved && saved.id && saved.name && saved.avatar) return saved;
    var id = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : 'wg-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    var avatar = randomItem(avatars);
    var session = {
      id: id,
      name: randomItem(handles) + '-' + Math.floor(1000 + Math.random() * 9000),
      avatar: avatar.type,
      src: avatar.src,
      fallback: avatar.fallback
    };
    try { sessionStorage.setItem('water-guild-session', JSON.stringify(session)); } catch (e) {}
    return session;
  }

  var session = getSession();
  var client;
  var channel;
  try {
    client = window.supabase.createClient(url.replace(/\/$/, ''), key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 5 } }
    });
    channel = client.channel('water-guild-live-visitors', {
      config: { presence: { key: session.id } }
    });
  } catch (error) {
    count.textContent = '—';
    setStatus('Could not initialize live visitors. Check your Supabase settings.', 'error');
    return;
  }

  function renderVisitors() {
    var state = channel.presenceState();
    var visitors = [];
    Object.keys(state).forEach(function (presenceKey) {
      (state[presenceKey] || []).forEach(function (entry) {
        if (entry && entry.visitorId) visitors.push(entry);
      });
    });

    // A visitor may have multiple presence metas on the same key; count unique sessions.
    var unique = {};
    visitors.forEach(function (visitor) { unique[visitor.visitorId] = visitor; });
    visitors = Object.keys(unique).map(function (id) { return unique[id]; });

    count.textContent = String(visitors.length);
    label.textContent = visitors.length === 1 ? 'person viewing now' : 'people viewing now';
    faces.textContent = '';

    visitors.slice(0, 6).forEach(function (visitor) {
      var avatar = document.createElement('span');
      avatar.className = 'ht-viewer-avatar ht-viewer-avatar--' +
        (visitor.avatar === 'water' ? 'water' : 'fire');
      avatar.title = visitor.name || 'Anonymous visitor';
      avatar.setAttribute('aria-label', visitor.name || 'Anonymous visitor');

      var img = document.createElement('img');
      img.src = visitor.avatar === 'water'
        ? './images/visitor-avatars/water-girl.png'
        : './images/visitor-avatars/fire-boy.png';
      img.alt = '';
      img.width = 32;
      img.height = 32;
      img.loading = 'lazy';
      img.onerror = function () {
        avatar.textContent = visitor.avatar === 'water' ? '💧' : '🔥';
        avatar.classList.add('ht-viewer-avatar--fallback');
      };
      avatar.appendChild(img);
      faces.appendChild(avatar);
    });

    if (visitors.length > 6) {
      var more = document.createElement('span');
      more.className = 'ht-viewer-more';
      more.textContent = '+' + (visitors.length - 6);
      faces.appendChild(more);
    }
    setStatus('Anonymous visitors · Real-time activity', 'live');
  }

  channel
    .on('presence', { event: 'sync' }, renderVisitors)
    .subscribe(async function (state) {
      if (state === 'SUBSCRIBED') {
        try {
          var result = await channel.track({
            visitorId: session.id,
            name: session.name,
            avatar: session.avatar,
            joinedAt: new Date().toISOString()
          });
          if (result === 'ok') {
            setStatus('Anonymous visitors · Real-time activity', 'live');
            renderVisitors();
          } else {
            setStatus('Connected, but could not register this visit. Check Realtime access.', 'error');
          }
        } catch (error) {
          setStatus('Could not register this visit. Check Supabase Realtime settings.', 'error');
        }
      } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT') {
        setStatus('Supabase connection failed. Check Project URL, key, and Realtime.', 'error');
      } else if (state === 'CLOSED') {
        setStatus('Live visitor connection closed.', 'warning');
      }
    });

  window.addEventListener('pagehide', function () {
    if (client && channel) client.removeChannel(channel);
  }, { once: true });
})();
