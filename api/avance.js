const OWNER = 'Joseph-Paguro901001';
const REPO = 'ermitano-pep-mvp';
const BASE = `https://api.github.com/repos/${OWNER}/${REPO}`;
const DATA = 'datos/avance-equipo.json';
const SHA = /^[0-9a-f]{40}$/;
const { createHash } = require('node:crypto');
const LIMIT = 900000;

async function gh(path, options = {}) {
  const response = await fetch(BASE + path, { ...options, headers: {
    Accept: 'application/vnd.github+json', Authorization: `Bearer ${process.env.GITHUB_CONTENT_TOKEN}`,
    'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json',
    'User-Agent': 'ermitano-pep-panel', ...(options.headers || {})
  }});
  if (!response.ok) {
    const e = new Error('No se pudo acceder al almacenamiento del proyecto.');
    e.status = response.status; throw e;
  }
  return response.json();
}
async function currentFile() {
  try {
    return await gh(`/contents/${DATA}?ref=main`, {headers: {Accept: 'application/vnd.github.object+json'}});
  } catch (e) { if (e.status === 404) return null; throw e; }
}
function imageParts(state) {
  const parts = new Set();
  for (const task of state?.socialGantt?.tasks || []) for (const image of task.images || []) {
    if (!Array.isArray(image.parts) || image.parts.length > 40 || image.parts.some(s => !SHA.test(s))) throw new Error('Evidencia inválida.');
    image.parts.forEach(s => parts.add(s));
  }
  return [...parts];
}
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, body) => res.status(status).json(body);
  if (!process.env.GITHUB_CONTENT_TOKEN) return send(503, {error:'Falta configurar el almacenamiento del equipo en Vercel.'});
  try {
    if (req.method === 'GET' && req.query.part) {
      if (!SHA.test(req.query.part)) return send(400, {error:'Identificador inválido.'});
      const blob = await gh(`/git/blobs/${req.query.part}`);
      const data = Buffer.from(blob.content.replace(/\s/g,''), 'base64').toString('utf8');
      if (data.length > LIMIT) return send(413, {error:'Parte demasiado grande.'});
      return send(200, {data});
    }
    if (req.method === 'GET') {
      const file = await currentFile();
      if (!file) return send(200, {sha:null, state:null});
      if (!file.content || file.encoding !== 'base64') return send(413, {error:'El archivo compartido supera el tamaño admitido.'});
      const doc = JSON.parse(Buffer.from(file.content.replace(/\s/g,''),'base64').toString('utf8'));
      return send(200, {sha:file.sha, state:doc.state});
    }
    if (req.method !== 'POST') return send(405, {error:'Método no permitido.'});
    if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return send(403,{error:'Origen no permitido.'});
    if (!String(req.headers['content-type']||'').startsWith('application/json')) return send(415,{error:'Formato no permitido.'});
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (body?.action === 'part') {
      if (typeof body.data !== 'string' || body.data.length < 1 || body.data.length > LIMIT || !/^[A-Za-z0-9+/=:;,._-]+$/.test(body.data)) return send(400,{error:'Parte de imagen inválida.'});
      const blob = await gh('/git/blobs', {method:'POST',body:JSON.stringify({content:body.data,encoding:'utf-8'})});
      return send(200,{sha:blob.sha});
    }
    if (body?.action !== 'save' || !body.state || typeof body.state !== 'object' || Array.isArray(body.state) || !(body.expected === null || SHA.test(body.expected))) return send(400,{error:'Datos de avance inválidos.'});
    const parts = imageParts(body.state);
    if (parts.length > 600) return send(413,{error:'Hay demasiadas partes de imágenes.'});
    const content = JSON.stringify({format:'ermitano-pep-equipo-v2',updatedAt:new Date().toISOString(),state:body.state});
    if (Buffer.byteLength(content) > 900000) return send(413,{error:'El avance supera el tamaño permitido.'});
    const file = await currentFile();
    if ((file?.sha || null) !== body.expected) return send(409,{error:'El avance cambió. Exporta tu copia local y coordina con el equipo antes de cargar la nueva versión.'});
    const ref = await gh('/git/ref/heads/main');
    const parent = ref.object.sha;
    const commit = await gh(`/git/commits/${parent}`);
    const tree = [{path:DATA,mode:'100644',type:'blob',content},...parts.map(sha=>({path:`datos/imagenes/${sha}`,mode:'100644',type:'blob',sha}))];
    const nextTree = await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:commit.tree.sha,tree})});
    const nextCommit = await gh('/git/commits',{method:'POST',body:JSON.stringify({message:'Actualizar avance compartido',tree:nextTree.sha,parents:[parent]})});
    await gh('/git/refs/heads/main',{method:'PATCH',body:JSON.stringify({sha:nextCommit.sha,force:false})});
    const bytes = Buffer.from(content);
    const sha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    return send(200,{sha});
  } catch (e) {
    if (e.status === 409 || e.status === 422) return send(409,{error:'El repositorio cambió durante el guardado. No se sobrescribió el avance; inténtalo tras revisar los cambios.'});
    return send(500,{error:'No se pudo completar la operación. Revisa la configuración del servidor o inténtalo de nuevo.'});
  }
};
