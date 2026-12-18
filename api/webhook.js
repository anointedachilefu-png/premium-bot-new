let DB={users:{},waitReceipt:{},waitSupport:{},activity:[]};
const ADMIN_ID="6477524671";
const BOT_USER="PremiumNestNG_bot";
const BOT_NAME="𝖯𝖱𝖤𝖬𝖨𝖴𝖬𝖭𝖤𝖲𝖳";
const DESC="💎 Buy Telegram Premium and Stars, fast and safe. Pay, send receipt, get activated.";
const ACCOUNT={number:"6495685019",bank:"O"+"Pay",name:"ANOINTED ACHILEFU IFECHIDERE"};
const USDT="UQA2ADwimq9OdPz9Lo_YTkYmj4zYvv8XMqaSXtLPyVdLGJmk";
const BACK={text:"🔙 𝖡𝖠𝖢𝖪",callback_data:"back"};
const PREMIUM={
 p3:{label:"3 𝖬𝖮𝖭𝖳𝖧𝖲",price:"₦26,000",usdt:"16 USDT"},
 p6:{label:"6 𝖬𝖮𝖭𝖳𝖧𝖲",price:"₦42,000",usdt:"25 USDT"},
 p12:{label:"12 𝖬𝖮𝖭𝖳𝖧𝖲",price:"₦68,000",usdt:"42 USDT"}
};
const STARS={
 s50:{label:"50 𝖲𝖳𝖠𝖱𝖲",price:"₦2,500"},
 s75:{label:"75 𝖲𝖳𝖠𝖱𝖲",price:"₦3,300"},
 s100:{label:"100 𝖲𝖳𝖠𝖱𝖲",price:"₦4,000"},
 s150:{label:"150 𝖲𝖳𝖠𝖱𝖲",price:"₦5,500"},
 s250:{label:"250 𝖲𝖳𝖠𝖱𝖲",price:"₦8,500"},
 s350:{label:"350 𝖲𝖳𝖠𝖱𝖲",price:"₦11,500"},
 s500:{label:"500 𝖲𝖳𝖠𝖱𝖲",price:"₦15,500"},
 s750:{label:"750 𝖲𝖳𝖠𝖱𝖲",price:"₦22,500"},
 s1000:{label:"1000 𝖲𝖳𝖠𝖱𝖲",price:"₦28,500"}
};
async function call(T,m,b){try{const r=await fetch("https://api.telegram.org/bot"+T+"/"+m,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});return await r.json()}catch(e){return{}}}
function log(t,uid,name,x){DB.activity.unshift({t,uid:String(uid),name:name||"",x:x||"",at:new Date().toISOString()});DB.activity=DB.activity.slice(0,300)}
function user(id,name){id=String(id);if(!DB.users[id])DB.users[id]={id,name:name||""};if(name)DB.users[id].name=name;return DB.users[id]}
function accountTxt(){return "Tap to reveal 👇\n<b>Account Number:</b> <tg-spoiler>"+ACCOUNT.number+"</tg-spoiler>\n<b>Bank:</b> <tg-spoiler>"+ACCOUNT.bank+"</tg-spoiler>\n<b>Account Name:</b> <tg-spoiler>"+ACCOUNT.name+"</tg-spoiler>\n\n<b>USDT Wallet:</b>\n<tg-spoiler>"+USDT+"</tg-spoiler>"}
function mainKb(){return{inline_keyboard:[
[{text:"💎 𝖡𝖴𝖸 𝖯𝖱𝖤𝖬𝖨𝖴𝖬",callback_data:"premium"},{text:"⭐ 𝖡𝖴𝖸 𝖲𝖳𝖠𝖱𝖲",callback_data:"stars"}],
[{text:"🛟 𝖲𝖴𝖯𝖯𝖮𝖱𝖳",callback_data:"support"}]
]}}
function mainTxt(name){return "<b>💎 "+BOT_NAME+"</b> ✅\n\nHi "+name+" 👋\n\n<blockquote>"+DESC+"</blockquote>\n\n<b>𝖢𝗁𝗈𝗈𝗌𝖾 𝗐𝖾𝗍𝗂𝗇 𝗒𝗈𝗎 𝗐𝖺𝗇𝗍 👇</b>"}
function premiumKb(){return{inline_keyboard:[
[{text:"💎 3 𝖬𝖮𝖭𝖳𝖧𝖲",callback_data:"buy_p3"}],
[{text:"💎 6 𝖬𝖮𝖭𝖳𝖧𝖲",callback_data:"buy_p6"}],
[{text:"💎 12 𝖬𝖮𝖭𝖳𝖧𝖲",callback_data:"buy_p12"}],
[BACK]
]}}
function starsKb(){return{inline_keyboard:[
[{text:"⭐ 50 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s50"},{text:"⭐ 75 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s75"}],
[{text:"⭐ 100 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s100"},{text:"⭐ 150 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s150"}],
[{text:"⭐ 250 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s250"},{text:"⭐ 350 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s350"}],
[{text:"⭐ 500 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s500"},{text:"⭐ 750 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s750"}],
[{text:"⭐ 1000 𝖲𝖳𝖠𝖱𝖲",callback_data:"buy_s1000"}],
[BACK]
]}}
function payTxt(item){return "<b>💳 𝖯𝖠𝖸𝖬𝖤𝖭𝖳</b>\n\n<blockquote>"+item.label+"\nPrice: "+item.price+(item.usdt?"\nOr: "+item.usdt:"")+"</blockquote>\n\n"+accountTxt()+"\n\n<blockquote>After payment, send receipt photo here.\nWait for approval, no send money twice.</blockquote>"}
async function setCommands(T){await call(T,"setMyCommands",{commands:[{command:"start",description:"💎 Start bot"},{command:"premium",description:"💎 Buy Premium"},{command:"stars",description:"⭐ Buy Stars"},{command:"support",description:"🛟 Support"}]})}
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
  if(isAdmin(uid)&&text.startsWith("/approve")){let id=text.split(" ")[1];await send(id,"<b>✅ 𝖯𝖠𝖸𝖬𝖤𝖭𝖳 𝖠𝖯𝖯𝖱𝖮𝖵𝖤𝖣</b>\n\n<blockquote>Your order don confirm. Activation go happen shortly, stay here.</blockquote>",mainKb());await send(chatId,"<b>✅ 𝖠𝖯𝖯𝖱𝖮𝖵𝖤𝖣 "+id+"</b>");log("approved",id,"");return res.status(200).send("ok")}
  if(isAdmin(uid)&&text.startsWith("/reply")){let p=text.split(" "),id=p[1],msg=p.slice(2).join(" ");await send(id,"<b>🛟 𝖲𝖴𝖯𝖯𝖮𝖱𝖳 𝖱𝖤𝖯𝖫𝖸</b>\n\n<blockquote>"+msg+"</blockquote>",mainKb());await send(chatId,"<b>✅ 𝖱𝖤𝖯𝖫𝖨𝖤𝖣</b>");return res.status(200).send("ok")}
  if(DB.waitSupport[uid]&&(text||m.photo)){
   delete DB.waitSupport[uid];log("support",uid,name,text);
   await send(chatId,"<b>✅ 𝖲𝖴𝖯𝖯𝖮𝖱𝖳 𝖬𝖤𝖲𝖲𝖠𝖦𝖤 𝖲𝖤𝖭𝖳</b>\n\n<blockquote>Wait for reply here inside bot.</blockquote>",mainKb());
   if(m.photo)await call(T,"sendPhoto",{chat_id:ADMIN_ID,photo:m.photo[m.photo.length-1].file_id,caption:"<b>🛟 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\nFrom: "+name+" <code>"+uid+"</code>\n\n<code>/reply "+uid+" your message</code>",parse_mode:"HTML"});
   else await send(ADMIN_ID,"<b>🛟 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\nFrom: "+name+" <code>"+uid+"</code>\n\n<blockquote>"+text+"</blockquote>\n\n<code>/reply "+uid+" your message</code>");
   return res.status(200).send("ok");
  }
  if(DB.waitReceipt[uid]&&(m.photo||text)){
   let item=DB.waitReceipt[uid];delete DB.waitReceipt[uid];log("receipt",uid,name,item);
   await send(chatId,"<b>✅ 𝖱𝖤𝖢𝖤𝖨𝖯𝖳 𝖱𝖤𝖢𝖤𝖨𝖵𝖤𝖣</b>\n\n<blockquote>"+item+"\nWait for approval here.</blockquote>",mainKb());
   if(m.photo)await call(T,"sendPhoto",{chat_id:ADMIN_ID,photo:m.photo[m.photo.length-1].file_id,caption:"<b>💳 𝖯𝖠𝖸𝖬𝖤𝖭𝖳</b>\n"+item+"\nFrom: "+name+" <code>"+uid+"</code>\n\n<code>/approve "+uid+"</code>",parse_mode:"HTML"});
   else await send(ADMIN_ID,"<b>💳 𝖯𝖠𝖸𝖬𝖤𝖭𝖳</b>\n"+item+"\nFrom: "+name+" <code>"+uid+"</code>\n\n<blockquote>"+text+"</blockquote>\n\n<code>/approve "+uid+"</code>");
   return res.status(200).send("ok");
  }
  if(text.startsWith("/start")){setCommands(T);log("start",uid,name);await send(chatId,mainTxt(name),mainKb());return res.status(200).send("ok")}
  if(text==="/premium"){await send(chatId,"<b>💎 𝖡𝖴𝖸 𝖯𝖱𝖤𝖬𝖨𝖴𝖬</b>\n\n<blockquote>Choose duration 👇</blockquote>",premiumKb());return res.status(200).send("ok")}
  if(text==="/stars"){await send(chatId,"<b>⭐ 𝖡𝖴𝖸 𝖲𝖳𝖠𝖱𝖲</b>\n\n<blockquote>Choose amount 👇</blockquote>",starsKb());return res.status(200).send("ok")}
  if(text==="/support"){DB.waitSupport[uid]=true;await send(chatId,"<b>🛟 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\n\n<blockquote>Type your problem here, reply go come inside this bot.</blockquote>",{inline_keyboard:[[BACK]]});return res.status(200).send("ok")}
  if(text&&!text.startsWith("/")){await send(chatId,mainTxt(name),mainKb());return res.status(200).send("ok")}
 }
 if(u.callback_query){
  const q=u.callback_query,chatId=q.message.chat.id,uid=String(q.from.id),data=q.data,mid=q.message.message_id,name=q.from.first_name||"Guest";
  user(uid,name);
  if(data==="back"){delete DB.waitReceipt[uid];delete DB.waitSupport[uid];await edit(chatId,mid,mainTxt(name),mainKb());return res.status(200).send("ok")}
  if(data==="premium"){await edit(chatId,mid,"<b>💎 𝖡𝖴𝖸 𝖯𝖱𝖤𝖬𝖨𝖴𝖬</b>\n\n<blockquote>Choose duration 👇</blockquote>",premiumKb());return res.status(200).send("ok")}
  if(data==="stars"){await edit(chatId,mid,"<b>⭐ 𝖡𝖴𝖸 𝖲𝖳𝖠𝖱𝖲</b>\n\n<blockquote>Choose amount 👇</blockquote>",starsKb());return res.status(200).send("ok")}
  if(data==="support"){DB.waitSupport[uid]=true;await edit(chatId,mid,"<b>🛟 𝖲𝖴𝖯𝖯𝖮𝖱𝖳</b>\n\n<blockquote>Type your problem here, reply go come inside this bot.</blockquote>",{inline_keyboard:[[BACK]]});return res.status(200).send("ok")}
  if(data.startsWith("buy_")){
   let k=data.replace("buy_",""),item=PREMIUM[k]||STARS[k];
   if(item){DB.waitReceipt[uid]=item.label+" "+item.price;log("buy_click",uid,name,item.label);await edit(chatId,mid,payTxt(item),{inline_keyboard:[[BACK]]})}
   return res.status(200).send("ok");
  }
 }
 return res.status(200).send("ok");
}catch(e){return res.status(200).send("ok")}
}
