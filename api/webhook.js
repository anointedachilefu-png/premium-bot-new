let DB = {
  users: {},
  orders: {},
  pendingPlan: {},
  waitReceipt: {},
  orderId: 0
};

const ADMIN_ID = "6477524671";
const BOT_USERNAME = "PremiumNestNG_bot";
const SUPPORT = "@anointedhubbot";

const PLANS = {
  "3m": { name: "3 Months", naira: 26000, usdt: 16, label: "3 Months - ₦26,000 / 16 USDT" },
  "6m": { name: "6 Months", naira: 42000, usdt: 25, label: "6 Months - ₦42,000 / 25 USDT" },
  "12m": { name: "12 Months", naira: 68000, usdt: 42, label: "12 Months - ₦68,000 / 42 USDT" }
};

const NAIRA_BANK = "【entity-OPay¦canonical_name=OPay】";
const NAIRA_NUMBER = "6495685019";
const NAIRA_NAME = "ANUINTED IFECHIDERE ACHILEFU";
const USDT_WALLET = "UQA2ADwimq9OdPz9Lo_YTkYmj4zYvv8XMqaSXtLPyVdLGJmk";

function kbMain(isAdmin) {
  let kb = [
    [{ text: "⭐ Get Premium", callback_data: "buy" }, { text: "💎 Plans", callback_data: "plans" }],
    [{ text: "📦 My Orders", callback_data: "my_orders" }, { text: "❓ How To Buy", callback_data: "howto" }],
    [{ text: "🆘 Support", url: "https://t.me/anointedhubbot" }, { text: "📢 Channel", url: "https://t.me/PremiumNestNG" }]
  ];
  if (isAdmin) kb.push([{ text: "🔐 Admin", callback_data: "admin" }]);
  return { inline_keyboard: kb };
}

function txtMain(name) {
  return "<b>💎 PremiumNest</b>\n\nHi " + name + " 👋\n\nGet <b>Telegram Premium</b> fast, cheap & safe.\n\n<b>✅ Instant Delivery After Payment Verified</b>\n<b>✅ 100% Real Premium From Telegram</b>\n<b>✅ 24/7 Support</b>\n\n<blockquote>Tap <b>⭐ Get Premium</b> to start.</blockquote>";
}

function kbPlans() {
  return {
    inline_keyboard: [
      [{ text: "💎 3 Months - ₦26,000", callback_data: "plan_3m" }],
      [{ text: "💎 6 Months - ₦42,000", callback_data: "plan_6m" }],
      [{ text: "💎 12 Months - ₦68,000", callback_data: "plan_12m" }],
      [{ text: "Back", callback_data: "back" }]
    ]
  };
}

function kbPay(planKey) {
  return {
    inline_keyboard: [
      [{ text: "🇳🇬 Pay with Naira", callback_data: "pay_naira_" + planKey }],
      [{ text: "💵 Pay with USDT", callback_data: "pay_usdt_" + planKey }],
      [{ text: "Back", callback_data: "plans" }]
    ]
  };
}

