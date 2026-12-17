(function(A){
  'use strict';
  const get=id=>A.Data.getById('regions',id);
  const esc=v=>A.Utils.escapeHtml(String(v));
  const pair=(a,b)=>[a,b].sort().join('|');
  const locked=r=>A.Travel.evaluateRegionRequirements(r).some(q=>!q.met);
  const cost=(a,b)=>A.Travel.calculateTravelSteps(b,a);
  // Priorizar el acceso actual. Entre alternativas equivalentes, minimizar pasos.
  function plan(start,end,known){
    if(!known.has(end)||!known.has(start)||!get(end)||!get(start))return null;
    const pending=new Set([start]),best=new Map([[start,{ids:[start],steps:0,blocks:0}]]);
    const locks=new Map(),costs=new Map();
    const before=(a,b)=>!b||a.blocks<b.blocks||(a.blocks===b.blocks&&a.steps<b.steps);
    while(pending.size){
      let id;
      for(const key of pending)if(before(best.get(key),best.get(id)))id=key;
      pending.delete(id);
      const cur=best.get(id);
      if(id===end)return cur;
      for(const next of get(id).connections||[]){
        if(!known.has(next)||!get(next)||cur.ids.includes(next))continue;
        if(!locks.has(next))locks.set(next,locked(get(next)));
        const key=pair(id,next);
        if(!costs.has(key))costs.set(key,cost(get(id),get(next)));
        const candidate={ids:[...cur.ids,next],steps:cur.steps+costs.get(key),blocks:cur.blocks+Number(locks.get(next))};
        if(!before(candidate,best.get(next)))continue;
        best.set(next,candidate);
        pending.add(next);
      }
    }
    return null;
  }
  function picker(known,here){
    const regions=A.Data.regions.filter(r=>known.has(r.id)).sort((a,b)=>a.name.localeCompare(b.name,'es'));
    return `<label class="rt-pick"><span>Destino</span><select aria-label="Elegir región conocida" data-rt-pick>
      <option value="" disabled>Elegí una región</option>
      ${regions.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}${r.id===here?' · Estás acá':locked(r)?' · Bloqueado':''}</option>`).join('')}
      </select></label>`;
  }
  function exits(r){
    const list=(r.connections||[]).map(get).filter(Boolean);
    return `<section class="rt-exits"><h3>Conexiones directas <b>${list.length}</b></h3>${list.map(n=>{
      const off=locked(n),steps=cost(r,n);
      return `<button data-map-select="${esc(n.id)}" class="${off?'rt-closed':''}">
        ${A.UI.biomeIcon(n,25)}<span>${esc(n.name)}</span><small>${off?'Bloqueado':steps+' pasos'}</small><i aria-hidden="true">›</i></button>`;
    }).join('')}</section>`;
  }
  function itinerary(path){
    if(!path)return '<p class="rt-warning">Todavía no conocés una ruta continua hasta acá.</p>';
    const stops=path.ids.slice(1).map(get);
    const first=stops[0],blocked=stops.find(locked);
    if(!first)return '';
    const links=stops.map((n,i)=>`<button data-map-select="${esc(n.id)}" class="${locked(n)?'rt-closed':''}">
      <b>${i+1}</b><span>${esc(n.name)}</span><small>${locked(n)?'Bloqueado':cost(get(path.ids[i]),n)+' pasos'}</small></button>`).join('');
    return `<section class="rt-plan">
      <h3>${stops.length} ${stops.length===1?'tramo':'tramos'} · ${path.steps} pasos estimados</h3>
      ${blocked?`<p class="rt-warning">Paso bloqueado en <button data-map-select="${esc(blocked.id)}">${esc(blocked.name)}</button></p>`:''}
      ${stops.length>1?`<details ${stops.length<=3?'open':''}><summary>Recorrido desde ${esc(get(path.ids[0]).name)}</summary>${links}</details>`:''}
      ${!blocked?`<button class="btn-primary map2-go" data-map-travel="${esc(first.id)}" data-map-route="${esc(path.ids.slice(2).join(','))}">${A.UI.icon('boot',18)}<span>${stops.length===1?'Viajar · '+cost(get(path.ids[0]),first)+' pasos':'Viajar hasta el final · '+path.steps+' pasos'}</span></button>`:''}
    </section>`;
  }
  function paint(root,path,here,end){
    const picker=root.querySelector('[data-rt-pick]');
    if(picker)picker.value=end;
    const ids=path?.ids||[],edges=new Map();
    for(let i=1;i<ids.length;i++)edges.set(pair(ids[i-1],ids[i]),locked(get(ids[i])));
    root.querySelectorAll('[data-road]').forEach(el=>{
      el.classList.toggle('rt-active',edges.has(el.dataset.road));
      el.classList.toggle('rt-block',!!edges.get(el.dataset.road));
    });
    root.querySelectorAll('.node').forEach(el=>{
      const id=el.dataset.region;
      el.classList.toggle('rt-stop',id!==here&&ids.includes(id));
      el.setAttribute('aria-pressed',String(id===end));
    });
    const caption=root.querySelector('[data-rt-caption]');
    if(caption)caption.textContent=edges.size?(path.blocks?'Ruta con bloqueos':'Ruta seleccionada'):'Salidas directas';
  }
  A.Routes={plan,picker,exits,itinerary,paint};
})(window.Aventurs);
