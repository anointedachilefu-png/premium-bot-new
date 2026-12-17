let DB = {
  users: {},
  orders: {},
  pendingPlan: {},
  waitReceipt: {},
  waitSupport: {},
  supportReplyTo: {},
  orderId: 0
};

const ADMIN_ID = "6477524671";
const BOT_USERNAME = "PremiumNestNG_bot";

const PLANS = {
  "3m": { name: "3 Months Premium", naira: 26000, usdt: 16, label: "3 Months - ₦26,000 / 16 USDT" },
  "6m": { name: "6 Months Premium", naira: 42000, usdt: 25, label: "6 Months - ₦42,000 / 25 USDT" },
  "12m": { name: "12 Months Premium", naira: 68000, usdt: 42, label: "12 Months - ₦68,000 / 42 USDT" }
};

const STAR_PLANS = {
  "s50": { name: "50 Stars", naira: 3000, usdt: 2, label: "50 Stars - ₦3,000 / 2 USDT" },
  "s100": { name: "100 Stars", naira: 6000, usdt: 4, label: "100 Stars - ₦6,000 / 4 USDT" },
  "s250": { name: "250 Stars", naira: 15000, usdt: 10, label: "250 Stars - ₦15,000 / 10 USDT" },
  "s500": { name: "500 Stars", naira: 30000, usdt: 20, label: "500 Stars - ₦30,000 / 20 USDT" },
  "s1000": { name: "1000 Stars", naira: 60000, usdt: 40, label: "1000 Stars - ₦60,000 / 40 USDT" }
};

const NAIRA_BANK = "OPay";
const NAIRA_NUMBER = "6495685019";
const NAIRA_NAME = "ANOINTED ACHILEFU IFECHIDERE";
const USDT_WALLET = "UQA2ADwimq9OdPz9Lo_YTkYmj4zYvv8XMqaSXtLPyVdLGJmk";

function kbMain(isAdmin) {
  let kb = [
    [{ text: "⭐ Get Premium", callback_data: "buy" }, { text: "💎 Plans", callback_data: "plans" }],
    [{ text: "⭐ Buy Stars", callback_data: "stars" }, { text: "📦 My Orders", callback_data: "my_orders" }],
    [{ text: "🆘 Support", callback_data: "support" }, { text: "❓ How To Buy", callback_data: "howto" }],
    [{ text: "📢 Channel", url: "https://t.me/PremiumNestNG" }]
  ];
  return { inline_keyboard: kb };
}

function txtMain(name) {
  return "<b>💎 PremiumNest</b>\n\nHi " + name + " 👋\n\nGet <b>Telegram Premium</b> & <b>Telegram Stars</b> fast, cheap & safe.\n\n<b>✅ Instant Delivery After Payment Verified</b>\n<b>✅ 100% Real Premium & Stars</b>\n<b>✅ 24/7 Support Inside Bot</b>\n\n<blockquote>Tap <b>⭐ Get Premium</b> or <b>⭐ Buy Stars</b> to start.</blockquote>";
}

function kbPlans() {
  return {
    inline_keyboard: [
      [{ text: "💎 3 Months - ₦26,000", callback_data: "plan_3m" }],
      [{ text: "💎 6 Months - ₦42,000", callback_data: "plan_6m" }],
      [{ text: "💎 12 Months - ₦68,000", callback_data: "plan_12m" }],
      [{ text: "⭐ Buy Stars", callback_data: "stars" }],
      [{ text: "Back", callback_data: "back" }]
    ]
  };
}

function kbStars() {
  return {
    inline_keyboard: [
      [{ text: "⭐ 50 Stars - ₦3,000", callback_data: "star_s50" }],
      [{ text: "⭐ 100 Stars - ₦6,000", callback_data: "star_s100" }],
      [{ text: "⭐ 250 Stars - ₦15,000", callback_data: "star_s250" }],
      [{ text: "⭐ 500 Stars - ₦30,000", callback_data: "star_s500" }],
      [{ text: "⭐ 1000 Stars - ₦60,000", callback_data: "star_s1000" }],
      [{ text: "Back", callback_data: "back" }]
    ]
  };
}

