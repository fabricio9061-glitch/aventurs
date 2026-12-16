/* Grimorio de Aventurs · ficha de escuela, técnicas y pasiva racial. */
(function (A) {
  'use strict';

  const esc = (s) => A.Utils.escapeHtml(String(s == null ? '' : s));
  const icon = (name, size) => (A.ItemSprites ? A.ItemSprites.icon(name, { size: size || 16 }) : '');


  /** Qué hace, en pocas palabras. */
  function whatItDoes(s) {
    const p = A.State.player;
    if (s.damage) return `${A.Schools ? A.Schools.diceOf(s, p) : s.damage} de daño${s.area ? (s.maxTargets ? ` a ${s.maxTargets}` : ' a todos') : ''}${s.stun ? ' y lo deja sin turno' : ''}${s.drain ? ' (la mitad vuelve como vida)' : ''}`;
    if (s.partyBuff) return 'A todo tu grupo';
    if (s.partyHeal) return 'Cura a todo tu grupo';
    if (s.pact) return 'Frenesí ya';
    if (s.sleep) return 'Duerme a los enemigos';
    if (s.hex) return 'Maldice a tu blanco';
    if (s.echo || s.buff) return 'Una mejora para vos';
    if (s.heal) return `Cura ${s.heal}`;
    if (s.effect && A.ItemFx && A.ItemFx.summary) return A.ItemFx.summary({ effect: s.effect, subtype: 'scroll' }) || 'Efecto';
    return 'Efecto';
  }

  function tags(p, s) {
    const out = [];
    const cost = A.Passives ? A.Passives.spellCost(p, s, A.State.combat) : s.manaCost;
    out.push(`<span class="book-tag is-mana">${icon('spell', 12)}${cost} de maná${cost < s.manaCost ? ` <s>${s.manaCost}</s>` : ''}</span>`);
    if (s.cooldown) out.push(`<span class="book-tag is-cd" title="Después de usarlo, lo podés volver a usar ${s.cooldown} turnos después">${icon('hourglass', 12)}Cada ${s.cooldown} turnos</span>`);
    if (s.damage) out.push(s.sure ? '<span class="book-tag is-sure" title="No tira el dado: siempre pega">No falla</span>' : `<span class="book-tag" title="Tira el dado como un arma, con +${(A.Balance && A.Balance.SPELL_HIT) || 2} a tu precisión: puede fallar y, con 20, es crítico (doble daño)">Puede fallar</span>`);
    if (s.area) out.push(`<span class="book-tag">${s.maxTargets ? `A ${s.maxTargets}` : 'A todos'}</span>`);
    if (s.quick) out.push('<span class="book-tag is-sure" title="No gasta tu turno: después atacás o lanzás otro hechizo (uno rápido por turno)">Rápido</span>');
    if (s.hybridOnly) out.push('<span class="book-tag">Solo armas comunes y maná</span>');
    if (s.selfOnly) out.push('<span class="book-tag" title="No se le puede tirar a otro">Solo a vos</span>');
    return out.join('');
  }

  // Primera miniatura: pasiva. Las demás siguen el orden de la escuela.
  const plates = {
    humano:[25,0,26,22,30,5,29,21], elfo:[30,30,24,22,2,13,18,1],
    mediano:[29,2,14,24,33,22,31,25], draconido:[3,12,5,23,27,4,18,3],
    vampiro:[34,4,25,19,0,27,12,34], enano:[32,5,32,24,8,26,23,33],
    orco:[6,6,27,26,8,4,12,5], robot:[7,10,24,21,7,5,18,23],
    goliat:[8,26,22,32,8,5,23,12], minotauro:[9,9,8,22,27,12,32,33],
    gnomo:[21,10,7,22,18,24,0,23], alienigena:[11,18,19,20,0,22,21,11],
    infernal:[12,12,16,23,3,19,0,33], angel:[13,33,28,5,24,18,29,13,22],
    hada:[14,29,22,1,0,14,18,19], licantropo:[1,15,2,1,27,26,4,16],
    elfo_oscuro:[16,34,31,16,2,19,0,22], driade:[17,17,28,5,35,2,4,27,29]
  };
  const elements={arcane:'arcana',light:'de luz',nature:'natural',fire:'de fuego',shadow:'de sombra',holy:'sagrada',ice:'de hielo',water:'de agua',earth:'de tierra',air:'de aire',lightning:'eléctrica'};
  function glyph(n) {
    return `<i class="gr-glyph" aria-hidden="true" style="background-position:${n%6*20}% ${Math.floor(n/6)*20}%"></i>`;
  }
  function status(r,fem) {
    const tutor=fem?'tu maestra':'tu maestro';
    const fee=r.price ? ' · '+(A.Currency?.formatPrice(r.price)||r.price+' de cobre') : '';
    return {known:r.kind==='passive'?'Se activa automáticamente':r.kind==='spell'?'Aprendido':'Aprendida',
      learn:(r.kind==='spell'?'Aprendelo con ':'Aprendela con ')+tutor+fee,trial:'Pedile la prueba a '+tutor,doing:'Prueba en curso',
      ready:'Prueba superada · Volvé con '+tutor,
      level:'Nivel '+r.rank+(r.paid?fee:' · Requiere una prueba')}[r.state]||'';
  }
  function detail(p,r,fem,active,resource) {
    const s=r.data,spell=r.kind==='spell',passive=r.kind==='passive',birth=r.kind==='birth';
    const family=passive?'Pasiva racial':spell?'Magia '+(elements[s.school]||s.school||'racial'):'Técnica';
    const cost=spell?A.Passives.spellCost(p,s,A.State.combat):A.Techniques.costOf(s);
    const fx=spell&&s.statusEffect&&A.ItemFx?.weaponEffectLine?.(s);
    const extra=spell&&s.selfHeal?' Además te cura '+s.selfHeal+' de vida.':'';
    const chips=spell?tags(p,s):passive?'':(birth?'<span class="book-tag">Una vez por pelea</span>':'<span class="book-tag">'+cost+' de energía</span><span class="book-tag">Cada '+s.cd+' turnos</span>')+(s.free?'<span class="book-tag">Podés atacar también</span>':'');
    const summary=spell?whatItDoes(s):'';
    return `<article class="gr-detail" ${active?'':'hidden'}>
      <div class="gr-sky">${glyph(r.tile)}</div>
      <small>${esc(family)}${r.rank===1?' · De nacimiento':r.rank?' · Nv. '+r.rank:''}</small>
      <h3>${esc(r.name)}</h3>
      ${summary&&summary!=='Efecto'?'<strong>'+esc(summary)+'</strong>':''}
      ${chips?'<div class="gr-chips">'+chips+'</div>':''}
      <p>${esc(r.text+extra)}${fx?' '+esc(fx.replace(' al pegar',' al acertar'))+'.':''}</p>
      <b class="gr-state ${r.state==='known'?'gr-known':''}">${esc(status(r,fem))}</b>
      ${!passive&&!birth&&r.state==='known'&&cost>resource?'<p class="gr-warn">Te faltan '+(cost-resource)+(spell?' de maná':' de energía')+'.</p>':''}
    </article>`;
  }
  function renderHtml() {
    const p=A.State.player;
    if(!p)return '';
    const T=A.Techniques, S=A.Schools, sc=S.forPlayer(p);
    const rows=S.powers(p), master=S.masterOf(p.raceId);
    const fem=/^Maestra/.test(master?.roleName||'');
    const art=plates[p.raceId]||[];
    rows.forEach((r,i)=>r.tile=art[i+1]??25);
    for(const id of p.spells||[]){
      if(rows.some(r=>r.id===id))continue;
      const data=A.Data.getById('spells',id);
      if(data)rows.push({id,data,kind:'spell',text:data.description||'',state:'known',name:data.name,tile:{fire:12,light:33,shadow:16,holy:13,nature:17}[data.school]??25});
    }
    const passive=A.Passives.info(p);
    const powers=rows.slice();
    if(passive)powers.push({kind:'passive',state:'known',data:passive,name:passive.name,text:passive.text,tile:art[0]??29});
    if(!powers.length)return '<p>No hay habilidades para mostrar.</p>';
    const active=Math.max(0,powers.findIndex(r=>r.state==='known'));
    const magic=p.hasMagic, max=magic?p.maxMana:T.energyMax(p);
    const combat=A.State.combat;
    const current=magic?p.mana:combat&&!combat.result?T.energyOf(combat,p):max;
    const regen=magic?A.Balance.manaRegenOf(p):null;
    const hint=magic?(regen.turn>0?'+'+A.Balance.regenLabel(regen.turn)+' por turno · +'+Math.round(regen.win*100)+'% al ganar':'Recuperás maná con los golpes que acertás'):'+'+T.energyRegen(p)+' por turno · Empezás con toda la energía';
    const cast=magic&&A.Balance.canCast(p);
    const known=rows.filter(r=>r.state==='known').length;
    const race=A.Data.getById('races',p.raceId);
    return `<div class="gr-book">
      <div class="gr-head">
        ${glyph(25)}<div><small>${esc(race?.name)} · Nivel ${p.level||1}</small><h2>${esc(sc?.name||'Grimorio')}</h2></div>
        <div class="gr-meter ${magic?'':'gr-energy'}"><b>${magic?'Maná':'Energía'}　${current} / ${max}</b>
        <div><i style="width:${Math.min(100,100*current/(max||1))}%"></i></div><span>${esc(hint)}</span></div>
      </div>
      ${cast&&!cast.ok?'<p class="gr-warn">'+esc(cast.why)+'</p>':''}
      <div class="gr-spread">
       <section class="gr-index">
        <div class="gr-title"><b>${magic?'Hechizos':'Técnicas'}</b><span>${known} de ${rows.length} aprendid${magic?'os':'as'}</span></div>
        <div class="gr-grid">${powers.map((r,i)=>`<button type="button" class="gr-choice ${r.kind==='passive'?'gr-passive':rows.length===7&&i===6?'gr-last':''} ${r.state==='known'?'':'gr-locked'}" aria-pressed="${i===active}" data-gr="${i}" title="${esc(status(r,fem))}">
          ${glyph(r.tile)}<span>${esc(r.name)}</span><small>${r.kind==='passive'?'Pasiva racial':r.state==='known'?'✓ '+(r.rank>1?'Nv. '+r.rank:r.rank?'Inicial':'Aprendido'):r.state==='level'?'Nv. '+r.rank:r.state==='learn'?'Aprender':r.state==='ready'?'Volver':'Prueba'}</small></button>`).join('')}</div>
        ${sc?.about?'<p class="gr-about">'+esc(sc.about)+'</p>':''}
       </section>
       <section class="gr-page" aria-live="polite">${powers.map((r,i)=>detail(p,r,fem,i===active,current)).join('')}</section>
      </div>
      ${master?`<footer class="gr-foot">${A.Sprites?.npcHtml?.(master,{size:48})||''}<div><small>${fem?'Maestra':'Maestro'} · ${esc(A.Data.getById('regions',master.region)?.name)}</small><b>${esc(master.name)}</b></div>
       <button type="button" data-find-master>${icon('pin',15)} Ver en el mapa</button></footer>`:''}
    </div>`;
  }
  function bind(root){
    const buttons=root.querySelectorAll('[data-gr]'),details=root.querySelectorAll('.gr-detail');
    buttons.forEach((button,i)=>button.addEventListener('click',()=>{
      buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));details[j].hidden=i!==j;});
    }));
  }
  A.Views=A.Views||{};
  A.Views.Magic={renderHtml,mount(el){el.innerHTML=renderHtml();bind(el);},unmount(){}};
  A.ModalViews=A.ModalViews||{};
  A.ModalViews.magic={render(payload,{modalShell}){
    return modalShell('Libro de magia y habilidades',renderHtml(),{cls:'gr-modal'});
  },bind};
})(window.Aventurs);
