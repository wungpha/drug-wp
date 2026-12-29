export async function onRequest(context) {
  const { request, env } = context;
  const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

  const db = env.DB;
  if (db) {
    await db.exec(`CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY, role TEXT, perm TEXT, status TEXT, password TEXT);`);
    await db.prepare("INSERT OR IGNORE INTO users (name, role, perm, status, password) VALUES ('admin', 'ผู้ดูแลระบบ', 'admin', 'ใช้งาน', '1234')").run();
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json().catch(() => ({}));
      if (body.action === 'verifyUserLogin') {
        const [username, password] = body.args || [];
        let user = db ? await db.prepare("SELECT * FROM users WHERE name = ? AND password = ?").bind(username, password).first() : null;
        if (!user && username === 'admin' && password === '1234') user = { name: 'admin' };
        if (user) return Response.json({ ok: true }, { headers: corsHeaders });
        return Response.json({ ok: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' }, { headers: corsHeaders });
      }
      return Response.json({ ok: true }, { headers: corsHeaders });
    } catch (err) {
      return Response.json({ ok: false, message: err.message }, { headers: corsHeaders });
    }
  }

  return new Response(JSON.stringify({ ok: true, message: "API Ready" }), { headers: { 'Content-Type': 'application/json;charset=UTF-8', ...corsHeaders } });
}
