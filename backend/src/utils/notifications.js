/* eslint-disable no-console */
const fetch = require('node-fetch');

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

async function sendExpoPush(pushToken, { title, body, data = {} }) {
  if (!pushToken) return;
  try {
    const res = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        to: pushToken,
        sound: 'default',
        title,
        body,
        data,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error('[Push] Failed to send push:', res.status, text);
    }
  } catch (e) {
    console.error('[Push] Error sending push:', e.message);
  }
}

module.exports = { sendExpoPush };
