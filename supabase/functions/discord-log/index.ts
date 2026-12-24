// Posts mission logs to Discord so the webhook URL never reaches the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const ACTIONS = ["DISCONNECT", "MISSION DEPLOYED", "MISSION SECURED"];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const reply = (status: number) => new Response(null, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return reply(204);
  if (req.method !== "POST") return reply(405);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!
  );
  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const { data } = await supabase.auth.getUser(token);
  if (!data.user) return reply(401);

  const body = await req.json().catch(() => null);
  if (!ACTIONS.includes(body?.action) || typeof body.details !== "string")
    return reply(400);

  const webhookUrl = Deno.env.get("DISCORD_WEBHOOK_URL");
  if (!webhookUrl) return reply(500);

  // The name comes from the verified account, not from the request.
  const agent = String(
    data.user.user_metadata?.full_name || data.user.email || "AGENT"
  ).toUpperCase();
  const color =
    Number.isInteger(body.color) && body.color >= 0 && body.color <= 0xffffff
      ? body.color
      : 0;

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: `VAULT LOG: ${body.action}`,
          color,
          fields: [
            { name: "AGENT", value: agent.slice(0, 256), inline: true },
            {
              name: "DETAILS",
              value: body.details.slice(0, 1024) || "-",
              inline: false,
            },
          ],
          footer: { text: "VAULT PROTOCOL ACTIVE" },
        },
      ],
    }),
  });
  return reply(res.ok ? 204 : 502);
});
