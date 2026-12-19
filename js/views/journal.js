/* ============================================================
   Aventurs — Diario de viaje (v3.0)
   Un solo lugar para lo que pasó y lo que falta:
     Misiones  - la historia principal, los encargos y lo terminado
     Crónicas  - lo que hiciste, agrupado por día y por lugar,
                 sin repetir la misma línea diez veces
   Registrado como A.ModalViews.journal y 'chronicles-full'.
   ============================================================ */

(function (A) {
  'use strict';

  const U = () => A.UI;

  const TYPE_ICON = {
    combat: 'swords', loot: 'coins', heal: 'heart', shop: 'shop', travel: 'boot',
    craft: 'anvil', spell: 'book', rest: 'tent', item: 'bag', note: 'feather',
    system: 'star', region: 'pin', quest: 'quest',
  };

  function chronicleIcon(type, size) { return U().icon(TYPE_ICON[type] || 'feather', size || 18, 'px-soft'); }

  // ============================================================
  // Misiones
  // ============================================================

  function chapterTag(q) {
    return q.main ? 'Historia · '+q.chapter+'/'+A.Quests.mainCount() : q.hunt?'Contrato de jefe':q.race?'Prueba de escuela':'Encargo';
  }
  function rewards(q) {
    const r=q.reward||{}, ui=U(), parts=[];
    if(r.xp)parts.push(ui.icon('xp',20)+ui.esc(r.xp)+' XP');
    if(r.coins)parts.push(ui.price(r.coins,19));
    for(const [id,n] of r.items||[]){
      const item=ui.itemData(id);
      parts.push(ui.itemSprite(id,32)+ui.esc(item?.name||id)+(n>1?' × '+ui.esc(n):''));
    }
    if(r.learn){
      const power=A.Schools?.powerOf(r.learn,A.State.player?.raceId);
      parts.push(ui.icon('book',22)+ui.esc(power?.data.name||r.learn));
    }
    return parts.length?`<h4>Recompensas</h4><div class="dv-loot">${parts.map(x=>'<span>'+x+'</span>').join('')}</div>`:'';
  }
  function questBlock(q){
    const ui=U(),Q=A.Quests,st=Q.status(q.id),done=st==='done';
    const giver=A.Data.getById('npcs',q.giver);
    const region=giver&&A.Data.getById('regions',giver.region);
    const targets=(q.objectives||[]).map((o,i)=>{
      const need=o.count||1;
      const pr=done?{have:need,need,done:true}:Q.objectiveProgress(q,i);
      const hint=!pr.done&&Q.objectiveHint(o);
      return `<li><div><span>${ui.esc(Q.objectiveText(o))}</span><b>${pr.have}/${pr.need}</b></div>
        <progress aria-label="${ui.esc(Q.objectiveText(o))}" value="${pr.have}" max="${pr.need}"></progress>
        ${hint?'<small>'+ui.esc(hint)+'</small>':''}</li>`;
    });
    const label={available:'Para aceptar',ready:'Lista para cobrar',active:'En curso',done:'Completada'}[st];
    const epic=q.legendary||q.rarity==='legendary'||(q.reward?.items||[]).some(([id])=>ui.itemData(id)?.rarity==='legendary');
    const where=st==='ready'?'Volvé con':st==='available'?'Hablá con':'Encargo de';
    return `<article class="dv-sheet ${epic?'dv-epic':q.main||q.hunt||q.race?'dv-special':''}">
      <small>${ui.esc(chapterTag(q))} · ${label}${epic?' · Legendaria':''}</small><h3>${ui.esc(q.title)}</h3>
      <p>${ui.esc(q.text||'')}</p>
      ${giver?`<div class="dv-person">${A.Sprites.npcHtml(giver,{size:48})}<div><small>${where}</small><b>${ui.esc(giver.name)}</b><span>${ui.esc(region?.name||'')}</span></div>
      ${region?`<button type="button" data-dv-map="${ui.esc(region.id)}" ${A.State.combat||A.State.traveling?'disabled':''}>${ui.icon('pin',16)} Ver en el mapa</button>`:''}</div>`:''}
      <h4>Objetivos</h4><ul>${targets.join('')}</ul>${rewards(q)}</article>`;
  }

  /** v3.21.6: tu maestro y dónde vive cada maestro de raza. */
  function mastersSec() {
    const S = A.Schools;
    const p = A.State.player;
    if (!S || !S.whereMaster || !p) return '';
    const mine = S.whereMaster(p.raceId);
    const all = S.list().map((s) => ({ race: A.Data.getById('races', s.race), w: S.whereMaster(s.race) })).filter((x) => x.w && x.race);
    const rows = all.map(({ race, w }) => `
          <li class="${race.id === p.raceId ? 'is-mine' : ''}"><b>${U().esc(race.name)}</b><span>${U().esc(w.npc.name)}</span><em>${U().esc(w.region ? w.region.name : '?')}</em></li>`).join('');
    return `
      <section class="journal-sec">
        <h3 class="journal-h">Maestros de raza</h3>
        ${mine ? `<div class="journal-master">
          <span class="journal-master-face">${A.Sprites && A.Sprites.npcHtml ? A.Sprites.npcHtml(mine.npc, { size: 40 }) : ''}</span>
          <span class="journal-master-text">${mine.fem ? 'Tu maestra' : 'Tu maestro'} es <b>${U().esc(mine.npc.name)}</b> y vive en <b>${U().esc(mine.region ? mine.region.name : '?')}</b>. Te enseña ${mine.school.kind === 'discipline' ? 'técnicas' : 'hechizos'} nuevos en los niveles 5, 13 y 21, y te pone una prueba en el 9, el 17 y el 25.</span>
          <button class="btn-secondary btn-sm" data-find-master>${U().icon('pin', 14)}<span>Ver en el mapa</span></button>
        </div>` : ''}
        <details class="journal-masters">
          <summary>Dónde vive cada maestro</summary>
          <ul class="journal-masters-list">${rows}</ul>
        </details>
      </section>`;
  }

  function renderQuests(payload={}) {
    if(!A.Quests)return '';
    const Q=A.Quests, ui=U();
    const groups=[
      ['active','Activas',Q.activeList().slice().sort((a,b)=>Number(Q.status(b.id)==='ready')-Number(Q.status(a.id)==='ready'))],
      ['available','Disponibles',A.Data.quests.filter(q=>Q.status(q.id)==='available').sort((a,b)=>Number(!!b.main)-Number(!!a.main))],
      ['done','Completadas',Q.doneList().slice().reverse()]
    ];
    const [group,,list]=groups.find(g=>g[0]===payload.group)||groups[0];
    const picked=list.find(q=>q.id===payload.pick)||list[0];
    const nx=Q.nextMain(), giver=nx&&A.Data.getById('npcs',nx.quest.giver);
    const location=giver&&A.Data.getById('regions',giver.region);
    const lead=nx?`Capítulo ${nx.quest.chapter} · ${nx.quest.title} · ${nx.status==='locked'?'Nivel '+nx.quest.minLevel+' · ':''}${giver?.name||''} ${location?'en '+location.name:''}`:Q.storyCaughtUp()?'Completaste todos los capítulos publicados.':'';
    return `<div class="dv-wrap">
      <div class="dv-filters">${groups.map(([id,name,rows])=>`<button type="button" data-dv-group="${id}" aria-pressed="${group===id}">${name} <b>${rows.length}</b></button>`).join('')}</div>
      ${group!=='done'&&lead?`<div class="dv-lead">${ui.icon('crown',18)}${ui.esc(lead)}</div>`:''}
      ${picked?`<div class="dv-spread"><div class="dv-index">
      ${list.map(q=>`<button type="button" data-dv-pick="${ui.esc(q.id)}" aria-pressed="${q===picked}">${ui.icon(q.main?'crown':q.hunt?'skull':q.race?'book':'scroll',23)}<span>${ui.esc(q.title)}<small>${Q.status(q.id)==='ready'?'✓ Lista para cobrar':ui.esc(chapterTag(q))}</small></span></button>`).join('')}
      </div><div class="dv-focus" aria-live="polite">${questBlock(picked)}</div></div>`:
      `<p class="dv-empty">${group==='active'?'No hay misiones en curso. Consultá las disponibles.':group==='done'?'Todavía no completaste misiones.':'No hay nuevos encargos para tu nivel.'}</p>`}
      <details class="dv-mentors"><summary>Maestros de las razas</summary>${mastersSec()}</details></div>`;
  }

  /** Agrupa por día y por lugar; las líneas repetidas seguidas se juntan. */
  function groupChronicles(list) {
    const days = [];
    for (const e of list) {
      const day = e.day || 0;
      let d = days[days.length - 1];
      if (!d || d.day !== day) { d = { day, places: [] }; days.push(d); }
      let pl = d.places[d.places.length - 1];
      if (!pl || pl.regionId !== e.regionId) { pl = { regionId: e.regionId, entries: [] }; d.places.push(pl); }
      const last = pl.entries[pl.entries.length - 1];
      if (last && last.text === e.text) last.count += (e.count || 1);
      else pl.entries.push({ ...e, count: e.count || 1 });
    }
    return days;
  }

  function renderChronicles() {
    const all = (A.State.chronicles || []).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if (!all.length) return '<p class="journal-empty">Todavía no pasó nada. Tu historia empieza ahora.</p>';
    const days = groupChronicles(all);
    return days.map((d) => `
      <section class="diary-day">
        <h3 class="diary-day-h">${U().icon('sun', 18)}<span>${d.day ? `Día ${d.day}` : 'Antes'}</span></h3>
        ${d.places.map((pl) => {
          const r = pl.regionId ? A.Data.getById('regions', pl.regionId) : null;
          return `
            <div class="diary-place">
              <div class="diary-place-h">${U().biomeIcon(r, 16)}<span>${U().esc(r ? r.name : 'En el camino')}</span></div>
              <ul class="diary-list">
                ${pl.entries.map((e) => `
                  <li class="diary-entry is-${e.type}">
                    ${chronicleIcon(e.type, 18)}
                    <span class="diary-text">${U().esc(e.text)}</span>
                    ${e.count > 1 ? `<span class="diary-count num">×${e.count}</span>` : ''}
                  </li>`).join('')}
              </ul>
            </div>`;
        }).join('')}
      </section>
    `).join('');
  }

  function render(payload) {
    const tab = payload && payload.tab === 'chronicles' ? payload.tab : 'quests';
    const nActive = A.Quests ? A.Quests.activeList().length : 0;
    return `
      <div class="modal journal" role="dialog" aria-modal="true" aria-label="Diario de viaje">
        <header class="modal-header">
          <h2 class="modal-title">${U().icon('book', 24)}<span>Diario de viaje</span></h2>
          <button class="modal-close x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button>
        </header>
        <nav class="npc2-tabs journal-tabs">
          <button class="npc2-tab ${tab === 'quests' ? 'is-active' : ''}" data-journal-tab="quests">${U().icon('quest', 18)}<span class="tab-label">Misiones</span>${nActive ? `<span class="tab-count num">${nActive}</span>` : ''}</button>
          <button class="npc2-tab ${tab === 'chronicles' ? 'is-active' : ''}" data-journal-tab="chronicles">${U().icon('feather', 18)}<span class="tab-label">Crónicas</span></button>
        </nav>
        <div class="modal-body journal-body">
          ${tab === 'quests' ? renderQuests(payload || {}) : renderChronicles()}
        </div>
      </div>
    `;
  }

  function bind(overlay) {
    overlay.querySelectorAll('[data-dv-group]').forEach(b=>b.addEventListener('click',()=>{
      A.State.openModal('journal',{tab:'quests',group:b.dataset.dvGroup});
    }));
    overlay.addEventListener('click',e=>{
      const map=e.target.closest('[data-dv-map]');
      if(map&&!A.State.combat&&!A.State.traveling){
        const id=map.dataset.dvMap;
        if(!A.Data.getById('regions',id))return;
        A.State.closeModal();A.State.ui.mapFocus=id;A.State.ui.showMap=true;A.Bus.emit('view:changed');
        return;
      }
      const btn=e.target.closest('[data-dv-pick]');
      if(!btn)return;
      const q=A.Data.getById('quests',btn.dataset.dvPick);
      if(!q)return;
      overlay.querySelectorAll('[data-dv-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      const detail=overlay.querySelector('.dv-focus');
      detail.innerHTML=questBlock(q);detail.scrollTop=0;
    });

    overlay.querySelectorAll('[data-journal-tab]').forEach((b) => {
      b.addEventListener('click', () => A.State.openModal('journal', { tab: b.dataset.journalTab }));
    });
  }

  A.ModalViews = A.ModalViews || {};
  A.ModalViews.journal = { render, bind };
  A.ModalViews['chronicles-full'] = { render: () => render({ tab: 'chronicles' }), bind };
  A.Journal = { chronicleIcon, TYPE_ICON };
})(window.Aventurs);
