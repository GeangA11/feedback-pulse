function htmlPage() {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Feedback Pulse - AI Analytics</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; margin: 24px; max-width: 980px; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    textarea { width: 100%; height: 140px; }
    input, select, textarea, button { font-size: 14px; padding: 10px; }
    button { cursor: pointer; background: #667eea; color: white; border: none; border-radius: 6px; }
    button:hover { background: #5568d3; }
    .card { border: 1px solid #ddd; border-radius: 10px; padding: 14px; margin-top: 14px; background: white; }
    .muted { color: #666; }
    table { width:100%; border-collapse: collapse; }
    th, td { border-bottom: 1px solid #eee; text-align:left; padding: 8px; vertical-align: top; }
    .pill { display:inline-block; padding:2px 8px; border:1px solid #ddd; border-radius:999px; font-size:12px; margin-right: 4px; }
    .pill.positive { background: #d1fae5; color: #065f46; border-color: #10b981; }
    .pill.negative { background: #fee2e2; color: #991b1b; border-color: #ef4444; }
    .pill.neutral { background: #e5e7eb; color: #374151; border-color: #9ca3af; }
    h1 { color: #2d3748; }
    .subtitle { color: #718096; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>📊 Feedback Pulse</h1>
  <p class="subtitle">AI-Powered Product Feedback Analytics • Built with Cloudflare Workers, D1 & Workers AI</p>

  <div class="card">
    <h3>Submit Feedback</h3>
    <div class="row">
      <div>
        <label>Source</label><br/>
        <select id="source">
          <option>GitHub Issue</option>
          <option>Discord</option>
          <option>Support Ticket</option>
          <option>X/Twitter</option>
          <option>Email</option>
          <option>Forum</option>
        </select>
      </div>
      <div>
        <label>Title (optional)</label><br/>
        <input id="title" placeholder="Short title" />
      </div>
    </div>
    <div style="margin-top:12px;">
      <label>Feedback Text</label><br/>
      <textarea id="body" placeholder="Paste feedback here... AI will analyse sentiment, themes, and urgency."></textarea>
    </div>
    <div style="margin-top:12px;">
      <button id="submit">🤖 Submit & Analyse with AI</button>
      <span id="status" class="muted" style="margin-left:10px;"></span>
    </div>
  </div>

  <div class="card">
    <h3>Dashboard Overview</h3>
    <div id="dash" class="muted">Loading…</div>
  </div>

  <div class="card">
    <h3>Recent Feedback (AI Analysed)</h3>
    <div id="recent" class="muted">Loading…</div>
  </div>

<script>
async function refresh() {
  try {
    const dash = await fetch('/api/dashboard').then(r => r.json());
    document.getElementById('dash').innerHTML =
      '<div class="row">' +
        '<div>' +
          '<div><strong>Total Feedback:</strong> ' + dash.total + '</div>' +
          '<div><strong>Avg Urgency:</strong> ' + (dash.avgUrgency || 'Not yet calculated') + '</div>' +
          '<div style="margin-top: 10px;"><strong>Sentiment Distribution:</strong><br/>' +
            '<span class="pill positive">Positive ' + (dash.sentiment.positive || 0) + '</span>' +
            '<span class="pill neutral">Neutral ' + (dash.sentiment.neutral || 0) + '</span>' +
            '<span class="pill negative">Negative ' + (dash.sentiment.negative || 0) + '</span>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<strong>Top Themes</strong>' +
          '<ol style="margin-top: 8px;">' +
            dash.topThemes.map(function(t) { return '<li>' + t.theme + ' — ' + t.count + ' items</li>'; }).join('') +
          '</ol>' +
        '</div>' +
      '</div>';

    const recent = await fetch('/api/recent').then(r => r.json());
    document.getElementById('recent').innerHTML =
      '<table>' +
        '<thead><tr>' +
          '<th>When</th><th>Source</th><th>Theme</th><th>Sentiment</th><th>Urgency</th><th>Feedback</th>' +
        '</tr></thead>' +
        '<tbody>' +
          recent.items.map(function(i) {
            var summary = i.ai_summary ? '<div style="font-size: 11px; margin-top: 4px; color: #667eea;">💡 ' + i.ai_summary + '</div>' : '';
            return '<tr>' +
              '<td class="muted" style="font-size: 11px;">' + new Date(i.created_at).toLocaleString() + '</td>' +
              '<td>' + i.source + '</td>' +
              '<td><span class="pill">' + (i.ai_theme || '—') + '</span></td>' +
              '<td><span class="pill ' + (i.ai_sentiment || '').toLowerCase() + '">' + (i.ai_sentiment || '—') + '</span></td>' +
              '<td>' + (i.ai_urgency || '—') + '</td>' +
              '<td>' +
                '<strong>' + (i.title || '') + '</strong>' +
                '<div class="muted" style="font-size: 12px;">' + (i.body || '').slice(0, 100) + '…</div>' +
                summary +
              '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table>';
  } catch (e) {
    console.error('Refresh error:', e);
  }
}

document.getElementById('submit').addEventListener('click', async function() {
  var source = document.getElementById('source').value;
  var title = document.getElementById('title').value;
  var body = document.getElementById('body').value;
  var status = document.getElementById('status');

  if (!body.trim()) {
    status.textContent = "Please enter some feedback first.";
    return;
  }

  status.textContent = "Analysing with AI...";

  try {
    var res = await fetch('/api/feedback', {
      method: 'POST',
      headers: {'content-type':'application/json'},
      body: JSON.stringify({ source: source, title: title, body: body })
    });

    var out = await res.json();

    if (out.ok) {
      status.textContent = "✅ Saved and analysed!";
      status.style.color = "#10b981";
      document.getElementById('body').value = '';
      document.getElementById('title').value = '';
      setTimeout(function() { refresh(); }, 500);
    } else {
      status.textContent = "❌ Error: " + (out.error || "unknown");
      status.style.color = "#ef4444";
    }
  } catch (e) {
    status.textContent = "❌ Network error";
    status.style.color = "#ef4444";
  }
});

refresh();
</script>
</body>
</html>`;
}

// AI Analysis Function
async function analyseWithAI(env, text) {
  var prompt = 'You are analysing product feedback. Analyse this feedback and respond ONLY with valid JSON.\n\nFeedback: "' + text + '"\n\nRespond in this exact format (no markdown, no extra text):\n{\n  "sentiment": "Positive|Negative|Neutral",\n  "theme": "Bug|Feature Request|Documentation|Performance|UX|Pricing|Security|Other",\n  "urgency": 3,\n  "summary": "one sentence summary"\n}\n\nUrgency scale: 1=low, 3=medium, 5=high (critical/blocking)';

  try {
    var response = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      prompt: prompt,
      max_tokens: 256,
    });

    var aiText = response.response || JSON.stringify(response);
    var jsonMatch = aiText.match(/\{[\s\S]*?\}/);

    if (jsonMatch) {
      var parsed = JSON.parse(jsonMatch[0]);
      return {
        sentiment: parsed.sentiment || 'Neutral',
        theme: parsed.theme || 'Other',
        urgency: parsed.urgency || 3,
        summary: parsed.summary || text.substring(0, 100),
      };
    }

    return fallbackAnalysis(text);

  } catch (error) {
    console.error('AI error:', error);
    return fallbackAnalysis(text);
  }
}

// Fallback analysis using simple heuristics
function fallbackAnalysis(text) {
  var lower = text.toLowerCase();

  var sentiment = 'Neutral';
  if (lower.includes('love') || lower.includes('great') || lower.includes('amazing') || lower.includes('excellent')) {
    sentiment = 'Positive';
  } else if (lower.includes('bug') || lower.includes('error') || lower.includes('broken') || lower.includes('fail')) {
    sentiment = 'Negative';
  }

  var urgency = 3;
  if (lower.includes('urgent') || lower.includes('blocking') || lower.includes('production') || lower.includes('critical')) {
    urgency = 5;
  } else if (lower.includes('nice to have') || lower.includes('someday')) {
    urgency = 1;
  }

  var theme = 'Other';
  if (lower.includes('bug') || lower.includes('error') || lower.includes('crash')) theme = 'Bug';
  else if (lower.includes('feature') || lower.includes('add') || lower.includes('request')) theme = 'Feature Request';
  else if (lower.includes('docs') || lower.includes('documentation') || lower.includes('guide')) theme = 'Documentation';
  else if (lower.includes('slow') || lower.includes('performance') || lower.includes('speed')) theme = 'Performance';
  else if (lower.includes('ui') || lower.includes('ux') || lower.includes('design')) theme = 'UX';

  return {
    sentiment: sentiment,
    theme: theme,
    urgency: urgency,
    summary: text.substring(0, 100),
  };
}

export default {
  async fetch(request, env) {
    var url = new URL(request.url);

    // Route: Homepage
    if (url.pathname === "/") {
      return new Response(htmlPage(), {
        headers: { "content-type": "text/html; charset=utf-8" }
      });
    }

    // Route: Submit feedback (with AI analysis)
    if (url.pathname === "/api/feedback" && request.method === "POST") {
      try {
        var data = await request.json();
        var source = data.source;
        var title = data.title;
        var body = data.body;

        if (!source || !body) {
          return Response.json({ ok: false, error: "Missing source or body" }, { status: 400 });
        }

        var createdAt = new Date().toISOString();

        // Analyse with AI
        var analysis = await analyseWithAI(env, body);

        // Store in database
        await env.DB.prepare(
          'INSERT INTO feedback (source, title, body, created_at, ai_summary, ai_theme, ai_sentiment, ai_urgency) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(
          source,
          title || null,
          body,
          createdAt,
          analysis.summary,
          analysis.theme,
          analysis.sentiment,
          analysis.urgency
        ).run();

        return Response.json({
          ok: true,
          analysis: analysis
        });

      } catch (e) {
        console.error('Error:', e);
        return Response.json({ ok: false, error: e.message || String(e) }, { status: 500 });
      }
    }

    // Route: Get recent feedback
    if (url.pathname === "/api/recent" && request.method === "GET") {
      try {
        var res = await env.DB.prepare(
          'SELECT id, source, title, body, created_at, ai_theme, ai_sentiment, ai_urgency, ai_summary FROM feedback ORDER BY id DESC LIMIT 20'
        ).all();

        return Response.json({ items: res.results || [] });
      } catch (e) {
        return Response.json({ items: [] });
      }
    }

    // Route: Get dashboard stats
    if (url.pathname === "/api/dashboard" && request.method === "GET") {
      try {
        var total = await env.DB.prepare('SELECT COUNT(*) as c FROM feedback').first();

        var avgUrg = await env.DB.prepare(
          'SELECT AVG(ai_urgency) as a FROM feedback WHERE ai_urgency IS NOT NULL'
        ).first();

        var themes = await env.DB.prepare(
          "SELECT COALESCE(ai_theme, 'Unknown') as theme, COUNT(*) as count FROM feedback GROUP BY COALESCE(ai_theme, 'Unknown') ORDER BY count DESC LIMIT 5"
        ).all();

        var sentiment = await env.DB.prepare(
          "SELECT SUM(CASE WHEN ai_sentiment='Positive' THEN 1 ELSE 0 END) as positive, SUM(CASE WHEN ai_sentiment='Neutral' THEN 1 ELSE 0 END) as neutral, SUM(CASE WHEN ai_sentiment='Negative' THEN 1 ELSE 0 END) as negative FROM feedback"
        ).first();

        return Response.json({
          total: total ? total.c : 0,
          avgUrgency: avgUrg && avgUrg.a ? Number(avgUrg.a).toFixed(1) : null,
          topThemes: themes.results || [],
          sentiment: sentiment || { positive: 0, neutral: 0, negative: 0 }
        });

      } catch (e) {
        return Response.json({
          total: 0,
          avgUrgency: null,
          topThemes: [],
          sentiment: { positive: 0, neutral: 0, negative: 0 }
        });
      }
    }

    return new Response("Not found", { status: 404 });
  }
};