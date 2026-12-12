const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class TFolder { constructor(path){this.path=path;} }
const sheet = () => ({head:{appendChild(){}},createElement(){return {remove(){this.removed=true;}}}});
async function fixture() {
  const document=sheet(), events={}, module={};
  const on=(key,cb)=>{events[key]=cb;};
  const context={module,document,CSS:{escape:s=>s},require:()=>({
    getLanguage:()=> 'en', Plugin:class {}, TFolder, Modal:class {}, PluginSettingTab:class {}
  })};
  vm.runInNewContext(fs.readFileSync('src/plugin.js','utf8'),context);
  const instance=new module.exports();
  Object.assign(instance,{app:{workspace:{on,iterateAllLeaves(){}},vault:{on}},registerEvent(){},addSettingTab(){},
    async loadData(){return {folders:[
      {path:'Work',icon:'star',fg:'#123456',bg:null},
      {path:'Other/Sub',icon:'star',fg:'#123456',bg:null},
      {path:'Other',icon:'bad',fg:'#123456',bg:null},
      {path:'Unsafe',icon:'star',fg:'red;',bg:null},null
    ]};},async saveData(d){this.saved=d;}});
  await instance.onload();
  return {instance,events,document};
}
test('Import valid existing choices, rename, move and delete',async()=>{
  const {instance:p,events:e}=await fixture();
  assert.deepEqual([...p.items.keys()],['Work']);
  e.rename(new TFolder('Tasks'),'Work');await p.pending;
  assert.equal(p.saved.folders[0].path,'Tasks');
  e.rename(new TFolder('Other/Tasks'),'Tasks');await p.pending;
  assert.equal(p.items.size,0);
  const next=await fixture();
  next.events.delete(new TFolder('Work'));await next.instance.pending;
  assert.equal(next.instance.items.size,0);
});
test('Clean up styles in open and closed windows',async()=>{
  const {instance:p,events:e,document}=await fixture(),win={document:sheet()};
  e['window-open'](null,win);
  const a=p.sheets.get(document),b=p.sheets.get(win.document);
  assert.match(a.textContent,/::before/);assert.equal(a.textContent,b.textContent);
  e['window-close'](null,win);assert.ok(b.removed);
  p.onunload();assert.ok(a.removed);assert.equal(p.sheets.size,0);
});
test('Failed save keeps prior choice and does not block a later reset',async()=>{
  const {instance:p}=await fixture(),save=p.saveData;
  p.saveData=async()=>{throw new Error('write failed');};
  await assert.rejects(p.change(m=>m.clear()));
  assert.ok(p.items.has('Work'));
  p.saveData=save;await p.change(m=>m.clear());assert.equal(p.items.size,0);
});
