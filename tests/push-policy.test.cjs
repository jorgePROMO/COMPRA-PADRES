"use strict";
const assert=require("node:assert/strict");
const P=require("../lib/push-policy.cjs");
let n=0;function test(name,fn){fn();n++;console.log("OK:",name);}
const all={general:true,cambios_precio:true,nuevos_productos:true,ticket_pendiente:true,compra_finalizada:true};
test("five independent preferences",()=>assert.deepEqual(P.prefs(all),all));
test("missing preference refused",()=>assert.throws(()=>P.prefs({general:true})));
test("unknown preference refused",()=>assert.throws(()=>P.prefs({...all,other:true})));
test("master switch off",()=>assert.equal(P.permitted({estado:"ACTIVO",preferencias_push:{...all,general:false},suscripcion_cifrada:{}}, "ALTA_PRODUCTO"),false));
test("type switch off",()=>assert.equal(P.permitted({estado:"ACTIVO",preferencias_push:{...all,nuevos_productos:false},suscripcion_cifrada:{}}, "ALTA_PRODUCTO"),false));
test("revoked device denied",()=>assert.equal(P.permitted({estado:"REVOCADO",preferencias_push:all,suscripcion_cifrada:{}}, "CAMBIO_PRECIO"),false));
test("active subscribed device",()=>assert.equal(P.permitted({estado:"ACTIVO",preferencias_push:all,suscripcion_cifrada:{}}, "COMPRA_FINALIZADA"),true));
test("FCM and Apple endpoints",()=>assert.equal(P.endpointAllowed("https://fcm.googleapis.com/fcm/send/fixture")&&P.endpointAllowed("https://web.push.apple.com/fixture"),true));
test("non allowlisted host rejected",()=>assert.equal(P.endpointAllowed("https://127.0.0.1/fixture")||P.endpointAllowed("https://fcm.googleapis.com.attacker.invalid/a"),false));
test("non TLS or credentials or port rejected",()=>assert.equal(P.endpointAllowed("http://fcm.googleapis.com/a")||P.endpointAllowed("https://user@fcm.googleapis.com/a")||P.endpointAllowed("https://fcm.googleapis.com:444/a"),false));
test("Madrid day uses local date",()=>assert.equal(P.madridDay(new Date("2026-07-01T22:30:00Z")),"2026-07-02"));
test("generic payload without purchase data",()=>assert.deepEqual(Object.keys(P.payload("TICKET_PENDIENTE")).sort(),["body","page","title"]));
const Push=require("../lib/push.cjs");
test("safe provider diagnostics",()=>assert.deepEqual(Push.diagnostic({statusCode:403,body:'{"reason":"BadJwtToken","secret":"never log"}',message:"secret endpoint"},"provider"),{stage:"provider",status:403,reason:"BadJwtToken",code:null}));
test("unknown provider body and error code discarded",()=>assert.deepEqual(Push.diagnostic({body:'{"reason":"private token"}',code:"secret"},"decrypt"),{stage:"decrypt",status:null,reason:null,code:null}));
test("network timeout classified",()=>assert.equal(Push.diagnostic({code:"ETIMEDOUT"},"provider").code,"ETIMEDOUT"));
test("all four topics are canonical 32 character base64url and distinct",()=>{
 const topics=Object.keys(P.types).map(Push.topicFor);
 assert.equal(new Set(topics).size,4);
 for(const topic of topics){assert.match(topic,/^[A-Za-z0-9_-]{32}$/);assert.equal(Buffer.from(topic,"base64url").toString("base64url"),topic);}
 assert.equal(Push.topicFor("COMPRA_FINALIZADA"),Push.topicFor("COMPRA_FINALIZADA"));
 assert.throws(()=>Push.topicFor("INVALID"));
});
test("Apple BadWebPushTopic diagnostics retained",()=>assert.equal(Push.diagnostic({statusCode:400,body:'{"reason":"BadWebPushTopic"}'},"provider").reason,"BadWebPushTopic"));
test("actual web-push library builds canonical Topic and urgency for Apple",()=>{
 const webPush=require("web-push"),crypto=require("node:crypto");
 const vapid=webPush.generateVAPIDKeys(),receiver=crypto.createECDH("prime256v1");receiver.generateKeys();
 const options={...Push.deliveryOptions("COMPRA_FINALIZADA"),vapidDetails:{...vapid,subject:"https://example.com"}};
 const request=webPush.generateRequestDetails({endpoint:"https://web.push.apple.com/fixture",keys:{p256dh:receiver.getPublicKey().toString("base64url"),auth:crypto.randomBytes(16).toString("base64url")}},JSON.stringify(P.payload("COMPRA_FINALIZADA")),options);
 assert.equal(request.headers.Topic,Push.topicFor("COMPRA_FINALIZADA"));
 assert.equal(request.headers.Urgency,"normal");
 assert.equal(request.headers["Content-Encoding"],"aes128gcm");
});
console.log(n+" push policy checks passed");
