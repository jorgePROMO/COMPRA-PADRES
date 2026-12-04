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
console.log(n+" push policy checks passed");
