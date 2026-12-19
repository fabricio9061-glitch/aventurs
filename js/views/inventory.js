// Aventurs · Inventario y equipo
(function (A) {
  'use strict';
  const slots = { weapon: 'Arma', armor: 'Armadura', accessory: 'Accesorio', bag: 'Mochila' };
  const groups = { all:'Todo', gear:'Equipo', consumable:'Consumo', scroll:'Pergaminos', material:'Materiales', other:'Otros' };
  const esc = v => A.Utils.escapeHtml(String(v ?? ''));
  const clean = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const pic = (d,size) => A.ItemSprites.html(d,{size});
  const rank = d => A.Balance.RARITY[d.rarity] || A.Balance.RARITY.common;
  const rarity = d => 'iv-' + (A.Balance.RARITY[d.rarity] ? d.rarity : 'common');
  const forge = d => A.Oficios?.levelOf(A.State.player,d.id) || 0;
  const name = d => esc(d.name) + (forge(d) ? ` +${forge(d)}` : '');
  const bag = () => A.Data.getById('bags',A.State.player.bagId || 'bag_basic');
  const worn = k => k === 'bag' ? bag() : A.Inventory.resolveData(A.State.player.equipment?.[k]);
  function list(q) {
    const rows = [];
    const search = clean(q.search.trim());
    A.State.player.inventory.forEach(({itemId,qty},i)=>{
      const d = A.Inventory.resolveData(itemId);
      if (!d || d.subtype === 'coin') return;
      const k = A.Inventory.classifyItem(itemId);
      const group = slots[k] ? 'gear' : groups[k] ? k : 'other';
      if (q.group !== 'all' && group !== q.group) return;
      if (!clean([d.name,slots[k],rank(d).label,groups[group]].join(' ')).includes(search)) return;
      rows.push({d,k,qty,key:'i'+i});
    });
    if(q.sort === 'name') rows.sort((a,b)=>a.d.name.localeCompare(b.d.name,'es'));
    if(q.sort === 'rare') rows.sort((a,b)=>rank(b.d).order-rank(a.d).order);
    if(q.sort === 'level') rows.sort((a,b)=>(b.d.tier||0)-(a.d.tier||0));
    return rows;
  }
  function facts(d,k) {
    const b = A.Oficios?.bonusAt(k,forge(d)) || {};
    if(k === 'bag') return [(d.slots && !d.equipsBag ? d.slots : A.Data.getById('bags',d.equipsBag)?.slots) + ' espacios'];
    if(k === 'accessory') return A.Accessories.describe(d);
    if(k === 'weapon' || k === 'armor'){
      const lines = k === 'weapon'
        ? ['Daño '+d.damage+(b.damage ? '+'+b.damage : ''), 'Precisión '+((d.precision||0)+(b.precision||0))]
        : ['Defensa '+((d.dodge||0)+(b.defense||0)), 'Armadura '+((d.defense||0)+(b.armor||0))];
      if(d.mana) lines.push('Maná +'+d.mana);
      if(k === 'armor' && A.Balance.armorSpellPower?.(d)) lines.push('Poder mágico +'+A.Balance.armorSpellPower(d)); // v3.183.0
      lines.push('Peso '+(d.weight||0));
      return lines;
    }
    return [];
  }
  function blocked({d,k,equipped}) {
    if(A.State.combat && !A.State.combat.result) return 'Esperá a que termine el combate.';
    if(k === 'bag') {
      if(d.equipsBag === bag()?.id) return 'Ya llevás esta mochila.';
      if(A.Data.getById('bags',d.equipsBag)?.slots < A.State.inventoryUsedSlots()) return 'Tus objetos no entran en esta mochila.';
      return '';
    }
    if(equipped) return A.State.inventoryHasSpaceFor(d.id) ? '' : 'Necesitás más espacio para guardar esta pieza.';
    return A.Inventory.cantEquipWhy(d.id);
  }
  function detail(row) {
    if(!row) return '<div class="iv-empty">Elegí una pieza equipada o un objeto de la mochila.</div>';
    const {d,k,qty,equipped} = row;
    const current = !equipped && slots[k] && worn(k);
    const direct = slots[k] && !(equipped && k === 'bag');
    const why = direct ? blocked(row) : '';
    const stats = it => facts(it,k).map(t=>`<span>${esc(t)}</span>`).join('');
    return `<article data-iv-current="${esc(d.id)}" class="iv-detail ${rarity(d)}">
      <div class="iv-card">
        <div class="iv-art">${pic(d,84)}</div>
        <small>${equipped ? 'En uso · ' : ''}${esc(rank(d).label)}${d.tier ? ' · Nv. '+Number(d.tier) : ''}</small>
        <h3>${name(d)}</h3>
        <div class="iv-stats">${stats(d)}</div>
        ${current ? `<div class="iv-versus"><small>Ahora llevás</small><strong>${pic(current,32)}${name(current)}</strong><div class="iv-stats">${stats(current)}</div></div>` : ''}
        <p>${esc(d.description)}</p>
        ${!equipped ? `<small>${qty} × ${esc(d.name)} · ${A.State.itemSlots(d.id) === 1 ? '1 espacio' : A.State.itemSlots(d.id)+' espacios'}</small>` : ''}
      </div>
      <footer>${why ? `<p>${esc(why)}</p>` : ''}
        ${direct ? `<button class="iv-primary" data-iv-change ${why ? 'disabled' : ''}>${equipped ? 'Quitar' : current ? 'Cambiar' : 'Equipar'}</button>` : ''}
        <button data-iv-detail>${direct ? 'Ver ficha' : equipped ? 'Gestionar mochila' : 'Ver acciones'}</button>
      </footer></article>`;
  }
  function content(q) {
    const rows = list(q);
    const gear = Object.keys(slots).map(k=>({d:worn(k),k,key:k,equipped:true}));
    const selected = [...gear,...rows].find(r=>r.d && r.key===q.key) || rows[0] || (!q.search && q.group==='all' && gear.find(r=>r.d));
    const used = A.State.inventoryUsedSlots(), cap = A.State.inventoryCapacity();
    const mark = r => `data-iv-key="${r.key}" aria-pressed="${r===selected}"`;
    const html = `<div class="iv-left">
      <div class="iv-gear">${gear.map(r=>`<button ${mark(r)} ${r.d ? '' : 'disabled'} title="${r.d ? name(r.d) : slots[r.k]}">
        ${r.d ? pic(r.d,38) : '<span>◇</span>'}<span><small>${slots[r.k]}</small>${r.d ? name(r.d) : 'Libre'}</span></button>`).join('')}</div>
      <div class="iv-cap ${used>=cap ? 'iv-full' : ''}"><b>${esc(bag()?.name)}</b><progress value="${used}" max="${cap}"></progress><strong>${used}/${cap}</strong></div>
      <nav aria-label="Categorías">${Object.entries(groups).map(([key,label])=>`<button data-iv-group="${key}" aria-pressed="${key===q.group}">${label}</button>`).join('')}</nav>
      <div class="iv-cells">${rows.map(r=>`<button class="${rarity(r.d)}" ${mark(r)} title="${name(r.d)}" aria-label="${name(r.d)}, cantidad ${r.qty}">
        ${pic(r.d,44)}${r.qty>1 ? `<b>×${r.qty}</b>` : ''}${forge(r.d) ? `<i>+${forge(r.d)}</i>` : ''}${A.State.itemSlots(r.d.id)>1 ? '<small>◆◆</small>' : ''}</button>`).join('') || '<p class="iv-empty">No hay objetos en esta selección.</p>'}</div>
      <div class="iv-bottom"><span>${rows.length} ${rows.length===1?'objeto':'objetos'} · ◆◆ ocupa dos espacios</span>${A.Currency.walletHtml(16)}</div>
    </div>${detail(selected)}`;
    return {html,selected};
  }
  function initial(){return {group:'all',sort:'original',search:'',key:''};}
  function render(){
    return `<section class="modal iv-panel" role="dialog" aria-modal="true" aria-labelledby="iv-title">
      <header><h2 id="iv-title">Inventario</h2>
        <input type="search" maxlength="80" placeholder="Buscar objeto…" aria-label="Buscar objeto">
        <select aria-label="Ordenar objetos"><option value="original">Orden original</option><option value="name">Nombre</option><option value="rare">Rareza</option><option value="level">Nivel</option></select>
        <button class="x-close" data-modal-close aria-label="Cerrar inventario" title="Cerrar (Esc)">×</button>
      </header>
      <div class="iv-stage">${content(initial()).html}</div>
      <div class="iv-status" role="status"></div>
    </section>`;
  }
  function bind(overlay) {
    const root = overlay.querySelector('.iv-panel'), stage = root.querySelector('.iv-stage');
    const input = root.querySelector('input'), select = root.querySelector('select');
    const q = initial();
    function update(focus, message='',keep=false){
      const top = keep ? stage.querySelector('.iv-cells').scrollTop : 0;
      stage.innerHTML = content(q).html;
      stage.querySelector('.iv-cells').scrollTop = top;
      root.querySelector('.iv-status').textContent = message;
      if(focus) stage.querySelector(focus)?.focus({preventScroll:true});
    }
    input.addEventListener('input',()=>{q.search=input.value;q.key='';update();});
    select.addEventListener('change',()=>{q.sort=select.value;q.key='';update();});
    stage.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn || btn.disabled) return;
      const {ivKey,ivGroup}=btn.dataset;
      if(ivGroup){
        q.group=ivGroup;q.key='';update(`[data-iv-group="${ivGroup}"]`);return;
      }
      if(ivKey){
        q.key=ivKey;update(`[data-iv-key="${ivKey}"]`,'',true);return;
      }
      const row=content(q).selected;
      if(!row || stage.querySelector('[data-iv-current]')?.dataset.ivCurrent !== row.d.id){
        q.key='';update(null,'La mochila cambió. Elegí el objeto de nuevo.');return;
      }
      const {d,k,equipped}=row;
      if(btn.hasAttribute('data-iv-detail')){
        if(equipped && k==='bag') A.State.openModal('equipped-bag',{bagId:d.id});
        else A.State.openModal('item-detail',{itemId:d.id,equipped:!!equipped});
        return;
      }
      if(!btn.hasAttribute('data-iv-change') || blocked(row)) return;
      const ok=equipped ? A.Inventory.unequip(k) : k==='bag' ? A.Inventory.use(d.id) : A.Inventory.equip(d.id);
      if(ok && equipped) A.State.addChronicle({type:'item',text:`Guardaste ${d.name} en la mochila.`});
      q.key=ok && !equipped ? k : '';
      update('[data-iv-key][aria-pressed="true"]',ok ? (equipped?'Guardaste ':'Equipaste ')+d.name+'.' : 'No se pudo cambiar el equipo.');
    });
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.stopPropagation();e.preventDefault();A.State.closeModal();return;}
      if(e.key!=='Tab') return;
      const focusable=root.querySelectorAll('button:not(:disabled),input,select');
      const first=focusable[0], last=focusable[focusable.length-1];
      if(e.shiftKey && e.target===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey && e.target===last){e.preventDefault();first.focus();}
    });
    root.querySelector('[data-modal-close]').focus();
  }
  A.ModalViews=A.ModalViews||{};
  A.ModalViews.inventory={render,bind};
  A.Views=A.Views||{};
  A.Views.Inventory={mount(){A.State.openModal('inventory');},unmount(){}};
})(window.Aventurs);
