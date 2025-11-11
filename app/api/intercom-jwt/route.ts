import jwt from "jsonwebtoken";

const SECRET = process.env.INTERCOM_MESSENGER_SECRET!; // set in Vercel later

function corsHeaders() {
  const origin = process.env.CORS_ORIGIN || "*"; // replace with client's domain later
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

export async function OPTIONS() {
  return new Response(null, { headers: corsHeaders() });
}

export async function POST(req: Request) {
  try {
    const { user_id, email, name, phone, session_id } = await req.json();

    if (!user_id) {
      return new Response(JSON.stringify({ error: "user_id required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    }

    const now = Math.floor(Date.now() / 1000);
    const payload = {
      user_id: String(user_id),
      email,
      name,
      phone,
      session_id, // your custom attribute in Intercom
      iat: now,
      exp: now + 5 * 60, // expires in 5 minutes
    };

    const token = jwt.sign(payload, SECRET, { algorithm: "HS256" });

    return new Response(JSON.stringify({ token }), {
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });
  } catch {
    return new Response(JSON.stringify({ error: "invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });
  }
}
