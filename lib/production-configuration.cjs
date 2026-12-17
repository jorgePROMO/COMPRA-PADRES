"use strict";
const {createECDH}=require("node:crypto");
const {URL}=require("node:url");
const {resolveRuntime,minimumRoleIdentity,realCronAliasMatches}=require("./runtime-context.cjs");
// Pure candidate selector. It does NOT provision, connect, dispatch, authorize
// a request, or turn on the DB/push/cron activation gates.
const names=Object.freeze({
  pushFlag:"CP_REAL_PUSH_ENABLED",
  publicKey:"CP_REAL_VAPID_PUBLIC_KEY",
  privateKey:"CP_REAL_VAPID_PRIVATE_KEY",
  subject:"CP_REAL_VAPID_SUBJECT",
  encryption:"CP_REAL_PUSH_ENCRYPTION_KEY",
  cron:"CP_REAL_CRON_SECRET"
});
function decode(raw,length){
  if(typeof raw!=="string"||!/^[A-Za-z0-9_-]+$/.test(raw))return null;
  const bytes=Buffer.from(raw,"base64url");
  return bytes.length===length&&bytes.toString("base64url")===raw?bytes:null;
}
function validSubject(value){
  if(typeof value!=="string"||value!==value.trim()||/\s/.test(value))return false;
  try{
    const url=new URL(value);
    if(url.protocol==="mailto:")return /^[^@/?#]+@[^@/?#]+$/.test(url.pathname)&&!url.search&&!url.hash;
    return url.protocol==="https:"&&!!url.hostname&&!url.username&&!url.password&&!url.hash;
  }catch{return false;}
}
function resolveProductionCandidate(env=process.env){
  try{
    const runtime=resolveRuntime(env);
    if(runtime.mode!=="real"||env[names.pushFlag]!=="true")return null;
    const pub=decode(env[names.publicKey],65),priv=decode(env[names.privateKey],32);
    const encryption=decode(env[names.encryption],32),cron=decode(env[names.cron],32);
    if(!pub||pub[0]!==4||!priv||!encryption||!cron||!validSubject(env[names.subject]))return null;
    // Independently generated credentials, no reuse among these secrets.
    if(priv.equals(encryption)||priv.equals(cron)||encryption.equals(cron))return null;
    const ec=createECDH("prime256v1");ec.setPrivateKey(priv);
    if(!ec.getPublicKey().equals(pub))return null;
    return Object.freeze({
      mode:"real-candidate",active:false,namespace:runtime.name,
      databaseIdentity:minimumRoleIdentity(runtime),
      push:Object.freeze({
        // Candidate only; not accepted as an active resolvePushContext result.
        active:false,encryptionKey:env[names.encryption],
        vapidDetails:Object.freeze({subject:env[names.subject],publicKey:env[names.publicKey],privateKey:env[names.privateKey]})
      }),
      reminder:Object.freeze({active:false,secret:env[names.cron]})
    });
  }catch{return null;}
}
// This separate, explicit release gate is NOT part of the candidate flags.
// No deployment sets it in this patch. A distinct gate is required for daily delivery.
const activationNames=Object.freeze({
  release:"CP_REAL_ACTIVATION",reminder:"CP_REAL_REMINDER_ENABLED"
});
const productionCluster="cluster0.3mw6oe2.mongodb.net";
function resolveProductionActivation(env=process.env){
  if(env[activationNames.release]!=="AUTHORIZED_REAL_RUNTIME")return null;
  try{
    const candidate=resolveProductionCandidate(env);
    if(!candidate)return null;
    const runtime=resolveRuntime(env);
    if(new URL(runtime.uri).hostname!==productionCluster)return null;
    // The chosen production contact is separate from the Preview URL.
    if(candidate.push.vapidDetails.subject!=="https://micompra.casa")return null;
    return Object.freeze({
      ...candidate,mode:"real",active:true,
      push:Object.freeze({...candidate.push,active:true}),
      reminder:Object.freeze({...candidate.reminder,active:env[activationNames.reminder]==="true"&&realCronAliasMatches(env)})
    });
  }catch{return null;}
}
module.exports={productionVariableNames:names,resolveProductionCandidate,
  productionActivationNames:activationNames,resolveProductionActivation};
