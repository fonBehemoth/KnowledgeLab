// One-off: replace real testimonials and press items in home.ru.json with neutral placeholders
// (owner's remarks of 2026-12-02: no real people, companies, photos, quotes or outlets).
const fs=require('fs'),path=require('path');const f=path.join(__dirname,'home.ru.json');
const j=JSON.parse(fs.readFileSync(f,'utf8'));
const Q='Здесь будет отзыв клиента.',N='Имя Фамилия',R='Должность, компания',A='Место для фото клиента',P='Здесь будут новости компании';
const set={
 "Dust is the most impactful software we've adopted since building Clay.":Q,
 'We used to do the work. Now we build the agents that do it.':Q,
 'Head of GTM Engineering at Clay':R,'Everett Berry, Head of GTM Engineering at Clay':A,
 'Founder in Residence of GTM Innovation at Vanta':R,'Shashank Khanna, Founder in Residence at Vanta':A,
 '“We made a bet on Dust because we knew the team was exceptional. What we didn’t expect was how quickly it would transform how we work. Dust became the connective tissue that amplifies what each team does best.”':Q,
 'CEO at Assembled':R,'Ryan Wang, CEO at Assembled':A,'Chief People Officer, Doctolib':R,
 'Everett Berry':N,'Shashank Khanna':N,'Ryan Wang':N,
 'From chatbots to ‘digital teammates’: The shift towards multiplayer AI':P,'Agentic AI startup Dust raises $40M':P,'Why Dust Believes Agentic AI Has To Be A Team Sport':P,
 'SIFTED':'Источник','AXIOS':'Источник','FORBES':'Источник','Jul 13, 2026':'Дата','May 18, 2026':'Дата'};
// edit line by line to keep the file's grouping and blank lines
let t=fs.readFileSync(f,'utf8');const add=[];
for(const k in set){if(!(k in j)){add.push('  '+JSON.stringify(k)+': '+JSON.stringify(set[k]));continue}
 const line='  '+JSON.stringify(k)+': ';const i=t.indexOf(line);if(i<0)throw new Error('line not found: '+k);
 const e=t.indexOf('\n',i);const comma=t.slice(i,e).trimEnd().endsWith(',')?',':'';
 t=t.slice(0,i)+line+JSON.stringify(set[k])+comma+t.slice(e)}
if(add.length)t=t.replace(/"\s*\n}\s*$/,'",\n\n'+add.join(',\n')+'\n}\n');
JSON.parse(t);fs.writeFileSync(f,t);console.log('changed',Object.keys(set).length-add.length,'added',add.length);