async function call(TOKEN, method, body) {
  const r = await fetch("https://api.telegram.org/bot" + TOKEN + "/" + method, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return r.json();
}

module.exports = async (req, res) => {
  const TOKEN = process.env.BOT_TOKEN || "";

  if (req.method === "GET") {
    return res.status(200).json({ ok: true, live: true, bot: "PremiumNest", time: new Date().toISOString(), token: TOKEN ? "FOUND" : "MISSING" });
  }
  if (req.method !== "POST") return res.status(200).send("ok");

  try {
    const u = req.body || {};
    if (!TOKEN) return res.status(200).send("ok");

    const send = (c, t, k) => call(TOKEN, "sendMessage", { chat_id: c, text: t, parse_mode: "HTML", reply_markup: k });
    const edit = (c, m, t, k) => call(TOKEN, "editMessageText", { chat_id: c, message_id: m, text: t, parse_mode: "HTML", reply_markup: k });
    const ans = (id, t) => call(TOKEN, "answerCallbackQuery", { callback_query_id: id, text: t || "" });
    const isAdmin = (id) => String(id) === String(ADMIN_ID);

    function newOrder(userId, planKey, method) {
      DB.orderId++;
      const oid = "ORD" + DB.orderId;
      const plan = PLANS[planKey];
      DB.orders[oid] = { id: oid, userId: userId, plan: plan.name, planKey: planKey, naira: plan.naira, usdt: plan.usdt, method: method, status: "waiting_payment", time: Date.now() };
      return oid;
    }

    if (u.message) {
      const m = u.message;
      const chatId = m.chat.id;
      const userId = m.from.id;
      const text = m.text || "";
      const name = m.from.first_name || "Guest";
      const uname = m.from.username ? "@" + m.from.username : name;
      if (!DB.users[userId]) DB.users[userId] = { name: name, username: uname, id: userId };

      if (DB.waitReceipt[userId] && m.photo) {
        const oid = DB.waitReceipt[userId];
        DB.waitReceipt[userId] = null;
        const order = DB.orders[oid];
        if (order) {
          order.status = "waiting_verify";
          order.receipt = m.photo[m.photo.length - 1].file_id;
          await send(chatId, "<b>⏳ Receipt Received!</b>\n\nOrder: <code>" + oid + "</code>\nPlan: " + order.plan + "\n\n<blockquote>Loading... Please wait while admin verifies your payment.\nDo NOT send again. You will get Premium immediately after admin approves.</blockquote>", { inline_keyboard: [[{ text: "📦 My Orders", callback_data: "my_orders" }], [{ text: "🆘 Support", url: "https://t.me/anointedhubbot" }]] });
          await call(TOKEN, "sendPhoto", { chat_id: ADMIN_ID, photo: order.receipt, caption: "<b>🔔 NEW ORDER - VERIFY NOW</b>\n\nOrder: <code>" + oid + "</code>\nBuyer: " + uname + " ( <code>" + userId + "</code> )\nPlan: " + order.plan + "\nMethod: " + order.method + "\nAmount: " + (order.method === "Naira" ? "₦" + order.naira.toLocaleString() : order.usdt + " USDT"), parse_mode: "HTML", reply_markup: { inline_keyboard: [[{ text: "✅ Approve", callback_data: "approve_" + oid }, { text: "❌ Reject", callback_data: "reject_" + oid }]] } });
        }
        return res.status(200).send("ok");
      }

      if (DB.waitReceipt[userId] && text && !text.startsWith("/")) {
        const oid = DB.waitReceipt[userId];
        if (oid === "broadcast" && isAdmin(userId)) {
          DB.waitReceipt[userId] = null;
          const all = Object.keys(DB.users);
          let sent = 0;
          for (const uid of all) { try { await send(uid, "<b>📢 PremiumNest Announcement</b>\n\n<blockquote>" + text + "</blockquote>", { inline_keyboard: [[{ text: "⭐ Get Premium", callback_data: "buy" }]] }); sent++; } catch (e) {} }
          await send(chatId, "<b>✅ Broadcast Sent To " + sent + " Users</b>", kbMain(true));
          return res.status(200).send("ok");
        }
        DB.waitReceipt[userId] = null;
        const order = DB.orders[oid];
        if (order) {
          order.status = "waiting_verify";
          order.note = text;
          await send(chatId, "<b>⏳ Received!</b>\n\nOrder: <code>" + oid + "</code>\n\n<blockquote>Loading... Admin will verify now.</blockquote>", { inline_keyboard: [[{ text: "📦 My Orders", callback_data: "my_orders" }]] });
          await send(ADMIN_ID, "<b>🔔 NEW ORDER - VERIFY</b>\n\nOrder: <code>" + oid + "</code>\nBuyer: " + uname + " ( <code>" + userId + "</code> )\nPlan: " + order.plan + "\nMethod: " + order.method + "\nNote: " + text, { inline_keyboard: [[{ text: "✅ Approve", callback_data: "approve_" + oid }, { text: "❌ Reject", callback_data: "reject_" + oid }]] });
        }
        return res.status(200).send("ok");
      }

      if (text === "/start" || text === "/menu") { await send(chatId, txtMain(name), kbMain(isAdmin(userId))); return res.status(200).send("ok"); }
      if (text === "/plans") { await send(chatId, "<b>💎 Choose Plan</b>\n\n<b>3 Months:</b> ₦26,000 / 16 USDT\n<b>6 Months:</b> ₦42,000 / 25 USDT\n<b>12 Months:</b> ₦68,000 / 42 USDT", kbPlans()); return res.status(200).send("ok"); }
      if (text === "/orders") {
        const list = Object.values(DB.orders).filter(o => String(o.userId) === String(userId));
        if (list.length === 0) { await send(chatId, "<b>📦 No Orders Yet</b>", kbMain(isAdmin(userId))); }
        else { let t = "<b>📦 My Orders</b>\n\n"; list.slice(-5).reverse().forEach(o => { t += "<b>" + o.id + "</b> - " + o.plan + " - " + o.status + "\n"; }); await send(chatId, t, kbMain(isAdmin(userId))); }
        return res.status(200).send("ok");
      }
      if (text === "/admin" && isAdmin(userId)) {
        const pending = Object.values(DB.orders).filter(o => o.status === "waiting_verify").length;
        await send(chatId, "<b>🔐 Admin Panel</b>\n\n👥 Users: " + Object.keys(DB.users).length + "\n📦 Total Orders: " + Object.keys(DB.orders).length + "\n⏳ Waiting Verify: " + pending, { inline_keyboard: [[{ text: "⏳ Pending Orders", callback_data: "admin_pending" }, { text: "📦 All Orders", callback_data: "admin_orders" }], [{ text: "📢 Broadcast", callback_data: "admin_broadcast" }], [{ text: "Back", callback_data: "back" }]] });
        return res.status(200).send("ok");
      }
      if (text === "/help") { await send(chatId, "<b>How To Buy</b>\n\n1. Tap ⭐ Get Premium\n2. Choose Plan\n3. Pay with Naira or USDT\n4. Send receipt screenshot\n5. Admin verifies → You get Premium", kbMain(isAdmin(userId))); return res.status(200).send("ok"); }
    }

    if (u.callback_query) {
      const q = u.callback_query;
      const chatId = q.message.chat.id;
      const userId = q.from.id;
      const data = q.data;
      const mid = q.message.message_id;
      const name = q.from.first_name || "Guest";
      const uname = q.from.username ? "@" + q.from.username : name;
      if (!DB.users[userId]) DB.users[userId] = { name: name, username: uname, id: userId };
      const admin = isAdmin(userId);

      if (data === "back") { await edit(chatId, mid, txtMain(name), kbMain(admin)); await ans(q.id); return res.status(200).send("ok"); }
      if (data === "buy" || data === "plans") { await edit(chatId, mid, "<b>💎 Choose Plan</b>\n\n<b>3 Months:</b> ₦26,000 / 16 USDT\n<b>6 Months:</b> ₦42,000 / 25 USDT\n<b>12 Months:</b> ₦68,000 / 42 USDT\n\n<blockquote>All plans are real Telegram Premium.</blockquote>", kbPlans()); await ans(q.id); return res.status(200).send("ok"); }
      if (data === "howto") { await edit(chatId, mid, "<b>How To Buy</b>\n\n1. Tap ⭐ Get Premium\n2. Choose Plan\n3. Pay with Naira or USDT\n4. Send receipt screenshot\n5. Admin verifies → You get Premium\n\nSupport: " + SUPPORT, { inline_keyboard: [[{ text: "⭐ Get Premium", callback_data: "buy" }], [{ text: "Back", callback_data: "back" }]] }); await ans(q.id); return res.status(200).send("ok"); }

      if (data === "my_orders") {
        const list = Object.values(DB.orders).filter(o => String(o.userId) === String(userId));
        if (list.length === 0) { await edit(chatId, mid, "<b>📦 No Orders Yet</b>\n\nTap ⭐ Get Premium to buy.", { inline_keyboard: [[{ text: "⭐ Get Premium", callback_data: "buy" }], [{ text: "Back", callback_data: "back" }]] }); }
        else {
          let t = "<b>📦 My Orders</b>\n\n";
          list.slice(-5).reverse().forEach(o => { let st = o.status === "approved" ? "✅ Delivered" : o.status === "rejected" ? "❌ Rejected" : o.status === "waiting_verify" ? "⏳ Verifying..." : "⏳ Waiting Payment"; t += "<b>" + o.id + "</b> - " + o.plan + " - " + st + "\n"; });
          await edit(chatId, mid, t, { inline_keyboard: [[{ text: "⭐ Buy Again", callback_data: "buy" }], [{ text: "Back", callback_data: "back" }]] });
        }
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("plan_")) {
        const planKey = data.replace("plan_", "");
        const plan = PLANS[planKey];
        if (!plan) { await ans(q.id); return res.status(200).send("ok"); }
        DB.pendingPlan[userId] = planKey;
        await edit(chatId, mid, "<b>💎 " + plan.label + "</b>\n\n<blockquote>Choose payment method:</blockquote>", kbPay(planKey));
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("pay_naira_")) {
        const planKey = data.replace("pay_naira_", "");
        const plan = PLANS[planKey];
        const oid = newOrder(userId, planKey, "Naira");
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>🇳🇬 Pay with Naira</b>\n\nOrder: <code>" + oid + "</code>\nPlan: " + plan.name + "\nAmount: <b>₦" + plan.naira.toLocaleString() + "</b>\n\n<b>Send money to:</b>\nBank Name: <code>" + NAIRA_BANK + "</code>\nAccount Number: <tg-spoiler><code>" + NAIRA_NUMBER + "</code></tg-spoiler>\nAccount Name: <code>" + NAIRA_NAME + "</code>\n\n<blockquote>Tap account number to reveal & copy.\nAfter payment, send receipt screenshot here.</blockquote>\n\n<i>⏳ Loading will continue until admin verifies.</i>", { inline_keyboard: [[{ text: "✅ I Have Paid - Send Receipt", callback_data: "sent_receipt_" + oid }], [{ text: "🆘 Support", url: "https://t.me/anointedhubbot" }], [{ text: "Back", callback_data: "plans" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("pay_usdt_")) {
        const planKey = data.replace("pay_usdt_", "");
        const plan = PLANS[planKey];
        const oid = newOrder(userId, planKey, "USDT");
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>💵 Pay with USDT</b>\n\nOrder: <code>" + oid + "</code>\nPlan: " + plan.name + "\nAmount: <b>" + plan.usdt + " USDT</b> (TON Network)\n\n<b>Send USDT to:</b>\nWallet: <tg-spoiler><code>" + USDT_WALLET + "</code></tg-spoiler>\n\n<blockquote>Tap wallet to reveal & copy.\nSend exactly " + plan.usdt + " USDT.\nAfter payment, send receipt screenshot here.</blockquote>", { inline_keyboard: [[{ text: "✅ I Have Paid - Send Receipt", callback_data: "sent_receipt_" + oid }], [{ text: "🆘 Support", url: "https://t.me/anointedhubbot" }], [{ text: "Back", callback_data: "plans" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("sent_receipt_")) {
        const oid = data.replace("sent_receipt_", "");
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>📸 Send Receipt Now</b>\n\nOrder: <code>" + oid + "</code>\n\n<blockquote>Send screenshot of your payment here.\nLoading will continue until admin verifies.</blockquote>", { inline_keyboard: [[{ text: "Back", callback_data: "back" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin" && admin) {
        const pending = Object.values(DB.orders).filter(o => o.status === "waiting_verify").length;
        await edit(chatId, mid, "<b>🔐 Admin Panel</b>\n\n👥 Users: " + Object.keys(DB.users).length + "\n📦 Total Orders: " + Object.keys(DB.orders).length + "\n⏳ Waiting Verify: " + pending, { inline_keyboard: [[{ text: "⏳ Pending Orders", callback_data: "admin_pending" }, { text: "📦 All Orders", callback_data: "admin_orders" }], [{ text: "📢 Broadcast", callback_data: "admin_broadcast" }], [{ text: "Back", callback_data: "back" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin_pending" && admin) {
        const list = Object.values(DB.orders).filter(o => o.status === "waiting_verify");
        if (list.length === 0) { await edit(chatId, mid, "<b>⏳ No Pending Orders</b>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] }); }
        else {
          let t = "<b>⏳ Pending Orders (" + list.length + ")</b>\n\n";
          list.forEach(o => { t += "<b>" + o.id + "</b> - " + o.plan + " - " + o.method + " - " + (DB.users[o.userId] ? DB.users[o.userId].username : o.userId) + "\n"; });
          let kb = list.slice(0, 5).map(o => [{ text: "✅ " + o.id + " Approve", callback_data: "approve_" + o.id }, { text: "❌ Reject", callback_data: "reject_" + o.id }]);
          kb.push([{ text: "Back", callback_data: "admin" }]);
          await edit(chatId, mid, t, { inline_keyboard: kb });
        }
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin_orders" && admin) {
        const list = Object.values(DB.orders).slice(-10).reverse();
        if (list.length === 0) { await edit(chatId, mid, "<b>📦 No Orders Yet</b>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] }); }
        else { let t = "<b>📦 All Orders</b>\n\n"; list.forEach(o => { t += "<b>" + o.id + "</b> - " + o.plan + " - " + o.status + "\n"; }); await edit(chatId, mid, t, { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] }); }
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin_broadcast" && admin) {
        DB.waitReceipt[userId] = "broadcast";
        await edit(chatId, mid, "<b>📢 Broadcast</b>\n\n<blockquote>Type message to send to all users now.</blockquote>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("approve_") && admin) {
        const oid = data.replace("approve_", "");
        const order = DB.orders[oid];
        if (!order) { await ans(q.id, "Order not found"); return res.status(200).send("ok"); }
        order.status = "approved";
        await edit(chatId, mid, "<b>✅ Order Approved</b>\n\nOrder: <code>" + oid + "</code>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] });
        await send(order.userId, "<b>✅ Payment Verified! Premium Delivered!</b>\n\nOrder: <code>" + oid + "</code>\nPlan: " + order.plan + "\n\n<blockquote>Your Telegram Premium is now active!\nGo to Settings > Telegram Premium to confirm.\n\nThank you for buying from PremiumNest 💎</blockquote>", { inline_keyboard: [[{ text: "⭐ Buy Again", callback_data: "buy" }], [{ text: "📢 Channel", url: "https://t.me/PremiumNestNG" }]] });
        await ans(q.id, "Approved");
        return res.status(200).send("ok");
      }

      if (data.startsWith("reject_") && admin) {
        const oid = data.replace("reject_", "");
        const order = DB.orders[oid];
        if (!order) { await ans(q.id, "Order not found"); return res.status(200).send("ok"); }
        order.status = "rejected";
        await edit(chatId, mid, "<b>❌ Order Rejected</b>\n\nOrder: <code>" + oid + "</code>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] });
        await send(order.userId, "<b>❌ Payment Not Confirmed</b>\n\nOrder: <code>" + oid + "</code>\n\n<blockquote>Your payment could not be verified.\nPlease contact support " + SUPPORT + " with your receipt.</blockquote>", { inline_keyboard: [[{ text: "🆘 Support", url: "https://t.me/anointedhubbot" }]] });
        await ans(q.id, "Rejected");
        return res.status(200).send("ok");
      }

      await ans(q.id);
    }

    return res.status(200).send("ok");
  } catch (e) {
    return res.status(200).send("ok");
  }
};
