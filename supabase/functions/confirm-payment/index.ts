// Supabase > Edge Functions 에 이름 "confirm-payment" 로 만들고 이 코드를 통째로 붙여 넣으세요.
// 네이버페이(결제형 간편결제)와 카카오페이(단건결제)를 함께 처리하는 함수.
//   { action:"kakao-ready", orderId }            → 카카오페이 결제 준비, 결제 창 주소를 돌려줌
//   { provider:"naver", paymentId, orderId }      → 네이버페이 결제 승인
//   { provider:"kakao", orderId, pgToken }        → 카카오페이 결제 승인
// 필요한 비밀값(Edge Functions > Secrets):
//   SITE_URL            = 사이트 주소 (예: https://chilseong.pages.dev/) — 카카오페이가 결제 뒤 돌아올 곳
//   KAKAOPAY_SECRET_KEY = 카카오페이 개발자센터 > 내 애플리케이션 > 앱 키의 Secret key (테스트는 Secret key(dev))
//   KAKAOPAY_CID        = 가맹점 코드 (테스트는 TC0ONETIME, 계약 뒤 받은 CID로 바꾸기)
// 네이버페이 가입이 끝나면 받는 인증정보:
//   NPAY_PARTNER_ID     = 파트너 ID
//   NPAY_CLIENT_ID      = Client ID
//   NPAY_CLIENT_SECRET  = Client Secret (절대 사이트 코드에 넣지 마세요)
//   NPAY_CHAIN_ID       = Chain ID (그룹 타입 가맹점만. 없으면 비워 두세요)
//   NPAY_MODE           = development(검수 전 테스트) 또는 production(검수 끝난 뒤)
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

const env = (k: string) => Deno.env.get(k) || "";
const API = () =>
  "https://" + (env("NPAY_MODE") === "production" ? "apis.naver.com" : "dev.apis.naver.com") +
  "/" + env("NPAY_PARTNER_ID") + "/naverpay/payments";

async function npay(path: string, params: Record<string, string | number>, idem: string) {
  const headers: Record<string, string> = {
    "X-Naver-Client-Id": env("NPAY_CLIENT_ID"),
    "X-Naver-Client-Secret": env("NPAY_CLIENT_SECRET"),
    "X-NaverPay-Idempotency-Key": idem,
    "Content-Type": "application/x-www-form-urlencoded",
  };
  if (env("NPAY_CHAIN_ID")) headers["X-NaverPay-Chain-Id"] = env("NPAY_CHAIN_ID");
  const body = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const r = await fetch(API() + path, { method: "POST", headers, body });
  let j: any = null;
  try { j = await r.json(); } catch (_) { /* 빈 응답 */ }
  return { ok: r.ok && j?.code === "Success", j };
}

// 승인은 됐는데 우리 주문과 맞지 않을 때 돈을 바로 돌려준다.
const cancel = (paymentId: string, amount: number, reason: string) =>
  npay("/v1/cancel", {
    paymentId, cancelAmount: amount, cancelReason: reason, cancelRequester: 2,
    taxScopeAmount: amount, taxExScopeAmount: 0,
  }, "cancel-" + paymentId);

