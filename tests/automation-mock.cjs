/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const vm = require('node:vm');
const input = fs.readFileSync(process.argv[2], 'utf8');
const transpiled = ts.transpileModule(input, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, reportDiagnostics: true });
assert.equal(transpiled.diagnostics.length, 0);
const rows = [];
let audits = 0;
const db = { from(table) {
  assert.equal(table, 'jobs');
  return {
    select() { return { order() { return { async range(from, to) { return {data: rows.slice(from,to+1), error:null}; } }; } }; },
    async insert(row) { if(rows.some(r=>r.id===row.id)) return {error:{code:'23505'}}; rows.push(row); return {error:null}; }
  };
}};
const modules = {
  'next/server': {NextResponse:{json:(body, opts)=>({body,status:opts.status})}},
  '@/lib/supabase': {supabase: db,isSupabaseConfigured: true},
  '@/lib/audit': {recordAuditLog: async()=>{audits++;}},
};
const exportsObj={};
vm.runInNewContext(transpiled.outputText,{exports:exportsObj,require:(name)=>modules[name]||require(name),process,Buffer,URL,Intl,Date,Set,JSON,Object,Number,Error});
const token='a'.repeat(64);
process.env.JOBS_AUTOMATION_TOKEN=token;
process.env.SUPABASE_SERVICE_ROLE_KEY='mock';
delete process.env.JOBS_AUTOMATION_PUBLISH_ENABLED;
const ymd=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Riyadh'});
const sample={title:'وظيفة اختبار فقط',company:'شركة اختبار',sector:'corporate',city:'الرياض',startDate:ymd(),endDate:ymd(),sourcePublishedAt:new Date(Date.now()-60000).toISOString(),applicationUrl:'https://example.com/jobs/123?utm_source=test',sourceUrl:'https://example.com/jobs/123',summary:'اختبار محلي',description:'اختبار محلي غير حقيقي'};
function request(body, auth=token) {return new Request('https://localhost/api/automation/jobs',{method:'POST',headers:{authorization:`Bearer ${auth}`,'content-type':'application/json'},body:JSON.stringify(body)});}
async function check(name, body, expected, auth) {
 const r=await exportsObj.POST(request(body,auth));
 assert.equal(r.status,expected,`${name}: ${JSON.stringify(r.body)}`);
 console.log('PASS',name);
 return r;
}
(async()=>{
 await check('wrong token',sample,401,'wrong');
 const preview=await check('preview default',sample,200);
 assert.equal(rows.length,0);
 assert.equal(preview.body.data.salary,'غير معلن في المصدر');
 assert.equal(preview.body.data.gender_label,'غير محدد في المصدر');
 await check('publication off',{...sample,publish:true},403);
 await check('invalid date',{...sample,endDate:'2026-02-30'},400);
 await check('old source',{...sample,sourcePublishedAt:new Date(Date.now()-90000000).toISOString()},400);
 await check('future source',{...sample,sourcePublishedAt:new Date(Date.now()+90000000).toISOString()},400);
 await check('non HTTPS',{...sample,applicationUrl:'http://example.com/1'},400);
 await check('no source URL',{...sample,sourceUrl:''},400);
 await check('invalid list',{...sample,requirements:[42]},400);
 await check('reject admin field',{...sample,featured:true},400);
 process.env.JOBS_AUTOMATION_PUBLISH_ENABLED='true';
 await check('mock publish',{...sample,publish:true},201);
 assert.equal(rows.length,1); assert.equal(audits,1);
 await check('canonical duplicate',{...sample,applicationUrl:'https://example.com/jobs/123?utm_medium=ad',publish:true},409);
 assert.equal(rows.length,1);
 console.log('All 12 mock checks passed; no real network or database calls.');
})().catch(e=>{console.error(e);process.exitCode=1});
