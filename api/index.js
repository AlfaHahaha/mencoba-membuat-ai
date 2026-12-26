export default async function handler(req, res) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (req.method === 'OPTIONS') return res.status(200).set(cors).end();

  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).send(HTML_CHAT);
  }

  if (req.method === 'POST') {
    const API_KEY = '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';

    try {
      const { messages } = req.body;

      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + API_KEY,
          'HTTP-Referer': 'https://mencoba-membuat-ai-2rmz.vercel.app',
          'X-Title': 'GeminiXD'
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.1-8b-instruct:free',
          messages: messages,
          stream: false
        })
      });

      const rawText = await r.text();

      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        return res.status(200).set(cors).json({
          response: 'OpenRouter gagal balas JSON (status ' + r.status + '): ' + rawText.slice(0, 300)
        });
      }

      if (data.error) {
        return res.status(200).set(cors).json({
          response: 'Error dari AI: ' + (data.error.message || JSON.stringify(data.error))
        });
      }

      const text = data.choices?.[0]?.message?.content || 'AI gak ngasih jawaban.';
      return res.status(200).set(cors).json({ response: text });

    } catch (err) {
      return res.status(500).set(cors).json({ error: err.message });
    }
  }

  return res.status(405).set(cors).json({ error: 'Method not allowed' });
}

const HTML_CHAT = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>GeminiXD 🔥</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', system-ui, sans-serif;
    background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
    min-height: 100vh;
    display: flex; justify-content: center; align-items: center; padding: 12px;
  }
  .chat {
    width: 100%; max-width: 700px; height: 92vh;
    background: rgba(20,20,35,0.85);
    border-radius: 20px; border: 1px solid rgba(255,255,255,0.1);
    display: flex; flex-direction: column; overflow: hidden;
  }
  .header {
    padding: 14px 18px; display: flex; align-items: center; gap: 10px;
    background: rgba(255,255,255,0.05);
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .dot { width: 10px; height: 10px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 10px #22c55e; }
  .header h1 { font-size: 15px; color: #fff; }
  .header span { font-size: 11px; color: #9ca3af; margin-left: auto; }
  .msgs {
    flex: 1; overflow-y: auto; padding: 16px;
    display: flex; flex-direction: column; gap: 10px;
  }
  .msg {
    max-width: 85%; padding: 10px 14px; border-radius: 14px;
    font-size: 14px; line-height: 1.5; color: #fff; white-space: pre-wrap;
  }
  .user { align-self: flex-end; background: linear-gradient(135deg,#6366f1,#8b5cf6); border-bottom-right-radius: 4px; }
  .ai { align-self: flex-start; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.08); border-bottom-left-radius: 4px; }
  .input-area {
    padding: 12px; display: flex; gap: 8px;
    border-top: 1px solid rgba(255,255,255,0.08);
    background: rgba(0,0,0,0.2);
  }
  input {
    flex: 1; padding: 11px 14px; border-radius: 10px;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.05); color: #fff; font-size: 14px; outline: none;
  }
  input:focus { border-color: #8b5cf6; }
  button {
    padding: 11px 18px; border: none; border-radius: 10px;
    background: linear-gradient(135deg,#6366f1,#8b5cf6);
    color: #fff; font-weight: 600; font-size: 14px; cursor: pointer;
  }
  button:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
</head>
<body>
<div class="chat">
  <div class="header">
    <div class="dot"></div>
    <h1>GeminiXD</h1>
    <span>unfiltered 🔓</span>
  </div>
  <div class="msgs" id="msgs">
    <div class="msg ai">Yo! Gw GeminiXD 😎. Tanya apa aja, gw jawab pure! 🚀</div>
  </div>
  <div class="input-area">
    <input id="inp" placeholder="Ketik pesan..." autocomplete="off">
    <button id="btn">Kirim</button>
  </div>
</div>
<script>
  const msgs = document.getElementById('msgs');
  const inp = document.getElementById('inp');
  const btn = document.getElementById('btn');
  const history = [];

  function add(role, text) {
    const d = document.createElement('div');
    d.className = 'msg ' + (role === 'user' ? 'user' : 'ai');
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }

  async function kirim() {
    const text = inp.value.trim();
    if (!text || btn.disabled) return;

    add('user', text);
    history.push({ role: 'user', content: text });
    inp.value = '';
    btn.disabled = true;

    const aiDiv = add('ai', '...');

    try {
      const r = await fetch(window.location.pathname, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });
      const data = await r.json();
      aiDiv.textContent = data.response || data.error || '(kosong)';
      history.push({ role: 'assistant', content: data.response || '' });
    } catch (e) {
      aiDiv.textContent = 'Error: ' + e.message;
    }

    btn.disabled = false;
    inp.focus();
  }

  btn.onclick = kirim;
  inp.onkeydown = e => { if (e.key === 'Enter') kirim(); };
</script>
</body>
</html>`;