const KP = "https://open-api.kakaopay.com/online/v1/payment/";
const CID = () => env("KAKAOPAY_CID") || "TC0ONETIME";
async function kpay(path: string, body: Record<string, unknown>) {
  const r = await fetch(KP + path, {
    method: "POST",
    headers: { Authorization: "SECRET_KEY " + env("KAKAOPAY_SECRET_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ cid: CID(), ...body }),
  });
  let j: any = null;
  try { j = await r.json(); } catch (_) { /* 빈 응답 */ }
  return { ok: r.ok, j };
}
const back = (q: string) => {
  const u = new URL(env("SITE_URL") || "https://chilseong.pages.dev/");
  u.search = q;
  return u.toString();
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out("ok");
  try {
    const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(token);
    const user = u?.user;
    if (!user) return out({ error: "로그인이 필요해요." }, 401);

    const q = await req.json();
    const { paymentId, orderId } = q;

    // ----- 카카오페이 -----
    if (q.action === "kakao-ready" || q.provider === "kakao") {
      if (!orderId) return out({ error: "주문 정보가 없어요." }, 400);
      const { data: order } = await sb.from("payments").select("*").eq("order_id", orderId).maybeSingle();
      if (!order || order.user_id !== user.id) return out({ error: "주문을 찾지 못했어요." }, 404);
      if (order.status === "paid") return out({ ok: true, input: order.input });

      if (q.action === "kakao-ready") {
        if (order.status !== "ready") return out({ error: "이미 끝난 주문이에요. 다시 해 주세요." }, 400);
        const oq = "oid=" + encodeURIComponent(orderId);
        const { ok, j } = await kpay("ready", {
          partner_order_id: orderId, partner_user_id: user.id,
          item_name: "칠성님 명반 풀이", quantity: 1, total_amount: order.amount, tax_free_amount: 0,
          approval_url: back("pay=kp&" + oq), cancel_url: back("pay=kpc&" + oq), fail_url: back("pay=kpf&" + oq),
        });
        if (!ok || !j?.tid) return out({ error: j?.extras?.method_result_message || j?.error_message || "카카오페이 결제를 준비하지 못했어요." }, 400);
        await sb.from("payments").update({ provider: "kakao", payment_key: j.tid }).eq("order_id", orderId);
        return out({ ok: true, pc: j.next_redirect_pc_url, mobile: j.next_redirect_mobile_url });
      }

      // 카카오페이 승인
      if (!q.pgToken || !order.payment_key) return out({ error: "결제 정보가 없어요." }, 400);
      const { ok, j } = await kpay("approve", {
        tid: order.payment_key, partner_order_id: orderId, partner_user_id: user.id, pg_token: q.pgToken,
      });
      if (!ok) {
        await sb.from("payments").update({ status: "failed" }).eq("order_id", orderId);
        return out({ error: j?.extras?.method_result_message || j?.error_message || "결제 승인에 실패했어요.", code: j?.error_code }, 400);
      }
      const total = Number(j?.amount?.total);
      if (total !== order.amount) {
        await kpay("cancel", { tid: order.payment_key, cancel_amount: total, cancel_tax_free_amount: 0 });
        await sb.from("payments").update({ status: "failed" }).eq("order_id", orderId);
        return out({ error: "주문과 결제 금액이 달라 결제를 취소했어요." }, 400);
      }
      await sb.from("payments").update({
        status: "paid", method: "kakaopay:" + (j.payment_method_type || ""), paid_at: new Date().toISOString(),
      }).eq("order_id", orderId);
      await sb.from("readings").insert({ user_id: user.id, label: label(order.input), input: order.input });
      return out({ ok: true, input: order.input });
    }

    // ----- 네이버페이 -----
    if (!paymentId) return out({ error: "결제 정보가 없어요." }, 400);

    // 이미 처리한 결제면 그대로 열어 준다 (새로고침 등).
    const { data: done } = await sb.from("payments").select("*").eq("payment_key", paymentId).maybeSingle();
    if (done) {
      if (done.user_id !== user.id) return out({ error: "주문을 찾지 못했어요." }, 404);
      if (done.status === "paid") return out({ ok: true, input: done.input });
    }
    if (orderId) {
      const { data: o } = await sb.from("payments").select("user_id,status,input").eq("order_id", orderId).maybeSingle();
      if (!o || o.user_id !== user.id) return out({ error: "주문을 찾지 못했어요." }, 404);
      if (o.status === "paid") return out({ ok: true, input: o.input });
    }

    // 결제 승인 요청 (이 호출이 성공해야 실제로 결제가 끝난다)
    const { ok, j } = await npay("/v2.2/apply/payment", { paymentId }, "apply-" + paymentId);
    const d = j?.body?.detail || {};
    if (!ok || (d.admissionState && d.admissionState !== "SUCCESS")) {
      if (orderId) await sb.from("payments").update({ status: "failed" }).eq("order_id", orderId).eq("user_id", user.id);
      return out({ error: j?.message || "결제 승인에 실패했어요.", code: j?.code }, 400);
    }

    // 승인된 결제가 이 손님의 주문이고 금액이 맞는지 서버에서 다시 확인한다 (금액 변조 막기).
    const oid = d.merchantPayKey;
    const paidAmt = Number(d.totalPayAmount);
    const { data: order } = await sb.from("payments").select("*").eq("order_id", oid).maybeSingle();
    if (!order || order.user_id !== user.id || paidAmt !== order.amount || (orderId && orderId !== oid)) {
      await cancel(paymentId, paidAmt, "주문 정보 불일치");
      if (order) await sb.from("payments").update({ status: "failed", payment_key: paymentId }).eq("order_id", oid);
      return out({ error: "주문과 결제 내용이 달라 결제를 취소했어요." }, 400);
    }
    if (order.status === "paid") return out({ ok: true, input: order.input });

    await sb.from("payments").update({
      status: "paid", provider: "naver", payment_key: paymentId, method: d.primaryPayMeans || null, paid_at: new Date().toISOString(),
    }).eq("order_id", oid);
    await sb.from("readings").insert({ user_id: user.id, label: label(order.input), input: order.input });
    return out({ ok: true, input: order.input });
  } catch (e) {
    console.error(e);
    return out({ error: "서버에서 문제가 생겼어요." }, 500);
  }
});
