'use strict';
const byId = id => document.getElementById(id);
const table = byId('data-table');
const rows = Array.from(table.tBodies[0].rows);
const cell = (r,i) => r.cells[i].textContent.trim();
const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const year = byId('year'), district = byId('district'), search = byId('search');
const districts = [...new Set(rows.map(r => cell(r,11)))].sort();
districts.forEach(d => district.add(new Option(d,d)));
function filter() {
  const tokens = clean(search.value).split(/\s+/);
  let count = 0;
  for (const r of rows) {
    const name = clean(cell(r,0)+' '+cell(r,1));
    r.hidden = !!((year.value && cell(r,13)!==year.value) ||
      (district.value && cell(r,11)!==district.value) || tokens.some(t=>!name.includes(t)));
    if (!r.hidden) count++;
  }
  byId('count').textContent = count+' risultati su '+rows.length;
}
[year,district,search].forEach(el => el.addEventListener('input',filter));
filter();
const headers = [...table.querySelectorAll('th')];
const compare = new Intl.Collator('it',{numeric:true,sensitivity:'base'});
headers.forEach((th,i) => th.querySelector('button').addEventListener('click',()=>{
  const dir = th.getAttribute('aria-sort')==='ascending' ? -1 : 1;
  headers.forEach(h=>h.removeAttribute('aria-sort'));
  th.setAttribute('aria-sort',dir===1?'ascending':'descending');
  rows.sort((a,b)=>{
    const x=cell(a,i), y=cell(b,i);
    return dir*(x && y && isFinite(x) && isFinite(y) ? Number(x)-Number(y) : compare.compare(x,y));
  });
  table.tBodies[0].append(...rows);
}));
if (byId('quota')) {
  const select=byId('quota');
  Object.keys(districtData).sort().forEach(d => select.add(new Option(d,d)));
  const bonus=rows.filter(r=>cell(r,13)==='2024' && cell(r,12)==='BONUS');
  select.addEventListener('change',()=>{
    const d=select.value, result=byId('result');
    if (!d) { result.textContent=''; return; }
    const {scuole,quota_reale:q}=districtData[d];
    const format=x=>x.toLocaleString('it-IT',{maximumFractionDigits:4});
    result.textContent=d+' · '+scuole+' scuole su 1.376 nel 2024. Quota reale stimata '+format(q)+
      ', quota base '+Math.ceil(q)+'. Bonus '+bonus.filter(r=>cell(r,11)===d).length+' su '+bonus.length+
      '. Una variazione del 4% corrisponde a circa '+format(q*0.04)+' quote. Una scuola in più o in meno incide per circa 0,03 quote.';
  });
}
