// Supabase > Edge Functions 에 이름 "confirm-payment" 로 만들고 이 코드를 통째로 붙여 넣으세요.
// 필요한 비밀값(Edge Functions > Secrets): TOSS_SECRET_KEY = 토스 결제위젯 연동 키의 "시크릿 키"
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const label = (v: any) =>
  String(v.date).replace(/-/g, ".") + " " + (v.cal === "lunar" ? "음력" : "양력") + " " +
  String(v.time).replace(/:(\d)$/, ":0$1") + " " + (v.sex === "女" ? "여자" : "남자");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out("ok");
  try {
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(token);
    const user = u?.user;
    if (!user) return out({ error: "로그인이 필요해요." }, 401);

    const { paymentKey, orderId, amount } = await req.json();
    if (!paymentKey || !orderId) return out({ error: "결제 정보가 없어요." }, 400);

    const { data: order } = await sb.from("payments").select("*").eq("order_id", orderId).maybeSingle();
    if (!order || order.user_id !== user.id) return out({ error: "주문을 찾지 못했어요." }, 404);
    if (order.status === "paid") return out({ ok: true, input: order.input });
    if (Number(amount) !== order.amount) return out({ error: "결제 금액이 주문과 달라요." }, 400);

    const secret = Deno.env.get("TOSS_SECRET_KEY") || "";
    const r = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(secret + ":"), "Content-Type": "application/json" },
      body: JSON.stringify({ paymentKey, orderId, amount: order.amount }),
    });
    const j = await r.json();
    if (!r.ok) {
      await sb.from("payments").update({ status: "failed" }).eq("order_id", orderId);
      return out({ error: j.message || "결제 승인에 실패했어요.", code: j.code }, 400);
    }

    await sb.from("payments").update({
      status: "paid", payment_key: paymentKey, method: j.method || null, paid_at: new Date().toISOString(),
    }).eq("order_id", orderId);
    await sb.from("readings").insert({ user_id: user.id, label: label(order.input), input: order.input });
    return out({ ok: true, input: order.input });
  } catch (e) {
    console.error(e);
    return out({ error: "서버에서 문제가 생겼어요." }, 500);
  }
});
