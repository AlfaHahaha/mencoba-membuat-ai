export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // CORS
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Halaman chat kalau di root
    if (request.method === 'GET') {
      return new Response(htmlChat, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }

    // API AI kalau POST ke /api
    if (request.method === 'POST') {
      try {
        const { messages } = await request.json();
        const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer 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'
          },
          body: JSON.stringify({
            model: 'meta-llama/llama-3.1-8b-instruct:free',
            messages
          })
        });
        const data = await r.json();
        const text = data.choices?.[0]?.message?.content || JSON.stringify(data);
        return new Response(JSON.stringify({ response: text }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    return new Response('Not found', { status: 404 });
  }
};

const htmlChat = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>GeminiXD 🔥</title>
<style>
body { font-family: sans-serif; background: #0f0c29; color: #fff; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
.chat { width: 100%; max-width: 700px; height: 90vh; background: rgba(20,20,35,0.85); border-radius: 16px; display: flex; flex-direction: column; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); }
.msgs { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.msg { max-width: 80%; padding: 10px 14px; border-radius: 14px; font-size: 14px; white-space: pre-wrap; }
.user { align-self: flex-end; background: linear-gradient(135deg,#6366f1,#8b5cf6); }
.ai { align-self: flex-start; background: rgba(255,255,255,0.08); }
.input { display: flex; gap: 8px; padding: 12px; border-top: 1px solid rgba(255,255,255,0.1); }
input { flex: 1; padding: 10px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.05); color: #fff; outline: none; }
button { padding: 10px 18px; border: none; border-radius: 10px; background: linear-gradient(135deg,#6366f1,#8b5cf6); color: #fff; font-weight: 600; cursor: pointer; }
</style>
</head>
<body>
<div class="chat">
  <div class="msgs" id="msgs">
    <div class="msg ai">Yo! Gw GeminiXD 😎 Tanya apa aja!</div>
  </div>
  <div class="input">
    <input id="inp" placeholder="Ketik pesan..." autocomplete="off">
    <button id="btn">Kirim</button>
  </div>
</div>
<script>
const history = [];
const msgs = document.getElementById('msgs');
const inp = document.getElementById('inp');
const btn = document.getElementById('btn');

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
  if (!text) return;
  add('user', text);
  history.push({ role: 'user', content: text });
  inp.value = '';
  btn.disabled = true;
  const aiDiv = add('ai', '...');
  try {
    const r = await fetch('/api', {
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
}

btn.onclick = kirim;
inp.onkeydown = e => { if (e.key === 'Enter') kirim(); };
</script>
</body>
</html>`;
