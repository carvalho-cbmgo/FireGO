export async function initPush(opts = {}) {
  const uid = String(opts.uid || '').replace(/\D/g, '');
  if (!uid) return;
  if (opts.role && opts.role !== 'equipe') return;

  if (initPush.__started) return;
  initPush.__started = true;

  const cap = window.Capacitor;
  const plugins = cap && cap.Plugins ? cap.Plugins : null;
  const PushNotifications = plugins ? plugins.PushNotifications : null;
  if (!PushNotifications) {
    console.info('[push] Capacitor PushNotifications not available; skip');
    return;
  }

  const db = opts.db;
  const ref = opts.ref;
  const set = opts.set;
  const serverTimestamp = opts.serverTimestamp;

  async function saveToken(rawToken) {
    const token = (rawToken && rawToken.value) ? rawToken.value : String(rawToken || '').trim();
    if (!token) return;
    const key = token.replace(/[.#$\[\]]/g, '_');
    const payload = {
      token,
      platform: 'android',
      updatedAt: serverTimestamp ? serverTimestamp() : Date.now()
    };
    try {
      if (db && ref && set) {
        await set(ref(db, `users/${uid}/pushTokens/${key}`), payload);
      }
    } catch (e) {
      console.warn('[push] token save failed', e);
    }
  }

  try {
    // Android channel for high-priority alerts
    if (PushNotifications.createChannel) {
      await PushNotifications.createChannel({
        id: 'firego_emergency',
        name: 'Acionamentos (FireGO)',
        description: 'Alertas de acionamento de viaturas',
        importance: 5,
        visibility: 1,
        vibration: true
      });
    }
  } catch (e) {
    console.warn('[push] createChannel failed', e);
  }

  PushNotifications.addListener('registration', async (token) => {
    await saveToken(token);
  });

  PushNotifications.addListener('registrationError', (err) => {
    console.warn('[push] registration error', err);
  });

  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    try {
      window.FIREGO_LAST_PUSH = notification || null;
    } catch (e) {}
  });

  PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
    try {
      const note = action && action.notification ? action.notification : action;
      localStorage.setItem('firego:lastPush', JSON.stringify(note || {}));
    } catch (e) {}

    try {
      if (!/team-panel\.html$/i.test(location.pathname)) {
        location.href = 'team-panel.html';
      }
    } catch (e) {}
  });

  try {
    const perm = await PushNotifications.requestPermissions();
    const granted = perm && (perm.receive === 'granted' || perm.receive === true);
    if (!granted) {
      console.warn('[push] permission not granted', perm);
      return;
    }
    await PushNotifications.register();
  } catch (e) {
    console.warn('[push] register failed', e);
    return;
  }
}
