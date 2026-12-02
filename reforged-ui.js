(() => {
  'use strict';
  const PREF_KEY = 'emberfall-ui-prefs-v1';
  const defaults = { guide: true, reducedMotion: false, largeText: false, highContrast: false, compactHud: false, graphicsQuality: 'standard', atmosphere: true, renderScale: 1 };
  let prefs = defaults;
  try { prefs = { ...defaults, ...(JSON.parse(localStorage.getItem(PREF_KEY) || '{}')) }; } catch (_) {}

  const $ = (s, root=document) => root.querySelector(s);
  const make = (html) => { const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };

  const hud = $('.hud-panel');
  if (hud && !$('#huntText')) {
    const materials = $('.material-grid', hud);
    const quick = make('<div class="quick-status-card" aria-label="Quick progression status"><span>HUNT <strong id="huntText">x0</strong></span><span>GEAR <strong id="gearPowerText">0</strong></span><span>GUIDE <strong id="guideModeText">ON</strong></span></div>');
    materials ? hud.insertBefore(quick, materials) : hud.appendChild(quick);
  }

  const rules = $('.combat-rules-row');
  if (rules && !$('#huntBattleText')) rules.appendChild(make('<span id="huntBattleText" class="hunt-chip">HUNT x0</span>'));
  if (rules && !$('#combatCoach')) rules.insertAdjacentElement('afterend', make('<div id="combatCoach" class="combat-coach" aria-live="polite"><small>TACTICAL GUIDE</small><strong>READING THE FIELD...</strong><span>Recommendations are optional and can be disabled in Options.</span></div>'));

  const battleTip = $('.battle-tip');
  if (battleTip && !$('#actionInspector')) battleTip.insertAdjacentElement('beforebegin', make('<div id="actionInspector" class="action-inspector"><small>ACTION INFO</small><strong>Choose an action</strong><span>Hover, focus, or tap an action to see what it does and why it may help.</span></div>'));

  const header = $('.header-actions');
  if (header && !$('#settingsBtn')) {
    const btn=make('<button id="settingsBtn" class="pixel-button compact settings-button" type="button">OPTIONS</button>');
    const reset=$('#resetBtn'); reset ? header.insertBefore(btn, reset) : header.appendChild(btn);
  }
  const mobileRow=$('.mobile-utility-row');
  if (mobileRow && !$('#mobileOptionsBtn')) mobileRow.appendChild(make('<button id="mobileOptionsBtn" class="utility-key" type="button">OPTIONS</button>'));
  if (header && !$('#atlasBtn')) header.insertBefore(make('<button id="atlasBtn" class="pixel-button compact" type="button">WORLD ATLAS</button>'), $('#gearBtn'));
  if (mobileRow && !$('#mobileAtlasBtn')) mobileRow.prepend(make('<button id="mobileAtlasBtn" class="utility-key" type="button">ATLAS</button>'));
  if (header && !$('#trialsBtn')) header.insertBefore(make('<button id="trialsBtn" class="pixel-button compact hidden" type="button">TRIALS</button>'), $('#atlasBtn'));
  if (mobileRow && !$('#mobileTrialsBtn')) mobileRow.prepend(make('<button id="mobileTrialsBtn" class="utility-key hidden" type="button">TRIALS</button>'));

  const screen=$('.screen-wrap');
  if (screen && !$('#settingsScreen')) screen.appendChild(make(`
    <section id="settingsScreen" class="overlay menu-overlay hidden settings-overlay" role="dialog" aria-modal="true" aria-label="Game options">
      <div class="menu-window settings-window">
        <div class="menu-header"><div><p class="eyebrow">PLAYER-FIRST OPTIONS</p><h2>ACCESSIBILITY & UI</h2></div><button id="settingsCloseBtn" class="pixel-button compact" type="button">CLOSE</button></div>
        <p class="menu-copy">These options change presentation only. Combat balance and story progress are not affected.</p>
        <div class="settings-grid">
          <button class="setting-card" data-pref="guide" type="button"><span><strong>TACTICAL GUIDE</strong><small>Highlights a useful response to enemy intent.</small></span><b>ON</b></button>
          <button class="setting-card" data-pref="reducedMotion" type="button"><span><strong>REDUCED MOTION</strong><small>Reduces shakes, flashes, scanlines, and looping effects.</small></span><b>OFF</b></button>
          <button class="setting-card" data-pref="largeText" type="button"><span><strong>LARGE TEXT</strong><small>Increases menu, dialogue, and battle readability.</small></span><b>OFF</b></button>
          <button class="setting-card" data-pref="highContrast" type="button"><span><strong>HIGH CONTRAST</strong><small>Strengthens borders, danger labels, and focus states.</small></span><b>OFF</b></button>
          <button class="setting-card" data-pref="compactHud" type="button"><span><strong>COMPACT HUD</strong><small>Hides secondary map/material information on the side panels.</small></span><b>OFF</b></button>
          <button class="setting-card" data-pref="atmosphere" type="button"><span><strong>ATMOSPHERE</strong><small>Show environmental haze and light.</small></span><b>ON</b></button>
        </div>
        <div class="display-options">
          <label>LANGUAGE <select id="languageSelect"><option value="th">ไทย</option><option value="en">English</option></select></label>
          <label>GRAPHICS QUALITY <select id="graphicsQuality"><option value="low">Low</option><option value="standard">Standard</option><option value="high">High</option></select></label>
          <label>RENDER SCALE <select id="renderScale"><option value="0.75">75%</option><option value="1">100%</option><option value="1.25">125%</option></select></label>
        </div>
        <div class="settings-help"><strong>QUICK COMBAT READ</strong><span>Red = incoming danger · Gold = recommended action · Blue = defense/position · Purple = party/build tools. The guide suggests choices but never makes them for you.</span></div>
      </div>
    </section>`));

  if (screen && !$('#atlasScreen')) screen.appendChild(make(`
    <section id="atlasScreen" class="overlay menu-overlay hidden atlas-overlay" role="dialog" aria-modal="true" aria-labelledby="atlasHeading">
      <div class="menu-window wide atlas-window">
        <div class="menu-header"><div><p class="eyebrow">THE SEVEN ROADS</p><h2 id="atlasHeading">WORLD ATLAS</h2></div><button id="atlasCloseBtn" class="pixel-button compact" type="button">CLOSE</button></div>
        <p class="menu-copy">Choose a destination connected to your current location.</p>
        <div id="atlasDestinations" class="atlas-destinations"></div>
      </div>
    </section>`));

  if (screen && !$('#trialsScreen')) screen.appendChild(make(`
    <section id="trialsScreen" class="overlay menu-overlay hidden trials-overlay" role="dialog" aria-modal="true" aria-labelledby="trialsHeading">
      <div class="menu-window wide trials-window">
        <div class="menu-header"><h2 id="trialsHeading">TRIALS</h2><button id="trialsCloseBtn" class="pixel-button compact" type="button">CLOSE</button></div>
        <div id="trialCheckpoint" class="trial-checkpoint hidden" aria-live="polite">
          <h3 id="trialActiveName"></h3>
          <p id="trialProgress"></p>
          <p id="trialSupplies"></p>
          <div class="trial-checkpoint-actions">
            <button id="trialContinueBtn" class="pixel-button primary" type="button">CONTINUE TRIAL</button>
            <button id="trialRestBtn" class="pixel-button" type="button">REST · 1 RATION</button>
            <button id="trialAbandonBtn" class="pixel-button" type="button">LEAVE TRIAL</button>
          </div>
        </div>
        <div id="trialActivities" class="trial-activities"></div>
      </div>
    </section>`));

  function applyPrefs() {
    document.body.classList.toggle('pref-guide-off', !prefs.guide);
    document.body.classList.toggle('pref-reduced-motion', !!prefs.reducedMotion);
    document.body.classList.toggle('pref-large-text', !!prefs.largeText);
    document.body.classList.toggle('pref-high-contrast', !!prefs.highContrast);
    document.body.classList.toggle('pref-compact-hud', !!prefs.compactHud);
    const guide=$('#guideModeText'); if(guide) guide.textContent=prefs.guide?'ON':'OFF';
    document.querySelectorAll('[data-pref]').forEach(btn=>{
      const on=!!prefs[btn.dataset.pref]; btn.classList.toggle('enabled',on); btn.setAttribute('aria-pressed',String(on));
      const state=btn.querySelector('b'); if(state) state.textContent=on?'ON':'OFF';
    });
    $('#graphicsQuality').value = ['low','standard','high'].includes(prefs.graphicsQuality) ? prefs.graphicsQuality : 'standard';
    $('#renderScale').value = [0.75,1,1.25].includes(Number(prefs.renderScale)) ? String(prefs.renderScale) : '1';
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (_) {}
    window.dispatchEvent(new CustomEvent('emberfall:preferences', { detail: { ...prefs } }));
  }
  let optionsOpener=null;
  function openOptions(event){
    if(!$('#atlasScreen').classList.contains('hidden') || !$('#trialsScreen').classList.contains('hidden')) return;
    optionsOpener=event?.currentTarget || document.activeElement;
    $('#settingsScreen').classList.remove('hidden'); $('#settingsCloseBtn').focus();
  }
  function closeOptions(){ $('#settingsScreen').classList.add('hidden'); optionsOpener?.focus(); }
  $('#settingsBtn')?.addEventListener('click',openOptions); $('#mobileOptionsBtn')?.addEventListener('click',openOptions); $('#settingsCloseBtn')?.addEventListener('click',closeOptions);
  document.querySelectorAll('[data-pref]').forEach(btn=>btn.addEventListener('click',()=>{ prefs={...prefs,[btn.dataset.pref]:!prefs[btn.dataset.pref]}; applyPrefs(); }));
  $('#graphicsQuality').addEventListener('change', e=>{ prefs.graphicsQuality=e.target.value; applyPrefs(); });
  $('#renderScale').addEventListener('change', e=>{ prefs.renderScale=Number(e.target.value); applyPrefs(); });
  const updateLanguage = () => {
    const language=window.EmberfallI18n?.language || 'en';
    $('#languageSelect').value=language;
    document.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language)));
    if(!$('#atlasScreen').classList.contains('hidden')) renderAtlas();
    if(!$('#trialsScreen').classList.contains('hidden')) renderTrials();
  };
  $('#languageSelect').addEventListener('change',e=>window.EmberfallI18n?.setLanguage(e.target.value));
  document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>window.EmberfallI18n?.setLanguage(button.dataset.language)));
  window.addEventListener('emberfall:languagechange',updateLanguage);
  updateLanguage();

  let atlasOpener=null;
  const translate = value => window.EmberfallI18n?.t?.(value) || value;
  function closeAtlas(){ $('#atlasScreen').classList.add('hidden'); atlasOpener?.focus(); }
  function renderAtlas(){
    const list=$('#atlasDestinations'); list.replaceChildren();
    const data=window.EmberfallBridge?.atlas?.();
    if(!data) return;
    const order = destination => destination.current ? 0 : destination.available ? (destination.expedition ? 1 : 2) : 3;
    [...data.destinations].sort((a,b)=>order(a)-order(b)).forEach(destination=>{
      const card=document.createElement('button'); card.type='button'; card.className='atlas-destination';
      card.disabled=!destination.available;
      const name=document.createElement('strong'); name.textContent=translate(destination.name);
      const subtitle=document.createElement('span'); subtitle.textContent=translate(destination.subtitle || '');
      const status=document.createElement('small');
      status.textContent=translate(destination.current ? 'CURRENT LOCATION' : destination.available ? 'TRAVEL' : destination.reason || 'UNAVAILABLE');
      card.append(name,subtitle,status);
      if(destination.visited && !destination.current) {
        const visited=document.createElement('small'); visited.textContent=translate('VISITED'); card.appendChild(visited);
      }
      if(destination.objectives) {
        const discoveries=document.createElement('small');
        discoveries.textContent=translate('Discoveries {0}/{1}').replace('{0}',destination.objectives.resolved).replace('{1}',destination.objectives.total);
        card.appendChild(discoveries);
      } else if(destination.encounter) {
        const labels={unresolved:'FRONTIER ENCOUNTER',secured:'DISCOVERY SECURED',lost:'DISCOVERY LOST'};
        const encounter=document.createElement('small'); encounter.textContent=translate(labels[destination.encounter]); card.appendChild(encounter);
      }
      card.addEventListener('click',()=>{ if(window.EmberfallBridge?.travel?.(destination.id)) closeAtlas(); else renderAtlas(); });
      list.appendChild(card);
    });
  }
  function openAtlas(event){
    if(!window.EmberfallBridge?.snapshot?.().canOpenAtlas) return;
    atlasOpener=event?.currentTarget || document.activeElement;
    renderAtlas(); $('#atlasScreen').classList.remove('hidden'); $('#atlasCloseBtn').focus();
  }
  $('#atlasBtn').addEventListener('click',openAtlas); $('#mobileAtlasBtn').addEventListener('click',openAtlas); $('#atlasCloseBtn').addEventListener('click',closeAtlas);

  let trialsOpener=null;
  function closeTrials(){
    $('#trialsScreen').classList.add('hidden');
    if(trialsOpener?.isConnected && !trialsOpener.disabled) trialsOpener.focus();
  }
  function renderTrials(){
    const data=window.EmberfallBridge?.trials?.();
    if(!data) return;
    [$('#trialsBtn'),$('#mobileTrialsBtn')].forEach(button=>{
      button.classList.toggle('hidden',!data.available);
      button.disabled=!data.canOpen;
    });
    const active=data.active;
    $('#trialCheckpoint').classList.toggle('hidden',!active);
    $('#trialActivities').classList.toggle('hidden',!!active);
    if(active) {
      $('#trialActiveName').textContent=translate(active.name);
      $('#trialProgress').textContent=translate('Encounter {0} of {1}').replace('{0}',active.round).replace('{1}',active.total);
      $('#trialSupplies').textContent=active.format==='gauntlet' ? translate('Rest supplies: {0}').replace('{0}',active.supplies)
        : active.format==='riddle' ? translate('Passing checks: {0}').replace('{0}',active.passed) : '';
      $('#trialContinueBtn').disabled=active.phase!=='between';
      $('#trialRestBtn').classList.toggle('hidden',active.format!=='gauntlet');
      $('#trialRestBtn').disabled=!active.canRest;
      return;
    }
    const list=$('#trialActivities'); list.replaceChildren();
    data.activities.forEach(activity=>{
      const card=document.createElement('article'); card.className='trial-card';
      const name=document.createElement('h3'); name.textContent=translate(activity.name);
      const description=document.createElement('p'); description.textContent=translate(activity.description);
      const record=document.createElement('p'); record.className='trial-record';
      const results=[translate('Completions: {0}').replace('{0}',activity.completions)];
      if(activity.best) results.push(translate('Best progress: {0}').replace('{0}',activity.best));
      if(activity.record.bestTurns) results.push(translate('Fewest turns: {0}').replace('{0}',activity.record.bestTurns));
      record.textContent=results.join(' · ');
      const start=document.createElement('button'); start.type='button'; start.className='pixel-button';
      start.textContent=translate('BEGIN TRIAL'); start.disabled=!data.canOpen;
      start.addEventListener('click',()=>{
        if(window.EmberfallBridge?.trial?.(activity.id)) closeTrials();
        else renderTrials();
      });
      card.append(name,description,record,start);
      list.appendChild(card);
    });
  }
  function openTrials(event){
    if(!window.EmberfallBridge?.trials?.().canOpen) return;
    trialsOpener=event?.currentTarget || document.activeElement;
    renderTrials(); $('#trialsScreen').classList.remove('hidden'); $('#trialsCloseBtn').focus();
  }
  $('#trialsBtn').addEventListener('click',openTrials);
  $('#mobileTrialsBtn').addEventListener('click',openTrials);
  $('#trialsCloseBtn').addEventListener('click',closeTrials);
  $('#trialContinueBtn').addEventListener('click',()=>{
    if(window.EmberfallBridge?.continueTrial?.()) closeTrials();
    else renderTrials();
  });
  $('#trialRestBtn').addEventListener('click',()=>{ window.EmberfallBridge?.restTrial?.(); renderTrials(); });
  $('#trialAbandonBtn').addEventListener('click',()=>{
    if(window.EmberfallBridge?.abandonTrial?.()) closeTrials();
    else renderTrials();
  });
  window.addEventListener('emberfall:trialschange',()=>{
    renderTrials();
    const dialog=$('#trialsScreen');
    if(!dialog.classList.contains('hidden')&&!dialog.contains(document.activeElement)){
      const continueButton=$('#trialContinueBtn');
      const target=continueButton.getClientRects().length&&!continueButton.disabled ? continueButton : $('#trialsCloseBtn');
      target.focus();
    }
  });

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !$('#trialsScreen').classList.contains('hidden')) { closeTrials(); e.preventDefault(); return; }
    if(e.key==='Escape' && !$('#atlasScreen').classList.contains('hidden')) { closeAtlas(); e.preventDefault(); return; }
    if(e.key==='Escape' && !$('#settingsScreen').classList.contains('hidden')) { closeOptions(); e.preventDefault(); return; }
    const activeDialog=!$('#trialsScreen').classList.contains('hidden') ? $('#trialsScreen') : !$('#atlasScreen').classList.contains('hidden') ? $('#atlasScreen') : !$('#settingsScreen').classList.contains('hidden') ? $('#settingsScreen') : null;
    if(activeDialog) {
      if(e.key==='Tab') {
        const controls=[...activeDialog.querySelectorAll('button:not(:disabled), select:not(:disabled)')]
          .filter(control=>control.getClientRects().length);
        const first=controls[0], last=controls[controls.length-1];
        if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
      if(e.key.toLowerCase()==='o' && activeDialog.id==='settingsScreen' && e.target.tagName!=='SELECT'){ e.preventDefault(); closeOptions(); }
      return;
    }
    if(e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if(e.key.toLowerCase()==='o'){ e.preventDefault(); openOptions(); }
    if(e.key.toLowerCase()==='l' && $('#atlasScreen').classList.contains('hidden')){ e.preventDefault(); openAtlas(); }
    if(e.key.toLowerCase()==='j'){ e.preventDefault(); openTrials(); }
  });

  const info={attack:'Timed weapon attack. Better timing increases damage, stagger, and Momentum.',skill1:'Job Skill I. Costs MP and uses your class identity.',skill2:'Job Skill II. Stronger MP skill with damage, healing, or status effects.',weaponTechnique:'Weapon-specific active technique. Costs Stamina and has a short cooldown.',guard:'Recover MP and Stamina, build Ward, and reduce incoming damage.',dodge:'Spend Stamina to shift range and attempt to evade the next hit.',parry:'Spend Stamina to counter a readable incoming attack.',execute:'Spend Momentum on a finisher against wounded, staggered, or broken enemies.',potion:'Consume a potion to restore HP.',bomb:'Consume a Crown Bomb for strong fire damage and stagger.',burst:'Spend full Momentum on your job-specific ultimate.',tactic:'Cycle stance to trade offense, defense, and critical chance.',inspire:'Spend Inspiration to gain advantage on the next weapon attack.',companion:'Call your companion. At Bond 20+ and 70 Momentum this becomes a stronger Covenant Surge.',reaction:'Ready your unique class reaction for the next incoming attack.',position:'Cycle CLOSE / MID / FAR range. Weapon and enemy effectiveness change with distance.',environment:'Use the battlefield feature once for damage, control, healing, or resources.',partyTactic:'Cycle Assault / Guardian / Support companion doctrine.',oil:'Throw oil to coat the enemy, then ignite it with fire or a spark.',ignite:'Ignite oil with a spark to cause an explosion.',douse:'Throw water to extinguish fire or soak the enemy.',snare:'Set a snare to disrupt a charging enemy.'};
  document.querySelectorAll('[data-action]').forEach(btn=>{
    const text=info[btn.dataset.action]; if(text){btn.title=text;btn.setAttribute('aria-description',text);}
    const show=()=>{const box=$('#actionInspector');if(!box||!text)return;box.innerHTML=`<small>ACTION INFO</small><strong>${btn.textContent.trim()}</strong><span>${text}</span>`;};
    btn.addEventListener('pointerenter',show);btn.addEventListener('focus',show);btn.addEventListener('pointerdown',show);
  });
  applyPrefs();
})();
