const { test } = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/avance');
process.env.GITHUB_CONTENT_TOKEN = 'test-only-token';
const blobSha = 'a'.repeat(40), parent = 'b'.repeat(40), treeSha = 'c'.repeat(40), newTree = 'd'.repeat(40), newCommit = 'e'.repeat(40);
function response(status, body) { return {ok:status>=200&&status<300,status,json:async()=>body}; }
function res() { return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.statusCode=n;return this},json(body){this.body=body;return this}}; }
function req(body) { return {method:'POST',query:{},headers:{host:'example.test',origin:'https://example.test','content-type':'application/json'},body}; }
test('guarda el avance y las partes como un commit', async () => {
  const calls = [];
  global.fetch = async (url, options) => {
    const path = new URL(url).pathname; calls.push({path, options});
    if(path.includes('/contents/')) return response(404,{});
    if(path.endsWith('/git/blobs')) return response(201,{sha:blobSha});
    if(path.endsWith('/git/ref/heads/main')) return response(200,{object:{sha:parent}});
    if(path.endsWith('/git/commits/'+parent)) return response(200,{tree:{sha:treeSha}});
    if(path.endsWith('/git/trees')) return response(201,{sha:newTree});
    if(path.endsWith('/git/commits')) return response(201,{sha:newCommit});
    if(path.endsWith('/git/refs/heads/main')) return response(200,{});
    throw Error('Unexpected: '+path);
  };
  let out=res(); await handler(req({action:'part',data:'data:image/png;base64,AA=='}),out); assert.equal(out.body.sha,blobSha);
  out=res(); await handler(req({action:'save',expected:null,state:{socialGantt:{tasks:[{images:[{name:'x.png',parts:[blobSha]}]}]}}}),out);
  assert.equal(out.statusCode,200);assert.match(out.body.sha,/^[0-9a-f]{40}$/);
  const tree=JSON.parse(calls.find(c=>c.path.endsWith('/git/trees')).options.body).tree;
  assert(tree.some(x=>x.path==='datos/imagenes/'+blobSha));assert(tree.some(x=>x.path==='datos/avance-equipo.json'));
  assert.equal(JSON.parse(calls.find(c=>c.path.endsWith('/git/refs/heads/main')).options.body).force,false);
});
test('no sobrescribe un avance que cambió', async () => {
  let writes=0;global.fetch=async(url,options)=>{if(options.method)writes++;return response(200,{sha:blobSha})};
  const out=res();await handler(req({action:'save',expected:null,state:{}}),out);
  assert.equal(out.statusCode,409);assert.equal(writes,0);
});
test('rechaza escrituras desde otro origen',async()=>{
 const r=req({action:'part',data:'abc'});r.headers.origin='https://otro.test';const out=res();await handler(r,out);assert.equal(out.statusCode,403);
});
