import { setupScenarioNotes } from './scenario-notes.mjs';
import { HARDWARE } from '../data/hardware.mjs';
import { EQUATIONS } from '../data/science.mjs';
import { distanceMarkup, setupDistance } from './distance-view.mjs';
import { costMarkup, setupCost } from './cost-view.mjs';
import { setupClearanceLearning } from './learning-view.mjs';
import { localized as l, tr, setUiLanguage, escapeHtml as e, renderMath } from './ui.mjs';

function integrityMarkup(){
  return `<section class="evidence-strip page-width" aria-label="Scientific evidence status"><div><span class="evidence-tag established">${l('ESTABLISHED','ETABLERET')}</span><p>${l('Event sensors and on-chip plasticity exist.','Hændelsessensorer og plasticitet på chip findes.')}</p></div><div><span class="evidence-tag proposed">${l('PROPOSED','FORESLÅET')}</span><p>${l('The integrated control architecture is a research proposal.','Den integrerede kontrolarkitektur er et forskningsforslag.')}</p></div><div><span class="evidence-tag theory">${l('THEORETICAL','TEORETISK')}</span><p>${l('Power, range and switching calculations use stated assumptions.','Effekt, rækkevidde og overtagelse beregnes ud fra angivne antagelser.')}</p></div><div><span class="evidence-tag unknown">${l('NOT YET VALIDATED','ENDNU IKKE VALIDERET')}</span><p>${l('No integrated SpikeNav flight results are reported.','Ingen integrerede SpikeNav-flyveresultater er rapporteret.')}</p></div></section>`;
}

function referencesMarkup(){
  return `<section class="references-section section-space page-width" id="references" aria-labelledby="references-title"><div class="section-heading"><div><h2 id="references-title">${l('References','Kilder')}</h2></div><p>${l('Same references as the poster.','Samme referencer som posteren.')}</p></div></section>`;
}

function renderHardware(){
  const selected=document.querySelector('[data-component][aria-pressed=true]')?.dataset.component ?? 'event';
  document.querySelector('.component-detail').innerHTML=HARDWARE.map(h=>`<article id="product-${h.id}" data-product-panel="${h.id}" aria-labelledby="${h.id}-title" ${h.id===selected?'':'hidden'}><div class="product-top"><span class="eyebrow">${e(h.maker)}</span><span class="evidence-tag established">${tr('SOURCED HARDWARE','DOKUMENTERET HARDWARE')}</span></div><div class="hardware-product-layout"><div><h3 id="${h.id}-title">${e(h.name)}</h3><p class="part-number">${e(tr(h.variant,h.daVariant))}</p></div><figure class="hardware-photo">${h.image?`<img src="${h.image}" alt="${e(tr(h.imageCaption,h.daImageCaption))}" loading="lazy" width="240" height="180"><figcaption>${e(tr(h.imageCaption,h.daImageCaption))}</figcaption>`:`<svg aria-hidden="true" viewBox="0 0 32 32"><use href="#i-${h.icon}"/></svg><figcaption>${tr('Could not be verified: exact-model product photograph.','Kunne ikke verificeres: produktfoto af præcis model.')}</figcaption>`}</figure></div><p class="product-description">${e(tr(h.role,h.daRole))}</p><dl class="spec-grid">${h.specs.map(s=>`<div><dt>${e(tr(s.en,s.da))}</dt><dd>${s.value===null?tr('Not publicly available','Ikke offentligt tilgængelig'):e(tr(s.value,s.daValue))}</dd></div>`).join('')}</dl><div class="hardware-assessment"><div><h4>${tr('Why it is a candidate','Hvorfor den er en kandidat')}</h4><p>${e(tr(h.benefit,h.daBenefit))}</p></div><div><h4>${tr('Limits & integration gaps','Begrænsninger og integrationshuller')}</h4><p>${e(tr(h.limit,h.daLimit))}</p></div></div></article>`).join('');
  // If a manufacturer download was blocked, expose an honest fallback instead of a broken image.
  document.querySelectorAll('.hardware-photo img').forEach(img=>img.addEventListener('error',()=>{
    img.hidden=true;
    img.closest('figure').querySelector('figcaption').textContent=tr('Could not be verified: product image could not be loaded.','Kunne ikke verificeres: produktfoto kunne ikke indlæses.');
  }));
}

function setupPrompt(){
  const dialog=document.querySelector('#prompt-dialog');
  const open=document.querySelector('#prompt-open');
  const close=document.querySelector('#prompt-close');
  let cached=null;
  open.addEventListener('click',async()=>{
    dialog.showModal();close.focus();
    if(cached!==null){document.querySelector('#prompt-text').textContent=cached;return;}
    document.querySelector('#prompt-text').textContent=tr('Loading the original prompt…','Indlæser den oprindelige prompt…');
    try{
      const response=await fetch('original-prompt.txt');
      if(!response.ok)throw new Error('Prompt file unavailable');
      cached=await response.text();document.querySelector('#prompt-text').textContent=cached;
    }catch{
      document.querySelector('#prompt-text').textContent=tr('The prompt could not be loaded. Use the “Download original prompt” link to open the plain-text file.','Prompten kunne ikke indlæses. Brug linket til den oprindelige tekstfil.');
    }
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
}

export function initResearch(){
  document.querySelector('.hero').insertAdjacentHTML('afterend',integrityMarkup());
  document.querySelector('#mission').insertAdjacentHTML('beforebegin',distanceMarkup());
  document.querySelector('#project').insertAdjacentHTML('beforebegin',costMarkup()+referencesMarkup());
  const distance=setupDistance();
  const cost=setupCost();
  const learning=setupClearanceLearning();
  const scenarios=setupScenarioNotes();
  setupPrompt();
  document.querySelector('.learning-equation').dataset.equation=EQUATIONS.learning;
  document.querySelector('.model-notes-grid > div').insertAdjacentHTML('afterbegin',`<div class="poster-equations"><span class="evidence-tag theory">${tr('EXACT POSTER EQUATIONS','POSTERENS PRÆCISE LIGNINGER')}</span><div data-equation="${EQUATIONS.baseline}"></div><div data-equation="${EQUATIONS.proposed}"></div><div data-equation="${EQUATIONS.gain}"></div></div>`);
  document.querySelector('.model-notes-grid > div > h3').insertAdjacentHTML('beforebegin',`<p class="field-hint">${l('The editable extension below separates the per-unit LiDAR power and adds inactive power; the original equations above use the combined two-sensor budget and assume zero inactive power.','Den redigerbare udvidelse nedenfor adskiller LiDAR-effekt pr. enhed og tilføjer inaktiv effekt. De oprindelige ligninger ovenfor bruger det samlede budget for to sensorer og antager nul inaktiv effekt.')}</p>`);
  renderMath();
  return {
    setLanguage(language){
      setUiLanguage(language);
      renderHardware(); distance.render(); cost.render(); learning.render(); scenarios.render(); renderMath();
    },
  };
}
