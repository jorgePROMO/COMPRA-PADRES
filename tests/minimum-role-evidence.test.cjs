"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const matrix=require("../db/16-matriz-rol-minimo.json");
const {assertMinimumRoleEvidence,verifyConnectedMinimumRole}=require("../lib/minimum-role-evidence.cjs");
const expected=Object.freeze({namespace:"fixture_only",user:"fixture_user",role:"fixture_role"});
const sample=()=>({authInfo:{authenticatedUsers:[{user:expected.user,db:"admin"}],authenticatedUserRoles:[{role:expected.role,db:"admin"}],authenticatedUserPrivileges:Object.entries(matrix).map(([collection,actions])=>({resource:{db:expected.namespace,collection},actions:[...actions].reverse()}))}});
const denied=e=>e.status===503&&!e.message.includes("fixture");
test("exact identity and permissions accepted, regardless of order",()=>{
 const report=sample();report.authInfo.authenticatedUserPrivileges.reverse();
 assert.equal(assertMinimumRoleEvidence(report,expected),true);
});
const changes={
 "missing metadata":r=>delete r.authInfo.authenticatedUserPrivileges,
 "wrong account":r=>{r.authInfo.authenticatedUsers[0].user="other";},
 "wrong authentication database":r=>{r.authInfo.authenticatedUsers[0].db="other";},
 "additional role":r=>r.authInfo.authenticatedUserRoles.push({role:"readWrite",db:"admin"}),
 "missing action":r=>r.authInfo.authenticatedUserPrivileges[0].actions.pop(),
 "extra action":r=>r.authInfo.authenticatedUserPrivileges[0].actions.push("remove"),
 "duplicate action":r=>{const a=r.authInfo.authenticatedUserPrivileges[0].actions;a[0]=a[1];},
 "wildcard resource":r=>{r.authInfo.authenticatedUserPrivileges[0].resource={db:expected.namespace,collection:""};},
 "foreign namespace":r=>{r.authInfo.authenticatedUserPrivileges[0].resource.db="other";},
 "duplicate collection":r=>{const a=r.authInfo.authenticatedUserPrivileges;a[0]=structuredClone(a[1]);},
 "unexpected resource field":r=>{r.authInfo.authenticatedUserPrivileges[0].resource.cluster=true;},
 "missing collection":r=>r.authInfo.authenticatedUserPrivileges.pop(),
};
for(const [name,mutate] of Object.entries(changes))test(name+" denied",()=>{const r=sample();mutate(r);assert.throws(()=>assertMinimumRoleEvidence(r,expected),denied);});
test("only read-only connectionStatus called on matching fake connection",async()=>{
 const calls=[];const db={databaseName:expected.namespace,admin:()=>({command:async q=>{calls.push(q);return sample();}})};
 assert.equal(await verifyConnectedMinimumRole(db,expected),true);assert.deepEqual(calls,[{connectionStatus:1,showPrivileges:true}]);
});
test("different namespace denied before command",async()=>{
 const db={databaseName:"other",admin:()=>{throw new Error("must not run");}};
 await assert.rejects(verifyConnectedMinimumRole(db,expected),denied);
});
test("unavailable metadata denied without leaking provider details",async()=>{
 const db={databaseName:expected.namespace,admin:()=>({command:async()=>{throw new Error("fixture private details");}})};
 await assert.rejects(verifyConnectedMinimumRole(db,expected),denied);
});
