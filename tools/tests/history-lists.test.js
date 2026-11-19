const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8'),source=html.match(/<script type="text\/plain" id="nt-app">([\s\S]*?)<\/script>/)[1];
const from=source.indexOf('function ntNiceDate'),endMark='  return h(React.Fragment,null,list,modal);\n}',to=source.indexOf(endMark,from)+endMark.length;
assert(from>0&&to>from,'NtHistory source found');
function harness(asks){
  let states=[],index=0;const ctx={React:{Fragment:'fragment',createElement:(type,props,...kids)=>({type,props:props||{},children:kids.flat(Infinity).filter(x=>x!==null&&x!==undefined&&x!==false)}),
    useState:init=>{const k=index++;if(!(k in states))states[k]=init;return [states[k],v=>states[k]=v]}},
    window:{ntConfirm:async msg=>{asks.push(msg);return asks.answer}},Date,String,Object,Number,Promise,isNaN};
  vm.createContext(ctx);vm.runInContext(source.slice(from,to),ctx);
  return {ctx,render:props=>{index=0;return ctx.NtHistory(props)}};
}
const nodes=(t,f)=>!t||typeof t!=='object'?[]:[...(f(t)?[t]:[]),...(t.children||[]).flatMap(c=>nodes(c,f))];
const text=t=>typeof t==='object'&&t!==null?(t.children||[]).map(text).join(''):String(t??'');
const byLabel=(t,l)=>nodes(t,n=>n.props&&n.props['aria-label']===l)[0];
const btn=(t,label)=>nodes(t,n=>n.props&&n.props.onClick&&text(n)===label)[0];
(async()=>{
  const asks=[];asks.answer=true;const calls=[];
  const row={id:3,date:'Wed 19 Nov 2026',summary:'80.5 kg · pretty good',draft:{weight:80.5,week:'pretty good',win:'Walked daily'},details:[['Weight','80.5 kg'],['Win of the week','Walked daily']]};
  const props={what:'check-in',title:'Your check-ins',rows:[row],fields:[{k:'weight',label:'Weight (kg)',type:'number'},{k:'win',label:'Win',type:'text'}],
    validate:d=>Number(d.weight)>0?'':'Please enter a valid weight.',onDelete:async id=>calls.push(['del',id]),onClear:async()=>calls.push(['clear']),onSave:async(id,d)=>calls.push(['save',id,d.weight,d.win])};
  const h=harness(asks);let tree=h.render(props);
  // list shows the date and a clickable row, a cross per row and a Clear list button
  assert(text(tree).includes('Wed 19 Nov 2026'));assert(btn(tree,'Clear list'));assert(byLabel(tree,'Delete check-in Wed 19 Nov 2026'));
  // tapping the row opens a popup with every detail
  byLabel(tree,'Open check-in Wed 19 Nov 2026').props.onClick();tree=h.render(props);
  const dlg=nodes(tree,n=>n.props&&n.props.role==='dialog')[0];assert(dlg,'popup opens');assert(text(dlg).includes('Walked daily')&&text(dlg).includes('80.5 kg'));
  // cross: asks first; "no" keeps it, "yes" deletes
  const tick=()=>new Promise(r=>setImmediate(r));
  asks.answer=false;byLabel(tree,'Delete check-in Wed 19 Nov 2026').props.onClick();await tick();assert.equal(calls.length,0);assert(/Delete this check-in/.test(asks[0]));
  asks.answer=true;byLabel(tree,'Delete check-in Wed 19 Nov 2026').props.onClick();await tick();assert.deepEqual(calls.pop(),['del',3]);
  // Clear list: asks first
  asks.answer=false;await btn(h.render(props),'Clear list').props.onClick();assert.equal(calls.length,0);
  asks.answer=true;await btn(h.render(props),'Clear list').props.onClick();assert.deepEqual(calls.pop(),['clear']);assert(/whole check-in list/.test(asks[asks.length-1]));
  // edit: invalid weight is rejected, valid one saves
  byLabel(h.render(props),'Open check-in Wed 19 Nov 2026').props.onClick();tree=h.render(props);btn(tree,'Edit').props.onClick();tree=h.render(props);
  const w=nodes(tree,n=>n.type==='input'&&n.props.type==='number')[0];w.props.onChange({target:{value:'0'}});tree=h.render(props);await btn(tree,'Save').props.onClick();assert.equal(calls.length,0);assert(text(h.render(props)).includes('Please enter a valid weight.'));
  nodes(h.render(props),n=>n.type==='input'&&n.props.type==='number')[0].props.onChange({target:{value:'79.9'}});await btn(h.render(props),'Save').props.onClick();assert.deepEqual(calls.pop(),['save',3,'79.9','Walked daily']);
  // no entries: friendly empty text, no Clear button
  assert(text(h.render({...props,rows:[],empty:'Nothing yet.'})).includes('Nothing yet.'));
  console.log('History lists passed: date rows, details popup, confirmed delete (cross), confirmed Clear list, edit with validation, empty state');
})().catch(e=>{console.error(e);process.exitCode=1});
