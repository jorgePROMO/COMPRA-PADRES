"use strict";
// Synthetic configuration only. No driver consumes this URI in the fixture tests.
function previewRuntimeEnv(name){
  const uri=new URL("mongodb+srv://fixture.example.mongodb.net/");
  uri.username="compra_padres_vercel_test";
  uri.password="fixture-only";
  return {VERCEL_ENV:"preview",APP_ORIGIN:"https://pruebas.micompra.casa",MONGODB_DB:name,MONGODB_URI:uri.href};
}
module.exports={previewRuntimeEnv};
