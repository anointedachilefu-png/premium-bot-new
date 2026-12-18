let DB={users:{},waitReceipt:{},waitSupport:{},activity:[]};
const ADMIN_ID="6477524671";
const BOT_USER="PremiumNestNG_bot";
const BOT_NAME="𝖯𝖱𝖤𝖬𝖨𝖴𝖬𝖭𝖤𝖲𝖳";
const ACCOUNT={number:"6495685019",bank:"O"+"Pay",name:"ANOINTED ACHILEFU IFECHIDERE"};
const USDT_WALLET="UQA2ADwimq9OdPz9Lo_YTkYmj4zYvv8XMqaSXtLPyVdLGJmk";
const BACK={text:"🔙 𝖡𝖠𝖢𝖪",callback_data:"back"};
const ITEMS={
 p3:{label:"3 𝖬𝖮𝖭𝖳𝖧𝖲",naira:"₦26,000",usdt:"16 USDT"},
 p6:{label:"6 𝖬𝖮𝖭𝖳𝖧𝖲",naira:"₦42,000",usdt:"25 USDT"},
 p12:{label:"12 𝖬𝖮𝖭𝖳𝖧𝖲",naira:"₦68,000",usdt:"42 USDT"},
 s50:{label:"50 𝖲𝖳𝖠𝖱𝖲",naira:"₦2,500",usdt:"2 USDT"},
 s75:{label:"75 𝖲𝖳𝖠𝖱𝖲",naira:"₦3,300",usdt:"2.5 USDT"},
 s100:{label:"100 𝖲𝖳𝖠𝖱𝖲",naira:"₦4,000",usdt:"3 USDT"},
 s150:{label:"150 𝖲𝖳𝖠𝖱𝖲",naira:"₦5,500",usdt:"4 USDT"},
 s250:{label:"250 𝖲𝖳𝖠𝖱𝖲",naira:"₦8,500",usdt:"6 USDT"},
 s350:{label:"350 𝖲𝖳𝖠𝖱𝖲",naira:"₦11,500",usdt:"8 USDT"},
 s500:{label:"500 𝖲𝖳𝖠𝖱𝖲",naira:"₦15,500",usdt:"11 USDT"},
 s750:{label:"750 𝖲𝖳𝖠𝖱𝖲",naira:"₦22,500",usdt:"16 USDT"},
 s1000:{label:"1000 𝖲𝖳𝖠𝖱𝖲",naira:"₦28,500",usdt:"20 USDT"}
};
async function call(T,m,b){try{const r=await fetch("https://api.telegram.org/bot"+T+"/"+m,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});return await r.json()}catch(e){return{}}}
function log(t,uid,name,x){DB.activity.unshift({t,uid:String(uid),name:name||"",x:x||"",at:new Date().toISOString()});DB.activity=DB.activity.slice(0,300)}
function user(id,name){id=String(id);if(!DB.users[id])DB.users[id]={id,name:name||""};if(name)DB.users[id].name=name;return DB.users[id]}
function mainKb(){return{inline_keyboard:[
[{text:"💎 𝖯𝖱𝖤𝖬𝖨𝖴𝖬",callback_data:"premium"},{text:"⭐ 𝖲𝖳𝖠𝖱𝖲",callback_data:"stars"}],
[{text:"📖 𝖧𝖮𝖶 𝖳𝖮 𝖡𝖴𝖸",callback_data:"how"},{text:"🎧 𝖲𝖴𝖯𝖯𝖮𝖱𝖳",callback_data:"support"}]
]}}
function mainTxt(name){return "<b>💎 "+BOT_NAME+"</b> ✅\n\nHi "+name+" 👋\n\n<blockquote>Buy Telegram Premium and Stars fast, safe and cheap here 💎⭐</blockquote>"}
function howTxt(){return "<b>📖 𝖧𝖮𝖶 𝖳𝖮 𝖡𝖴𝖸</b>\n\n<blockquote>1. Choose Premium or Stars\n2. Choose your plan\n3. Choose NAIRA or USDT\n4. Make payment\n5. Send receipt here\n6. Wait for approval ✅</blockquote>"}
function premiumTxt(){return "<b>💎 𝖯𝖱𝖤𝖬𝖨𝖴𝖬</b>\n\n<blockquote>Choose Premium duration below 👇💎</blockquote>"}
function starsTxt(){return "<b>⭐ 𝖲𝖳𝖠𝖱𝖲</b>\n\n<blockquote>Choose Stars amount below 👇⭐</blockquote>"}
function supportTxt(){return "<b>🎧 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\n\n<blockquote>Type your problem here, we go reply you inside bot 🎧</blockquote>"}
function premiumKb(){return{inline_keyboard:[
[{text:"💎 3 𝖬𝖮𝖭𝖳𝖧𝖲",callback_data:"item_p3"},{text:"💎 6 𝖬𝖮𝖭𝖳𝖧𝖲",callback_data:"item_p6"}],
[{text:"💎 12 𝖬𝖮𝖭𝖳𝖧𝖲",callback_data:"item_p12"},BACK]
]}}
function starsKb(){return{inline_keyboard:[
[{text:"⭐ 50",callback_data:"item_s50"},{text:"⭐ 75",callback_data:"item_s75"}],
[{text:"⭐ 100",callback_data:"item_s100"},{text:"⭐ 150",callback_data:"item_s150"}],
[{text:"⭐ 250",callback_data:"item_s250"},{text:"⭐ 350",callback_data:"item_s350"}],
[{text:"⭐ 500",callback_data:"item_s500"},{text:"⭐ 750",callback_data:"item_s750"}],
[{text:"⭐ 1000",callback_data:"item_s1000"},BACK]
]}}
function methodKb(k){return{inline_keyboard:[
[{text:"🇳🇬 𝖭𝖠𝖨𝖱𝖠",callback_data:"pay_naira_"+k},{text:"💲 𝖴𝖲𝖣𝖳",callback_data:"pay_usdt_"+k}],
[BACK]
]}}
function methodTxt(item){return "<b>"+item.label+"</b>\n\n<blockquote>Choose payment method, NAIRA or USDT 👇</blockquote>"}
function nairaTxt(item){return "<b>💳 𝖯𝖠𝖸 𝖶𝖨𝖳𝖧 𝖭𝖠𝖨𝖱𝖠</b>\n\n<blockquote>"+item.label+"  •  "+item.naira+"\nPay to the account below 👇</blockquote>\n\nTap to reveal 👇\n<b>Account Number:</b> <tg-spoiler>"+ACCOUNT.number+"</tg-spoiler>\n<b>Bank:</b> <tg-spoiler>"+ACCOUNT.bank+"</tg-spoiler>\n<b>Account Name:</b> <tg-spoiler>"+ACCOUNT.name+"</tg-spoiler>\n\n<blockquote>Send receipt photo here after payment ✅</blockquote>"}
function usdtTxt(item){return "<b>💳 𝖯𝖠𝖸 𝖶𝖨𝖳𝖧 𝖴𝖲𝖣𝖳</b>\n\n<blockquote>"+item.label+"  •  "+item.usdt+"\nPay to the wallet below 👇</blockquote>\n\nTap to reveal 👇\n<b>USDT Wallet:</b>\n<tg-spoiler>"+USDT_WALLET+"</tg-spoiler>\n\n<blockquote>Send receipt photo here after payment ✅</blockquote>"}
async function setCommands(T){await call(T,"setMyCommands",{commands:[{command:"start",description:"💎 Start bot"},{command:"premium",description:"💎 Buy Premium"},{command:"stars",description:"⭐ Buy Stars"},{command:"support",description:"🎧 Support"}]})}
export default async function handler(req,res){
try{
 const T=process.env.BOT_TOKEN||"";
 if(req.method==="GET"){
  if(T)await call(T,"setWebhook",{url:"https://premium-bot-new.vercel.app/api/webhook",drop_pending_updates:false,allowed_updates:["message","callback_query"]});
  if(T)await setCommands(T);
  return res.status(200).json({ok:true,active:true,bot:BOT_USER,token:T?"FOUND":"MISSING"});
 }
 if(req.method!=="POST")return res.status(200).send("ok");
 const u=req.body||{};
 const send=(c,t,k)=>call(T,"sendMessage",{chat_id:c,text:t,parse_mode:"HTML",reply_markup:k});
 const edit=(c,m,t,k)=>call(T,"editMessageText",{chat_id:c,message_id:m,text:t,parse_mode:"HTML",reply_markup:k});
 const ans=id=>call(T,"answerCallbackQuery",{callback_query_id:id});
 const isAdmin=id=>String(id)===ADMIN_ID;
 if(u.callback_query)await ans(u.callback_query.id);
 if(u.message){
  const m=u.message,chatId=m.chat.id,uid=String(m.from.id),text=m.text||"",name=m.from.first_name||"Guest";
  user(uid,name);
  if(text==="/cancel"||text==="/menu"){delete DB.waitReceipt[uid];delete DB.waitSupport[uid];await send(chatId,mainTxt(name),mainKb());return res.status(200).send("ok")}
  if(isAdmin(uid)&&text==="/admin"){await send(chatId,"<b>🔐 𝖠𝖣𝖬𝖨𝖭</b>\n\n👥 Users: "+Object.keys(DB.users).length+"\n\n<code>/approve USER_ID</code>\n<code>/broadcast message</code>",{inline_keyboard:[[BACK]]});return res.status(200).send("ok")}
  if(isAdmin(uid)&&text.startsWith("/broadcast")){let msg=text.replace("/broadcast","").trim();for(const id of Object.keys(DB.users))await send(id,"<b>📢 𝖠𝖭𝖭𝖮𝖴𝖭𝖢𝖤𝖬𝖤𝖭𝖳</b>\n\n<blockquote>"+msg+"</blockquote>",mainKb());await send(chatId,"<b>✅ 𝖡𝖱𝖮𝖠𝖣𝖢𝖠𝖲𝖳 𝖲𝖤𝖭𝖳</b>");return res.status(200).send("ok")}
  if(isAdmin(uid)&&text.startsWith("/approve")){let id=text.split(" ")[1];await send(id,"<b>✅ 𝖯𝖠𝖸𝖬𝖤𝖭𝖳 𝖠𝖯𝖯𝖱𝖮𝖵𝖤𝖣</b>\n\n<blockquote>Your order don confirm. Activation go happen shortly ✅</blockquote>",mainKb());await send(chatId,"<b>✅ 𝖠𝖯𝖯𝖱𝖮𝖵𝖤𝖣 "+id+"</b>");return res.status(200).send("ok")}
  if(isAdmin(uid)&&text.startsWith("/reply")){let p=text.split(" "),id=p[1],msg=p.slice(2).join(" ");await send(id,"<b>🎧 𝖲𝖴𝖯𝖯𝖮𝖱𝖳 𝖱𝖤𝖯𝖫𝖸</b>\n\n<blockquote>"+msg+"</blockquote>",mainKb());await send(chatId,"<b>✅ 𝖱𝖤𝖯𝖫𝖨𝖤𝖣</b>");return res.status(200).send("ok")}
  if(DB.waitSupport[uid]&&(text||m.photo)){
   delete DB.waitSupport[uid];
   await send(chatId,"<b>✅ 𝖲𝖤𝖭𝖳</b>\n\n<blockquote>Wait for reply here inside bot 🎧</blockquote>",mainKb());
   if(m.photo)await call(T,"sendPhoto",{chat_id:ADMIN_ID,photo:m.photo[m.photo.length-1].file_id,caption:"<b>🎧 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\nFrom: "+name+" <code>"+uid+"</code>\n\n<code>/reply "+uid+" your message</code>",parse_mode:"HTML"});
   else await send(ADMIN_ID,"<b>🎧 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\nFrom: "+name+" <code>"+uid+"</code>\n\n<blockquote>"+text+"</blockquote>\n\n<code>/reply "+uid+" your message</code>");
   return res.status(200).send("ok");
  }
  if(DB.waitReceipt[uid]&&(m.photo||text)){
   let item=DB.waitReceipt[uid];delete DB.waitReceipt[uid];
   await send(chatId,"<b>✅ 𝖱𝖤𝖢𝖤𝖨𝖯𝖳 𝖱𝖤𝖢𝖤𝖨𝖵𝖤𝖣</b>\n\n<blockquote>"+item+"\nWait for approval here ✅</blockquote>",mainKb());
   if(m.photo)await call(T,"sendPhoto",{chat_id:ADMIN_ID,photo:m.photo[m.photo.length-1].file_id,caption:"<b>💳 𝖯𝖠𝖸𝖬𝖤𝖭𝖳</b>\n"+item+"\nFrom: "+name+" <code>"+uid+"</code>\n\n<code>/approve "+uid+"</code>",parse_mode:"HTML"});
   else await send(ADMIN_ID,"<b>💳 𝖯𝖠𝖸𝖬𝖤𝖭𝖳</b>\n"+item+"\nFrom: "+name+" <code>"+uid+"</code>\n\n<blockquote>"+text+"</blockquote>\n\n<code>/approve "+uid+"</code>");
   return res.status(200).send("ok");
  }
  if(text.startsWith("/start")){setCommands(T);log("start",uid,name);await send(chatId,mainTxt(name),mainKb());return res.status(200).send("ok")}
  if(text==="/premium"){await send(chatId,premiumTxt(),premiumKb());return res.status(200).send("ok")}
  if(text==="/stars"){await send(chatId,starsTxt(),starsKb());return res.status(200).send("ok")}
  if(text==="/support"){DB.waitSupport[uid]=true;await send(chatId,supportTxt(),{inline_keyboard:[[BACK]]});return res.status(200).send("ok")}
  if(text&&!text.startsWith("/")){await send(chatId,mainTxt(name),mainKb());return res.status(200).send("ok")}
 }
 if(u.callback_query){
  const q=u.callback_query,chatId=q.message.chat.id,uid=String(q.from.id),data=q.data,mid=q.message.message_id,name=q.from.first_name||"Guest";
  user(uid,name);
  if(data==="back"){delete DB.waitReceipt[uid];delete DB.waitSupport[uid];await edit(chatId,mid,mainTxt(name),mainKb());return res.status(200).send("ok")}
  if(data==="how"){await edit(chatId,mid,howTxt(),{inline_keyboard:[[BACK]]});return res.status(200).send("ok")}
  if(data==="premium"){await edit(chatId,mid,premiumTxt(),premiumKb());return res.status(200).send("ok")}
  if(data==="stars"){await edit(chatId,mid,starsTxt(),starsKb());return res.status(200).send("ok")}
  if(data==="support"){DB.waitSupport[uid]=true;await edit(chatId,mid,supportTxt(),{inline_keyboard:[[BACK]]});return res.status(200).send("ok")}
  if(data.startsWith("item_")){
   let k=data.replace("item_",""),item=ITEMS[k];
   if(item)await edit(chatId,mid,methodTxt(item),methodKb(k));
   return res.status(200).send("ok");
  }
  if(data.startsWith("pay_naira_")){
   let k=data.replace("pay_naira_",""),item=ITEMS[k];
   if(item){DB.waitReceipt[uid]=item.label+" "+item.naira+" NAIRA";await edit(chatId,mid,nairaTxt(item),{inline_keyboard:[[BACK]]})}
   return res.status(200).send("ok");
  }
  if(data.startsWith("pay_usdt_")){
   let k=data.replace("pay_usdt_",""),item=ITEMS[k];
   if(item){DB.waitReceipt[uid]=item.label+" "+item.usdt+" USDT";await edit(chatId,mid,usdtTxt(item),{inline_keyboard:[[BACK]]})}
   return res.status(200).send("ok");
  }
 }
 return res.status(200).send("ok");
}catch(e){return res.status(200).send("ok")}
}
