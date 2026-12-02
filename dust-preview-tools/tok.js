// Minimal JS string-literal tokenizer for minified bundles.
// Exports lits(src) -> [{start,end,quote,raw,value}] for "..." and '...' literals
// and template literal chunks without ${}.
function lits(src){
  const out=[];let i=0,n=src.length,last='';// last significant char/token
  const regexOk=()=>/[(,=:\[!&|?{};+\-*%<>~^]$/.test(last)||/(^|[^\w$])(return|typeof|case|do|else|in|of|void|yield|await|delete|new|throw)$/.test(last)||last==='';
  while(i<n){
    const c=src[i];
    if(c==='/'&&src[i+1]==='/'){while(i<n&&src[i]!=='\n')i++;continue}
    if(c==='/'&&src[i+1]==='*'){const e=src.indexOf('*/',i+2);i=e<0?n:e+2;continue}
    if(c==='"'||c==="'"){
      let j=i+1;while(j<n&&src[j]!==c){if(src[j]==='\\')j++;j++}
      const raw=src.slice(i+1,j);let value;
      // JS allows \xNN escapes, JSON does not: convert them before parsing
      const rawJ=raw.replace(/\\x([0-9a-fA-F]{2})/g,'\\u00$1');try{value=c==='"'?JSON.parse('"'+rawJ+'"'):JSON.parse('"'+rawJ.replace(/\\'/g,"'").replace(/"/g,'\\"')+'"')}catch{value=null}
      out.push({start:i,end:j+1,quote:c,raw,value});i=j+1;last='"';continue}
    if(c==='`'){
      // template: record plain segments; skip ${...} with brace depth (nested strings handled roughly)
      let j=i+1,segStart=j;
      while(j<n&&src[j]!=='`'){
        if(src[j]==='\\'){j+=2;continue}
        if(src[j]==='$'&&src[j+1]==='{'){out.push({start:segStart-1,end:j,quote:'`',raw:src.slice(segStart,j),value:src.slice(segStart,j),partial:true});
          let d=1;j+=2;while(j<n&&d){if(src[j]==='{')d++;else if(src[j]==='}')d--;else if(src[j]==='"'||src[j]==="'"){const q=src[j];j++;while(j<n&&src[j]!==q){if(src[j]==='\\')j++;j++}}j++}
          segStart=j;continue}
        j++}
      out.push({start:segStart-1,end:j+1,quote:'`',raw:src.slice(segStart,j),value:src.slice(segStart,j),partial:true});
      i=j+1;last='"';continue}
    if(c==='/'&&regexOk()){
      let j=i+1,cls=false;while(j<n){const d=src[j];if(d==='\\'){j+=2;continue}if(d==='[')cls=true;else if(d===']')cls=false;else if(d==='/'&&!cls)break;else if(d==='\n')break;j++}
      j++;while(/[a-z]/.test(src[j]||''))j++;i=j;last='r';continue}
    if(/\s/.test(c)){i++;continue}
    if(/[\w$]/.test(c)){let j=i;while(j<n&&/[\w$]/.test(src[j]))j++;last=src.slice(i,j);i=j;continue}
    last=c;i++;
  }
  return out;
}
module.exports={lits};
if(require.main===module){
  const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
  const isClass=s=>s.split(/\s+/).every(t=>/^[!\-\w\[\]:\/\.%#&>()~,+*=@'"]+$/.test(t))&&/(^|\s)!?([a-z0-9]+:)*-?[a-z]+(-[\w\[\]\/\.%#()',]+)+(\s|$)/.test(s);
  const seen=new Set();
  for(const l of lits(src)){const s=l.value;if(s==null||seen.has(s))continue;seen.add(s);
    if(!/[A-Za-z]{2}/.test(s))continue;if(isClass(s))continue;
    if(/^(https?:|mailto:|\/|#|data:|var\(|rgba?\(|M[\d.]|[a-z]+([A-Z]\w*)+$|[a-z0-9_\-.]+$|[A-Z0-9_]+$|use strict)/.test(s))continue;
    console.log(JSON.stringify(s));}
}
