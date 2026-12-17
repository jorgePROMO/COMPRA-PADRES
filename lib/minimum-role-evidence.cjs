"use strict";
// Candidate preflight verifier. It does not open a connection, provision roles,
// modify a database or enable a runtime. Do not remove the explicit DB guard.
const matrix=require("../db/16-matriz-rol-minimo.json");
const entries=Object.entries(matrix).map(([name,actions])=>[name,Object.freeze([...actions].sort())]);
const expectedCollections=new Map(entries);
function denied(){
  throw Object.assign(new Error("No se han acreditado los privilegios mínimos de MongoDB"),{status:503});
}
function nonempty(s){return typeof s==="string"&&s.length>0;}
function exactActions(actual,expected){
  return Array.isArray(actual)&&actual.length===expected.length&&
    [...actual].sort().every((action,index)=>action===expected[index]);
}
// Expected identity must come from trusted server configuration, not a request.
// Evidence is the authenticated connection's own connectionStatus result.
function assertMinimumRoleEvidence(report,expected){
  if(!expected||![expected.namespace,expected.user,expected.role].every(nonempty))denied();
  const info=report?.authInfo;
  const users=info?.authenticatedUsers,roles=info?.authenticatedUserRoles;
  const privileges=info?.authenticatedUserPrivileges;
  if(!Array.isArray(users)||users.length!==1||users[0]?.user!==expected.user||users[0]?.db!=="admin")denied();
  if(!Array.isArray(roles)||roles.length!==1||roles[0]?.role!==expected.role||roles[0]?.db!=="admin")denied();
  if(!Array.isArray(privileges)||privileges.length!==expectedCollections.size)denied();
  const seen=new Set();
  for(const entry of privileges){
    const resource=entry?.resource;
    if(!resource||Object.keys(resource).length!==2||resource.db!==expected.namespace||!expectedCollections.has(resource.collection)||seen.has(resource.collection))denied();
    if(!exactActions(entry.actions,expectedCollections.get(resource.collection)))denied();
    seen.add(resource.collection);
  }
  return true;
}
// No write probes. Unsupported or unavailable metadata fails closed.
async function verifyConnectedMinimumRole(db,expected){
  if(!expected||!db||db.databaseName!==expected.namespace)denied();
  let report;
  try{report=await db.admin().command({connectionStatus:1,showPrivileges:true});}
  catch{denied();}
  return assertMinimumRoleEvidence(report,expected);
}
module.exports={assertMinimumRoleEvidence,verifyConnectedMinimumRole};