function kbPay(planKey, isStar) {
  let prefix = isStar ? "pay_star_naira_" : "pay_naira_";
  let prefix2 = isStar ? "pay_star_usdt_" : "pay_usdt_";
  return {
    inline_keyboard: [
      [{ text: "🇳🇬 Pay with Naira", callback_data: prefix + planKey }],
      [{ text: "💵 Pay with USDT", callback_data: prefix2 + planKey }],
      [{ text: "Back", callback_data: isStar ? "stars" : "plans" }]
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

    function newOrder(userId, planKey, method, isStar) {
      DB.orderId++;
      const oid = "ORD" + DB.orderId;
      const plan = isStar ? STAR_PLANS[planKey] : PLANS[planKey];
      DB.orders[oid] = { id: oid, userId: userId, plan: plan.name, planKey: planKey, naira: plan.naira, usdt: plan.usdt, method: method, status: "waiting_payment", time: Date.now(), type: isStar ? "Stars" : "Premium" };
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

      if (text.startsWith("/reply") && isAdmin(userId)) {
        const parts = text.split(" ");
        const targetId = parts[1];
        const replyMsg = parts.slice(2).join(" ");
        if (targetId && replyMsg) {
          await send(targetId, "<b>💬 Support Reply</b>\n\n<blockquote>" + replyMsg + "</blockquote>", { inline_keyboard: [[{ text: "🆘 Reply Again", callback_data: "support" }], [{ text: "Back", callback_data: "back" }]] });
          await send(chatId, "<b>✅ Reply Sent To " + targetId + "</b>", kbMain(true));
        } else {
          await send(chatId, "<b>How to reply:</b>\n<code>/reply USER_ID your message</code>\n\nExample:\n<code>/reply 123456789 Your Premium is ready</code>", kbMain(true));
        }
        return res.status(200).send("ok");
      }

      if (DB.waitSupport[userId] && text && !text.startsWith("/")) {
        DB.waitSupport[userId] = false;
        await send(chatId, "<b>✅ Message Sent To Support!</b>\n\n<blockquote>Admin will reply you here inside this bot. Wait a little.</blockquote>", { inline_keyboard: [[{ text: "🆘 Send Another", callback_data: "support" }], [{ text: "Back", callback_data: "back" }]] });
        await send(ADMIN_ID, "<b>🆘 NEW SUPPORT MESSAGE</b>\n\nFrom: " + uname + " ( <code>" + userId + "</code> )\n\n<blockquote>" + text + "</blockquote>\n\n<b>To reply, type:</b>\n<code>/reply " + userId + " your message here</code>", { inline_keyboard: [[{ text: "💬 Reply - Tap To Copy", callback_data: "copy_reply_" + userId }]] });
        return res.status(200).send("ok");
      }

      if (DB.waitReceipt[userId] && m.photo) {
        const oid = DB.waitReceipt[userId];
        DB.waitReceipt[userId] = null;
        const order = DB.orders[oid];
        if (order) {
          order.status = "waiting_verify";
          order.receipt = m.photo[m.photo.length - 1].file_id;
          await send(chatId, "<b>⏳ Receipt Received!</b>\n\nOrder: <code>" + oid + "</code>\nItem: " + order.plan + "\n\n<blockquote>Loading... Please wait while admin verifies your payment.\nDo NOT send again. You will get it immediately after admin approves.</blockquote>", { inline_keyboard: [[{ text: "📦 My Orders", callback_data: "my_orders" }], [{ text: "🆘 Support", callback_data: "support" }]] });
          await call(TOKEN, "sendPhoto", { chat_id: ADMIN_ID, photo: order.receipt, caption: "<b>🔔 NEW ORDER - VERIFY NOW</b>\n\nOrder: <code>" + oid + "</code>\nType: " + order.type + "\nBuyer: " + uname + " ( <code>" + userId + "</code> )\nItem: " + order.plan + "\nMethod: " + order.method + "\nAmount: " + (order.method === "Naira" ? "₦" + order.naira.toLocaleString() : order.usdt + " USDT"), parse_mode: "HTML", reply_markup: { inline_keyboard: [[{ text: "✅ Approve", callback_data: "approve_" + oid }, { text: "❌ Reject", callback_data: "reject_" + oid }]] } });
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
          await send(chatId, "<b>⏳ Received!</b>\n\nOrder: <code>" + oid + "</code>\n\n<blockquote>Loading... Admin will verify now.</blockquote>", { inline_keyboard: [[{ text: "📦 My Orders", callback_data: "my_orders" }], [{ text: "🆘 Support", callback_data: "support" }]] });
          await send(ADMIN_ID, "<b>🔔 NEW ORDER - VERIFY</b>\n\nOrder: <code>" + oid + "</code>\nType: " + order.type + "\nBuyer: " + uname + " ( <code>" + userId + "</code> )\nItem: " + order.plan + "\nMethod: " + order.method + "\nNote: " + text, { inline_keyboard: [[{ text: "✅ Approve", callback_data: "approve_" + oid }, { text: "❌ Reject", callback_data: "reject_" + oid }]] });
        }
        return res.status(200).send("ok");
      }

      if (text === "/start" || text === "/menu") { await send(chatId, txtMain(name), kbMain(isAdmin(userId))); return res.status(200).send("ok"); }
      if (text === "/plans") { await send(chatId, "<b>💎 Choose Premium Plan</b>\n\n<b>3 Months:</b> ₦26,000 / 16 USDT\n<b>6 Months:</b> ₦42,000 / 25 USDT\n<b>12 Months:</b> ₦68,000 / 42 USDT", kbPlans()); return res.status(200).send("ok"); }
      if (text === "/stars") { await send(chatId, "<b>⭐ Buy Telegram Stars</b>\n\n<b>50 Stars:</b> ₦3,000 / 2 USDT\n<b>100 Stars:</b> ₦6,000 / 4 USDT\n<b>250 Stars:</b> ₦15,000 / 10 USDT\n<b>500 Stars:</b> ₦30,000 / 20 USDT\n<b>1000 Stars:</b> ₦60,000 / 40 USDT", kbStars()); return res.status(200).send("ok"); }
      if (text === "/support") { DB.waitSupport[userId] = true; await send(chatId, "<b>🆘 Support - Inside Bot</b>\n\n<blockquote>Type your message now. Admin will reply you here inside this bot.</blockquote>", { inline_keyboard: [[{ text: "Back", callback_data: "back" }]] }); return res.status(200).send("ok"); }
      if (text === "/orders") {
        const list = Object.values(DB.orders).filter(o => String(o.userId) === String(userId));
        if (list.length === 0) { await send(chatId, "<b>📦 No Orders Yet</b>", kbMain(isAdmin(userId))); }
        else { let t = "<b>📦 My Orders</b>\n\n"; list.slice(-5).reverse().forEach(o => { t += "<b>" + o.id + "</b> - " + o.plan + " - " + o.status + "\n"; }); await send(chatId, t, kbMain(isAdmin(userId))); }
        return res.status(200).send("ok");
      }
      if (text === "/admin" && isAdmin(userId)) {
        const pending = Object.values(DB.orders).filter(o => o.status === "waiting_verify").length;
        await send(chatId, "<b>🔐 Admin Panel</b>\n\n👥 Users: " + Object.keys(DB.users).length + "\n📦 Total Orders: " + Object.keys(DB.orders).length + "\n⏳ Waiting Verify: " + pending + "\n\n<b>To reply support, type:</b>\n<code>/reply USER_ID message</code>", { inline_keyboard: [[{ text: "⏳ Pending Orders", callback_data: "admin_pending" }, { text: "📦 All Orders", callback_data: "admin_orders" }], [{ text: "📢 Broadcast", callback_data: "admin_broadcast" }], [{ text: "Back", callback_data: "back" }]] });
        return res.status(200).send("ok");
      }
      if (text === "/help") { await send(chatId, "<b>How To Buy</b>\n\n1. Tap ⭐ Get Premium or ⭐ Buy Stars\n2. Choose Plan\n3. Pay with Naira or USDT\n4. Send receipt screenshot\n5. Admin verifies → You get it\n\nSupport is inside this bot - tap 🆘 Support", kbMain(isAdmin(userId))); return res.status(200).send("ok"); }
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
      if (data === "support") { DB.waitSupport[userId] = true; await edit(chatId, mid, "<b>🆘 Support - Inside Bot</b>\n\n<blockquote>Type your message now. Admin will reply you here inside this bot. No need to go outside.</blockquote>", { inline_keyboard: [[{ text: "Back", callback_data: "back" }]] }); await ans(q.id); return res.status(200).send("ok"); }
      if (data.startsWith("copy_reply_")) { const tid = data.replace("copy_reply_", ""); await edit(chatId, mid, "<b>To reply, copy this:</b>\n<code>/reply " + tid + " </code>\n\nType your message after it and send.", { inline_keyboard: [[{ text: "Back", callback_data: "back" }]] }); await ans(q.id); return res.status(200).send("ok"); }
      if (data === "buy" || data === "plans") { await edit(chatId, mid, "<b>💎 Choose Premium Plan</b>\n\n<b>3 Months:</b> ₦26,000 / 16 USDT\n<b>6 Months:</b> ₦42,000 / 25 USDT\n<b>12 Months:</b> ₦68,000 / 42 USDT\n\n<blockquote>All plans are real Telegram Premium.</blockquote>", kbPlans()); await ans(q.id); return res.status(200).send("ok"); }
      if (data === "stars") { await edit(chatId, mid, "<b>⭐ Buy Telegram Stars</b>\n\n<b>50 Stars:</b> ₦3,000 / 2 USDT\n<b>100 Stars:</b> ₦6,000 / 4 USDT\n<b>250 Stars:</b> ₦15,000 / 10 USDT\n<b>500 Stars:</b> ₦30,000 / 20 USDT\n<b>1000 Stars:</b> ₦60,000 / 40 USDT\n\n<blockquote>Stars are sent to your account after payment verified.</blockquote>", kbStars()); await ans(q.id); return res.status(200).send("ok"); }
      if (data === "howto") { await edit(chatId, mid, "<b>How To Buy</b>\n\n1. Tap ⭐ Get Premium or ⭐ Buy Stars\n2. Choose Plan\n3. Pay with Naira or USDT\n4. Send receipt screenshot\n5. Admin verifies → You get it\n\nSupport is inside this bot.", { inline_keyboard: [[{ text: "⭐ Get Premium", callback_data: "buy" }], [{ text: "⭐ Buy Stars", callback_data: "stars" }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "back" }]] }); await ans(q.id); return res.status(200).send("ok"); }

      if (data === "my_orders") {
        const list = Object.values(DB.orders).filter(o => String(o.userId) === String(userId));
        if (list.length === 0) { await edit(chatId, mid, "<b>📦 No Orders Yet</b>\n\nTap ⭐ Get Premium to buy.", { inline_keyboard: [[{ text: "⭐ Get Premium", callback_data: "buy" }], [{ text: "⭐ Buy Stars", callback_data: "stars" }], [{ text: "Back", callback_data: "back" }]] }); }
        else {
          let t = "<b>📦 My Orders</b>\n\n";
          list.slice(-5).reverse().forEach(o => { let st = o.status === "approved" ? "✅ Delivered" : o.status === "rejected" ? "❌ Rejected" : o.status === "waiting_verify" ? "⏳ Verifying..." : "⏳ Waiting Payment"; t += "<b>" + o.id + "</b> - " + o.plan + " - " + st + "\n"; });
          await edit(chatId, mid, t, { inline_keyboard: [[{ text: "⭐ Buy Again", callback_data: "buy" }], [{ text: "⭐ Buy Stars", callback_data: "stars" }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "back" }]] });
        }
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("plan_")) {
        const planKey = data.replace("plan_", "");
        const plan = PLANS[planKey];
        if (!plan) { await ans(q.id); return res.status(200).send("ok"); }
        DB.pendingPlan[userId] = planKey;
        await edit(chatId, mid, "<b>💎 " + plan.label + "</b>\n\n<blockquote>Choose payment method:</blockquote>", kbPay(planKey, false));
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("star_")) {
        const planKey = data.replace("star_", "");
        const plan = STAR_PLANS[planKey];
        if (!plan) { await ans(q.id); return res.status(200).send("ok"); }
        DB.pendingPlan[userId] = planKey;
        await edit(chatId, mid, "<b>⭐ " + plan.label + "</b>\n\n<blockquote>Choose payment method:</blockquote>", kbPay(planKey, true));
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("pay_naira_")) {
        const planKey = data.replace("pay_naira_", "");
        const plan = PLANS[planKey];
        const oid = newOrder(userId, planKey, "Naira", false);
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>🇳🇬 Pay with Naira</b>\n\nOrder: <code>" + oid + "</code>\nItem: " + plan.name + "\nAmount: <b>₦" + plan.naira.toLocaleString() + "</b>\n\n<b>Send money to:</b>\nBank Name: <code>" + NAIRA_BANK + "</code>\nAccount Number: <tg-spoiler><code>" + NAIRA_NUMBER + "</code></tg-spoiler>\nAccount Name: <code>" + NAIRA_NAME + "</code>\n\n<blockquote>Tap account number to reveal & copy.\nAfter payment, send receipt screenshot here.</blockquote>\n\n<i>⏳ Loading will continue until admin verifies.</i>", { inline_keyboard: [[{ text: "✅ I Have Paid - Send Receipt", callback_data: "sent_receipt_" + oid }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "plans" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("pay_usdt_")) {
        const planKey = data.replace("pay_usdt_", "");
        const plan = PLANS[planKey];
        const oid = newOrder(userId, planKey, "USDT", false);
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>💵 Pay with USDT</b>\n\nOrder: <code>" + oid + "</code>\nItem: " + plan.name + "\nAmount: <b>" + plan.usdt + " USDT</b> (TON Network)\n\n<b>Send USDT to:</b>\nWallet: <tg-spoiler><code>" + USDT_WALLET + "</code></tg-spoiler>\n\n<blockquote>Tap wallet to reveal & copy.\nSend exactly " + plan.usdt + " USDT.\nAfter payment, send receipt screenshot here.</blockquote>", { inline_keyboard: [[{ text: "✅ I Have Paid - Send Receipt", callback_data: "sent_receipt_" + oid }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "plans" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("pay_star_naira_")) {
        const planKey = data.replace("pay_star_naira_", "");
        const plan = STAR_PLANS[planKey];
        const oid = newOrder(userId, planKey, "Naira", true);
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>🇳🇬 Pay with Naira - Stars</b>\n\nOrder: <code>" + oid + "</code>\nItem: " + plan.name + "\nAmount: <b>₦" + plan.naira.toLocaleString() + "</b>\n\n<b>Send money to:</b>\nBank Name: <code>" + NAIRA_BANK + "</code>\nAccount Number: <tg-spoiler><code>" + NAIRA_NUMBER + "</code></tg-spoiler>\nAccount Name: <code>" + NAIRA_NAME + "</code>\n\n<blockquote>Tap account number to reveal & copy.\nAfter payment, send receipt screenshot here.</blockquote>\n\n<i>⏳ Loading will continue until admin verifies.</i>", { inline_keyboard: [[{ text: "✅ I Have Paid - Send Receipt", callback_data: "sent_receipt_" + oid }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "stars" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("pay_star_usdt_")) {
        const planKey = data.replace("pay_star_usdt_", "");
        const plan = STAR_PLANS[planKey];
        const oid = newOrder(userId, planKey, "USDT", true);
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>💵 Pay with USDT - Stars</b>\n\nOrder: <code>" + oid + "</code>\nItem: " + plan.name + "\nAmount: <b>" + plan.usdt + " USDT</b> (TON Network)\n\n<b>Send USDT to:</b>\nWallet: <tg-spoiler><code>" + USDT_WALLET + "</code></tg-spoiler>\n\n<blockquote>Tap wallet to reveal & copy.\nSend exactly " + plan.usdt + " USDT.\nAfter payment, send receipt screenshot here.</blockquote>", { inline_keyboard: [[{ text: "✅ I Have Paid - Send Receipt", callback_data: "sent_receipt_" + oid }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "stars" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data.startsWith("sent_receipt_")) {
        const oid = data.replace("sent_receipt_", "");
        DB.waitReceipt[userId] = oid;
        await edit(chatId, mid, "<b>📸 Send Receipt Now</b>\n\nOrder: <code>" + oid + "</code>\n\n<blockquote>Send screenshot of your payment here.\nLoading will continue until admin verifies.</blockquote>", { inline_keyboard: [[{ text: "🆘 Support", callback_data: "support" }], [{ text: "Back", callback_data: "back" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin" && admin) {
        const pending = Object.values(DB.orders).filter(o => o.status === "waiting_verify").length;
        await edit(chatId, mid, "<b>🔐 Admin Panel</b>\n\n👥 Users: " + Object.keys(DB.users).length + "\n📦 Total Orders: " + Object.keys(DB.orders).length + "\n⏳ Waiting Verify: " + pending + "\n\n<b>To reply support, type:</b>\n<code>/reply USER_ID message</code>", { inline_keyboard: [[{ text: "⏳ Pending Orders", callback_data: "admin_pending" }, { text: "📦 All Orders", callback_data: "admin_orders" }], [{ text: "📢 Broadcast", callback_data: "admin_broadcast" }], [{ text: "Back", callback_data: "back" }]] });
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin_pending" && admin) {
        const list = Object.values(DB.orders).filter(o => o.status === "waiting_verify");
        if (list.length === 0) { await edit(chatId, mid, "<b>⏳ No Pending Orders</b>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] }); }
        else {
          let t = "<b>⏳ Pending Orders (" + list.length + ")</b>\n\n";
          list.forEach(o => { t += "<b>" + o.id + "</b> - " + o.type + " - " + o.plan + " - " + o.method + " - " + (DB.users[o.userId] ? DB.users[o.userId].username : o.userId) + "\n"; });
          let kb = list.slice(0, 5).map(o => [{ text: "✅ " + o.id + " Approve", callback_data: "approve_" + o.id }, { text: "❌ Reject", callback_data: "reject_" + o.id }]);
          kb.push([{ text: "Back", callback_data: "admin" }]);
          await edit(chatId, mid, t, { inline_keyboard: kb });
        }
        await ans(q.id); return res.status(200).send("ok");
      }

      if (data === "admin_orders" && admin) {
        const list = Object.values(DB.orders).slice(-10).reverse();
        if (list.length === 0) { await edit(chatId, mid, "<b>📦 No Orders Yet</b>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] }); }
        else { let t = "<b>📦 All Orders</b>\n\n"; list.forEach(o => { t += "<b>" + o.id + "</b> - " + o.type + " - " + o.plan + " - " + o.status + "\n"; }); await edit(chatId, mid, t, { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] }); }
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
        let msg = order.type === "Stars" ? "<b>✅ Payment Verified! Stars Delivered!</b>\n\nOrder: <code>" + oid + "</code>\nStars: " + order.plan + "\n\n<blockquote>Your Telegram Stars have been sent!\nCheck your Stars balance in Settings.\n\nThank you for buying from PremiumNest ⭐</blockquote>" : "<b>✅ Payment Verified! Premium Delivered!</b>\n\nOrder: <code>" + oid + "</code>\nPlan: " + order.plan + "\n\n<blockquote>Your Telegram Premium is now active!\nGo to Settings > Telegram Premium to confirm.\n\nThank you for buying from PremiumNest 💎</blockquote>";
        await send(order.userId, msg, { inline_keyboard: [[{ text: "⭐ Buy Again", callback_data: "buy" }], [{ text: "⭐ Buy Stars", callback_data: "stars" }], [{ text: "🆘 Support", callback_data: "support" }], [{ text: "📢 Channel", url: "https://t.me/PremiumNestNG" }]] });
        await ans(q.id, "Approved");
        return res.status(200).send("ok");
      }

      if (data.startsWith("reject_") && admin) {
        const oid = data.replace("reject_", "");
        const order = DB.orders[oid];
        if (!order) { await ans(q.id, "Order not found"); return res.status(200).send("ok"); }
        order.status = "rejected";
        await edit(chatId, mid, "<b>❌ Order Rejected</b>\n\nOrder: <code>" + oid + "</code>", { inline_keyboard: [[{ text: "Back", callback_data: "admin" }]] });
        await send(order.userId, "<b>❌ Payment Not Confirmed</b>\n\nOrder: <code>" + oid + "</code>\n\n<blockquote>Your payment could not be verified.\nTap 🆘 Support inside this bot and send your receipt again.</blockquote>", { inline_keyboard: [[{ text: "🆘 Support", callback_data: "support" }], [{ text: "⭐ Buy Again", callback_data: "buy" }]] });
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
