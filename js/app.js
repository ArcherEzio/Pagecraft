
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORAGE='pagecraft-studio-projects-v1';
const TEMPLATE_STORAGE='pagecraft-studio-templates-v1';
const THEME_STORAGE='pagecraft-studio-theme-v2';
let currentTheme='dark';
function applyTheme(theme,persist=true){
 currentTheme=theme==='dark'?'dark':'light';
 const dark=currentTheme==='dark';
 document.body.classList.toggle('dark-theme',dark);
 document.documentElement.dataset.theme=currentTheme;
 const buttons=[$('#themeBtn'),$('#guidedThemeBtn'),$('#welcomeThemeBtn')];
 buttons.forEach(b=>{
  if(!b)return;
  b.innerHTML=dark?'<span class="ico" aria-hidden="true">☼</span><span class="word">Light mode</span>':'<span class="ico" aria-hidden="true">☾</span><span class="word">Dark mode</span>';
  b.title=dark?'Switch to light mode':'Switch to dark mode';
  b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-pressed',String(dark));
 });
 if(persist){try{localStorage.setItem(THEME_STORAGE,currentTheme)}catch(e){}}
}
function loadSavedTheme(){let theme='dark';try{const stored=localStorage.getItem(THEME_STORAGE);if(stored==='dark'||stored==='light')theme=stored}catch(e){}applyTheme(theme,false)}
const FONT_PRO=[['Inter','Inter,Arial,sans-serif'],['Arial','Arial,Helvetica,sans-serif'],['Lato','Lato,Arial,sans-serif'],['Source Sans 3','"Source Sans 3",Arial,sans-serif']];
const FONT_STYLE=[['Cormorant Garamond','"Cormorant Garamond",Georgia,serif'],['Cinzel','Cinzel,serif'],['Playfair Display','"Playfair Display",Georgia,serif'],['Bodoni Moda','"Bodoni Moda",Didot,serif'],['IM Fell English','"IM Fell English",Georgia,serif'],['Marcellus','Marcellus,Georgia,serif'],['Great Vibes','"Great Vibes",cursive']];
const ALL_FONTS=[...FONT_PRO,...FONT_STYLE];
const DECORATION_VARIANTS=[['fine-weave','Fine weave'],['ink-strokes','Abstract strokes'],['corner-lines','Corner lines']];
const BUTTON_SHAPES=[['roundedRect','Rounded rectangle'],['rectangle','Rectangle'],['pill','Pill'],['circle','Circle'],['oval','Oval'],['hexagon','Hexagon'],['pentagon','Pentagon'],['diamond','Diamond'],['chevron','Chevron'],['arrow','Arrow'],['parallelogram','Parallelogram'],['trapezoid','Trapezoid'],['heptagon','Heptagon'],['octagon','Octagon'],['star','Star'],['starburst','Starburst'],['tag','Tag'],['ticket','Ticket'],['speech','Speech bubble'],['notched','Notched rectangle'],['cross','Cross'],['polygon','Regular polygon']];
let DESIGN_LIBRARY=null;
const SURFACE_FINISHES=[
 ['matte','Matte'],['glossy','Glossy'],['metallic','Metallic'],['brushed-metal','Brushed metal'],['satin','Satin'],['paper','Textured paper'],['ceramic','Glazed ceramic'],['frosted','Frosted glass']
];
// Shared, named colour families. HEX entry remains available for precise custom values.
let PC_COLOR_FAMILIES={
 red:{name:'Red',shades:{50:'#FEF2F2',100:'#FEE2E2',200:'#FECACA',300:'#FCA5A5',400:'#F87171',500:'#EF4444',600:'#DC2626',700:'#B91C1C',800:'#991B1B',900:'#7F1D1D'}},
 orange:{name:'Orange',shades:{50:'#FFF7ED',100:'#FFEDD5',200:'#FED7AA',300:'#FDBA74',400:'#FB923C',500:'#F97316',600:'#EA580C',700:'#C2410C',800:'#9A3412',900:'#7C2D12'}},
 yellow:{name:'Yellow',shades:{50:'#FEFCE8',100:'#FEF9C3',200:'#FEF08A',300:'#FDE047',400:'#FACC15',500:'#EAB308',600:'#CA8A04',700:'#A16207',800:'#854D0E',900:'#713F12'}},
 green:{name:'Green',shades:{50:'#F0FDF4',100:'#DCFCE7',200:'#BBF7D0',300:'#86EFAC',400:'#4ADE80',500:'#22C55E',600:'#16A34A',700:'#15803D',800:'#166534',900:'#14532D'}},
 teal:{name:'Teal',shades:{50:'#F0FDFA',100:'#CCFBF1',200:'#99F6E4',300:'#5EEAD4',400:'#2DD4BF',500:'#14B8A6',600:'#0D9488',700:'#0F766E',800:'#115E59',900:'#134E4A'}},
 blue:{name:'Blue',shades:{50:'#EFF6FF',100:'#DBEAFE',200:'#BFDBFE',300:'#93C5FD',400:'#60A5FA',500:'#3B82F6',600:'#2563EB',700:'#1D4ED8',800:'#1E40AF',900:'#1E3A8A'}},
 purple:{name:'Purple',shades:{50:'#FAF5FF',100:'#F3E8FF',200:'#E9D5FF',300:'#D8B4FE',400:'#C084FC',500:'#A855F7',600:'#9333EA',700:'#7E22CE',800:'#6B21A8',900:'#581C87'}},
 pink:{name:'Pink',shades:{50:'#FDF2F8',100:'#FCE7F3',200:'#FBCFE8',300:'#F9A8D4',400:'#F472B6',500:'#EC4899',600:'#DB2777',700:'#BE185D',800:'#9D174D',900:'#831843'}},
 brown:{name:'Brown',shades:{50:'#FAF7F2',100:'#EFE6D8',200:'#DFCCB4',300:'#CBA987',400:'#B58B68',500:'#96704F',600:'#79583E',700:'#624631',800:'#4E3828',900:'#3C2A20'}},
 neutral:{name:'Neutral',shades:{50:'#FAFAF9',100:'#F5F5F4',200:'#E7E5E4',300:'#D6D3D1',400:'#A8A29E',500:'#78716C',600:'#57534E',700:'#44403C',800:'#292524',900:'#1C1917'}},
 black:{name:'Black',shades:{50:'#F5F5F5',100:'#E5E5E5',200:'#D4D4D4',300:'#A3A3A3',400:'#737373',500:'#525252',600:'#404040',700:'#262626',800:'#171717',900:'#0A0A0A'}},
 white:{name:'White',shades:{50:'#FFFFFF',100:'#FEFEFE',200:'#FCFCFC',300:'#F9FAFB',400:'#F3F4F6',500:'#E5E7EB',600:'#D1D5DB',700:'#F8FAFC',800:'#F1F5F9',900:'#E2E8F0'}},
 metallic:{name:'Metallic',shades:{50:'#FFFDF5',100:'#F5EACB',200:'#EAD8A6',300:'#D9C18A',400:'#C7A86A',500:'#B18B58',600:'#967344',700:'#7C5B34',800:'#62472C',900:'#45301E'}}
};
function normaliseHexColor(value){let v=String(value??'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.split('').map(c=>c+c).join('');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():null;}
function safeHexColor(value,fallback='#FFFFFF'){return normaliseHexColor(value)||fallback;}
function pcRgb(hex){const h=safeHexColor(hex).slice(1);return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function pcNearestShade(hex){const rgb=pcRgb(hex);let best={family:'neutral',shade:'500',distance:Infinity};Object.entries(PC_COLOR_FAMILIES).forEach(([family,data])=>Object.entries(data.shades).forEach(([shade,value])=>{const c=pcRgb(value),d=(rgb[0]-c[0])**2+(rgb[1]-c[1])**2+(rgb[2]-c[2])**2;if(d<best.distance)best={family,shade,distance:d}}));return best;}
function pcColorFamilyOptions(selected){return Object.entries(PC_COLOR_FAMILIES).map(([id,item])=>`<option value="${id}" ${id===selected?'selected':''}>${esc(item.name)}</option>`).join('')+'<option value="custom" '+(selected==='custom'?'selected':'')+'>Custom / manual</option>';}
function pcColorShadeOptions(family,selected){const shades=PC_COLOR_FAMILIES[family]?.shades||{};return Object.entries(shades).map(([shade,hex])=>`<option value="${shade}" ${shade===selected?'selected':''}>${shade} · ${hex}</option>`).join('')||'<option value="custom">Manual HEX</option>';}
function colorCodeInput(id,value,aria='Colour code'){const hex=safeHexColor(value),near=pcNearestShade(hex);return `<div class="pc-color-entry"><div class="pc-color-palette-selects"><select data-color-family-for="${id}" aria-label="Major colour">${pcColorFamilyOptions(near.family)}</select><select data-color-shade-for="${id}" aria-label="Colour shade">${pcColorShadeOptions(near.family,near.shade)}</select></div><div class="pc-color-code-row"><span class="pc-color-swatch" data-color-swatch-for="${id}" style="background:${hex}" aria-hidden="true"></span><input class="pc-hex-input" id="${id}" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength=7 pattern="#?[0-9a-fA-F]{6}" data-color-code="true" aria-label="${esc(aria)} hex code" value="${hex}" placeholder="#RRGGBB"></div></div>`;}
function updateColorSwatch(input){const hex=normaliseHexColor(input?.value);const swatch=input?.closest('.pc-color-entry')?.querySelector('.pc-color-swatch')||input?.parentElement?.querySelector(`[data-color-swatch-for="${input.id}"]`);input?.classList.toggle('is-invalid',!hex);if(swatch&&hex)swatch.style.backgroundColor=hex;return hex;}
function syncPCColorSelectors(input){if(!input)return;const entry=input.closest('.pc-color-entry');if(!entry)return;const family=entry.querySelector(`[data-color-family-for="${input.id}"]`),shade=entry.querySelector(`[data-color-shade-for="${input.id}"]`);if(!family||!shade)return;const hex=normaliseHexColor(input.value);if(!hex)return;const nearest=pcNearestShade(hex);family.value=nearest.family;shade.disabled=false;shade.innerHTML=pcColorShadeOptions(nearest.family,nearest.shade);}
function upgradeExistingColorControls(root=document){root.querySelectorAll('[data-color-code]').forEach(input=>{const entry=input.closest('.pc-color-entry');if(!entry)return;let row=entry.querySelector('.pc-color-palette-selects');if(!row){const near=pcNearestShade(input.value);row=document.createElement('div');row.className='pc-color-palette-selects';row.innerHTML=`<select data-color-family-for="${input.id}" aria-label="Major colour">${pcColorFamilyOptions(near.family)}</select><select data-color-shade-for="${input.id}" aria-label="Colour shade">${pcColorShadeOptions(near.family,near.shade)}</select>`;entry.insertBefore(row,entry.firstChild);}let codeRow=entry.querySelector('.pc-color-code-row');if(!codeRow){codeRow=document.createElement('div');codeRow.className='pc-color-code-row';const swatch=entry.querySelector('.pc-color-swatch');if(swatch)codeRow.append(swatch);codeRow.append(input);entry.append(codeRow);}syncPCColorSelectors(input);});}
function commitPCColorFromDropdown(input,hex){if(!input||!normaliseHexColor(hex))return;input.value=normaliseHexColor(hex);updateColorSwatch(input);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}
function bindColorCode(input,apply,{render=true}={}){if(!input)return;input.addEventListener('input',()=>updateColorSwatch(input));input.addEventListener('change',()=>{const hex=updateColorSwatch(input);if(!hex){input.focus();return;}input.value=hex;apply(hex);});}
function surfaceFinishOptions(selected='matte',id='surfaceFinish'){return selectField(id,'Surface finish',SURFACE_FINISHES,selected||'matte');}
function surfaceOverlay(finish){switch(finish){case 'glossy':return 'linear-gradient(145deg,rgba(255,255,255,.62) 0%,rgba(255,255,255,.14) 26%,transparent 47%,rgba(0,0,0,.10) 100%)';case 'metallic':return 'linear-gradient(112deg,rgba(255,255,255,.62) 0%,rgba(255,255,255,.12) 17%,rgba(0,0,0,.12) 34%,rgba(255,255,255,.28) 48%,rgba(0,0,0,.16) 66%,rgba(255,255,255,.20) 83%,rgba(0,0,0,.08) 100%),repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,rgba(0,0,0,.025) 1px 2px)';case 'brushed-metal':return 'repeating-linear-gradient(0deg,rgba(255,255,255,.13) 0 1px,rgba(0,0,0,.035) 1px 2px,transparent 2px 4px),linear-gradient(110deg,rgba(255,255,255,.28),transparent 42%,rgba(0,0,0,.12))';case 'satin':return 'linear-gradient(135deg,rgba(255,255,255,.32),transparent 42%,rgba(0,0,0,.09)),repeating-linear-gradient(118deg,rgba(255,255,255,.035) 0 1px,transparent 1px 5px)';case 'paper':return 'repeating-linear-gradient(0deg,rgba(95,74,45,.035) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 1px,transparent 1px 5px),linear-gradient(135deg,rgba(255,255,255,.12),rgba(80,58,33,.035))';case 'ceramic':return 'linear-gradient(145deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.10) 35%,transparent 56%,rgba(0,0,0,.10) 100%),linear-gradient(90deg,rgba(255,255,255,.08),transparent 16%,transparent 84%,rgba(0,0,0,.06))';case 'frosted':return 'linear-gradient(135deg,rgba(255,255,255,.40),rgba(255,255,255,.06) 48%,rgba(255,255,255,.20)),repeating-linear-gradient(135deg,rgba(255,255,255,.025) 0 2px,transparent 2px 5px)';case 'pearlescent':return 'linear-gradient(118deg,rgba(255,255,255,.72),rgba(237,213,231,.20) 22%,rgba(198,211,234,.25) 43%,rgba(211,232,224,.24) 64%,rgba(255,255,255,.56)),repeating-linear-gradient(115deg,rgba(255,255,255,.045) 0 1px,transparent 1px 5px)';case 'velvet':return 'linear-gradient(112deg,rgba(255,255,255,.16),rgba(0,0,0,.10) 24%,rgba(255,255,255,.10) 48%,rgba(0,0,0,.14) 72%,rgba(255,255,255,.08)),repeating-linear-gradient(118deg,rgba(255,255,255,.025) 0 2px,rgba(0,0,0,.018) 2px 4px)';case 'stone':return 'radial-gradient(circle at 18% 28%,rgba(255,255,255,.18) 0 1px,transparent 2px),radial-gradient(circle at 72% 64%,rgba(0,0,0,.055) 0 1px,transparent 2px),radial-gradient(circle at 48% 82%,rgba(255,255,255,.14) 0 1px,transparent 2px),linear-gradient(135deg,rgba(255,255,255,.18),rgba(0,0,0,.055))';case 'woodgrain':return 'repeating-linear-gradient(91deg,rgba(255,255,255,.075) 0 1px,rgba(0,0,0,.045) 1px 2px,transparent 2px 8px),linear-gradient(180deg,rgba(255,255,255,.14),transparent 35%,rgba(0,0,0,.08))';default:return '';}}
function surfaceBackgroundValue(base,finish='matte'){const overlay=surfaceOverlay(finish);return overlay?`${overlay},${base}`:base;}
function hexMix(hex,amount){const n=parseInt(safeHexColor(hex).slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255,mix=v=>Math.round(v+(amount>=0?(255-v)*amount:v*amount));return '#'+[mix(r),mix(g),mix(b)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function svgSurfaceGradient(id,color,finish){if(!finish||finish==='matte')return '';const c=safeHexColor(color),white=hexMix(c,.58),light=hexMix(c,.24),dark=hexMix(c,-.25);let stops='';if(finish==='metallic'||finish==='brushed-metal')stops=`<stop offset="0%" stop-color="${white}"/><stop offset="14%" stop-color="${light}"/><stop offset="31%" stop-color="${dark}"/><stop offset="47%" stop-color="${white}"/><stop offset="62%" stop-color="${c}"/><stop offset="78%" stop-color="${dark}"/><stop offset="100%" stop-color="${light}"/>`;else if(finish==='glossy'||finish==='ceramic')stops=`<stop offset="0%" stop-color="${white}"/><stop offset="28%" stop-color="${light}"/><stop offset="52%" stop-color="${c}"/><stop offset="100%" stop-color="${dark}"/>`;else if(finish==='frosted'||finish==='pearlescent')stops=`<stop offset="0%" stop-color="${white}"/><stop offset="28%" stop-color="${light}"/><stop offset="55%" stop-color="${c}"/><stop offset="78%" stop-color="${light}"/><stop offset="100%" stop-color="${white}"/>`;else if(finish==='velvet')stops=`<stop offset="0%" stop-color="${dark}"/><stop offset="24%" stop-color="${c}"/><stop offset="52%" stop-color="${light}"/><stop offset="74%" stop-color="${c}"/><stop offset="100%" stop-color="${dark}"/>`;else if(finish==='woodgrain')stops=`<stop offset="0%" stop-color="${dark}"/><stop offset="18%" stop-color="${light}"/><stop offset="31%" stop-color="${c}"/><stop offset="54%" stop-color="${dark}"/><stop offset="72%" stop-color="${light}"/><stop offset="100%" stop-color="${c}"/>`;else if(finish==='stone')stops=`<stop offset="0%" stop-color="${light}"/><stop offset="48%" stop-color="${c}"/><stop offset="100%" stop-color="${dark}"/>`;else stops=`<stop offset="0%" stop-color="${light}"/><stop offset="52%" stop-color="${c}"/><stop offset="100%" stop-color="${dark}"/>`;return `<linearGradient id="${id}" x1="0" y1="0" x2="0.25" y2="1">${stops}</linearGradient>`;}
function loadAssetStylesheet(assetPath){
 if(!assetPath)return Promise.resolve();
 const href=new URL(assetPath,document.baseURI).href;
 if([...document.querySelectorAll('link[data-pagecraft-asset-style]')].some(link=>link.href===href))return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');link.rel='stylesheet';link.href=href;link.dataset.pagecraftAssetStyle=assetPath;
  link.onload=()=>resolve();link.onerror=()=>reject(new Error(`Could not load asset stylesheet: ${assetPath}`));document.head.append(link);
 });
}
function loadAssetScript(assetPath){
 if(!assetPath)return Promise.resolve();
 const src=new URL(assetPath,document.baseURI).href;
 if([...document.querySelectorAll('script[data-pagecraft-asset-script]')].some(script=>script.src===src))return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=src;script.async=false;script.dataset.pagecraftAssetScript=assetPath;
  script.onload=()=>resolve();script.onerror=()=>reject(new Error(`Could not load asset module: ${assetPath}`));document.head.append(script);
 });
}
async function loadDesignLibrary(){
 try{
  const response=await fetch(new URL('./data/design-library.json',document.baseURI),{cache:'no-cache'});
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const catalog=await response.json();
  let assetManifest={};
  try{
   const assetResponse=await fetch(new URL('./assets/asset-manifest.json',document.baseURI),{cache:'no-cache'});
   if(assetResponse.ok)assetManifest=await assetResponse.json();
  }catch(error){console.info('Optional Pagecraft asset manifest was not loaded.',error)}
  catalog.backgrounds=[...(catalog.backgrounds||[]),...(assetManifest.backgrounds||[])];
  catalog.platePresets={...(catalog.platePresets||{}),...(assetManifest.platePresets||{})};
  DESIGN_LIBRARY=catalog;
  if(catalog.colorFamilies&&Object.keys(catalog.colorFamilies).length)PC_COLOR_FAMILIES={...PC_COLOR_FAMILIES,...catalog.colorFamilies};
  Object.assign(BUTTON_PALETTES,catalog.palettes||{});
  Object.assign(PLATE_PRESETS,catalog.platePresets||{});
  Object.entries(catalog.guidePalettes||{}).forEach(([id,item])=>{
   if(item?.colors)GUIDE_PALETTES[id]=item.colors;
   const grid=$('.guide-palette-grid');
   if(grid&&!grid.querySelector(`[data-style-palette="${id}"]`)){
    const colors=item.colors||{},button=document.createElement('button');button.type='button';button.className='guide-palette-choice';button.dataset.stylePalette=id;
    button.innerHTML=`<span class="palette-swatch">${[colors.bg,colors.paper,colors.ink,colors.accent].map(color=>`<i style="background:${safeHexColor(color)}"></i>`).join('')}</span><strong>${esc(item.name||id)}</strong><small>${esc(item.description||'A curated colour story.')}</small>`;grid.append(button);
   }
  });
  (catalog.fonts?.professional||[]).forEach(font=>{if(!ALL_FONTS.some(f=>f[0]===font[0])){FONT_PRO.push(font);ALL_FONTS.push(font)}});
  (catalog.fonts?.editorial||[]).forEach(font=>{if(!ALL_FONTS.some(f=>f[0]===font[0])){FONT_STYLE.push(font);ALL_FONTS.push(font)}});
  (catalog.decorations||[]).forEach(item=>{if(!DECORATION_VARIANTS.some(x=>x[0]===item.id))DECORATION_VARIANTS.push([item.id,item.name])});
  (catalog.shapes||[]).forEach(item=>{if(!BUTTON_SHAPES.some(x=>x[0]===item.id))BUTTON_SHAPES.push([item.id,item.name])});
  if(Array.isArray(catalog.surfaceFinishes))catalog.surfaceFinishes.forEach(item=>{if(!SURFACE_FINISHES.some(x=>x[0]===item.id))SURFACE_FINISHES.push([item.id,item.name])});
  const decorationDropdown=$('#decorationDropdown');
  if(decorationDropdown){
   (catalog.decorations||[]).filter(item=>!decorationDropdown.querySelector(`[data-decoration-choice="${item.id}"]`)).forEach(item=>{
    const button=document.createElement('button');button.type='button';button.dataset.decorationChoice=item.id;button.innerHTML=`<b>${esc(item.name)}</b>`;decorationDropdown.append(button);
   });
  }
  // Optional visual effects are isolated asset modules. The core editor only knows the mount/export contract.
  for(const effect of (assetManifest.effects||[])){
   try{await loadAssetStylesheet(effect.stylesheet);await loadAssetScript(effect.script)}
   catch(error){console.warn(`Pagecraft effect "${effect.id}" could not be loaded.`,error)}
  }
  return true;
 }catch(error){console.warn('Design library could not be loaded; using built-in choices.',error);return false;}
}
const uid=()=>Math.random().toString(36).slice(2,10);
const clone=x=>JSON.parse(JSON.stringify(x));
// User-created libraries are stored as files when a local workspace is connected.
function pcStorageGet(key){const service=window.PagecraftLocalWorkspace;if(service?.handles(key))return service.getItem(key);return localStorage.getItem(key)}
function pcStorageSet(key,value){const service=window.PagecraftLocalWorkspace;if(service?.handles(key))return service.setItem(key,value);return localStorage.setItem(key,value)}
function pcStorageRemove(key){const service=window.PagecraftLocalWorkspace;if(service?.handles(key))return service.removeItem(key);return localStorage.removeItem(key)}
async function pcFlushStorage(){const service=window.PagecraftLocalWorkspace;if(service?.flush)return service.flush();return true}
const defaults={
 text:{fontFamily:'Inter,Arial,sans-serif',fontSize:30,fontWeight:'400',color:'#262a34',lineHeight:1.3,letterSpacing:0,textAlign:'left',verticalAlign:'top',background:'transparent',padding:8,clickAnimation:'press'},
 button:{fontFamily:'"Playfair Display",Georgia,serif',fontSize:16,fontWeight:'700',color:'#ffffff',hoverTextColor:'#ffffff',background:'#000000',hoverBackground:'#666666',surfaceFinish:'matte',borderColor:'#000000',borderWidth:1.5,borderRadius:12,paddingX:24,paddingY:15,shape:'roundedRect',polygonSides:6,fillMode:'solid',borderStyle:'solid',palette:'noir',clickAnimation:'press'},
 media:{fit:'cover',borderRadius:8,background:'#f1f2f5',alt:'Media content'},
 sheet:{fontSize:12,borderColor:'#cfd4de',headerBackground:'#eef1f6',headerRow:true},
 decoration:{color:'#b18b58',opacity:.28,lineWidth:2}
};
let state={id:uid(),name:'My webpage',device:'desktop',mode:'edit',page:{desktopWidth:1440,desktopHeight:900,mobileWidth:390,mobileHeight:844,desktopExtraBottom:0,mobileExtraBottom:0,background:{type:'solid',color:'#ffffff',color2:'#f1f2f8',angle:135,surfaceFinish:'matte',image:'',fit:'cover',position:'center center'},overrides:{}},elements:[]};
let visibilityDraft=null;
let editorPreviewCheckpoint=null,editorPreviewHistoryLength=0;
let history=[],future=[],action=null,guides=[],scale=1,saved=false,scope='shared',toastTimer=null,suppressQuickRender=false;
const typeNames={text:'Text',button:'Single button',collection:'Button collection',media:'Media',plate:'Plate',sheet:'Table',data:'Data block',decoration:'Decoration'};
function pcLayerFor(el){if(el?.layer)return el.layer;if(el?.type==='decoration')return 'decorative';if(el?.type==='plate')return 'plates';return 'content'}
function pcLayerRank(el){return ({decorative:10,plates:20,content:30})[pcLayerFor(el)]||30;}
let activeSegmentIndex=0;
const BUTTON_PALETTES={noir:{label:'Noir & Silver',background:'#000000',hoverBackground:'#666666',text:'#ffffff',outlineText:'#000000',borderColor:'#5c5c5c'},olive:{label:'Olive & Brass',background:'#304b42',hoverBackground:'#243c35',text:'#f6f1e8',outlineText:'#304b42',borderColor:'#a98a5e'},ink:{label:'Ink & Pearl',background:'#283a49',hoverBackground:'#1e2d39',text:'#f5f1e8',outlineText:'#283a49',borderColor:'#b4a487'},wine:{label:'Bordeaux & Rose',background:'#633744',hoverBackground:'#4c2934',text:'#f8efe8',outlineText:'#633744',borderColor:'#c19b86'},clay:{label:'Terracotta & Sand',background:'#925b46',hoverBackground:'#754431',text:'#fff4e9',outlineText:'#925b46',borderColor:'#d1ad88'},slate:{label:'Slate & Silver',background:'#53616b',hoverBackground:'#3f4b54',text:'#f5f3ed',outlineText:'#53616b',borderColor:'#b6b6a9'},plum:{label:'Aubergine & Pewter',background:'#514052',hoverBackground:'#3d3040',text:'#f5edf2',outlineText:'#514052',borderColor:'#b3a0ad'}};
const COLLECTION_PALETTE=['#304b42','#a98a5e','#6d7d70','#8f6258','#657b89','#987d59','#78677d','#87907a'];
const PLATE_PRESETS={
 'frosted-pearl':{name:'Frosted pearl',category:'Frosted glass',swatch:'linear-gradient(135deg,rgba(255,255,255,.92),rgba(213,224,229,.50))',css:'background:linear-gradient(135deg,rgba(255,255,255,.82),rgba(218,228,232,.48));border:1px solid rgba(255,255,255,.72);box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 16px 42px rgba(32,51,66,.14);backdrop-filter:blur(18px) saturate(145%);-webkit-backdrop-filter:blur(18px) saturate(145%);'},
 'smoked-onyx':{name:'Smoked onyx',category:'Smoked glass',swatch:'linear-gradient(135deg,#4b535b,#151a20)',css:'background:linear-gradient(135deg,rgba(72,83,94,.88),rgba(17,23,31,.78));border:1px solid rgba(230,237,242,.20);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 18px 44px rgba(0,0,0,.28);backdrop-filter:blur(20px) saturate(130%);-webkit-backdrop-filter:blur(20px) saturate(130%);'},
 'opal-gloss':{name:'Opal gloss',category:'Gloss finish',swatch:'linear-gradient(145deg,#fff 0%,#e0e9ed 28%,#c7d6d9 52%,#f8e9df 75%,#fff 100%)',css:'background:linear-gradient(145deg,rgba(255,255,255,.96) 0%,rgba(224,233,237,.88) 28%,rgba(199,214,217,.86) 52%,rgba(248,233,223,.9) 75%,rgba(255,255,255,.94) 100%);border:1px solid rgba(255,255,255,.9);box-shadow:inset 0 2px 0 rgba(255,255,255,.95),inset 0 -12px 28px rgba(130,151,164,.16),0 16px 38px rgba(58,74,84,.17);'},
 'champagne-satin':{name:'Champagne satin',category:'Satin texture',swatch:'linear-gradient(130deg,#f8edda,#d2b98f,#fff5e2)',css:'background:repeating-linear-gradient(118deg,rgba(255,255,255,.10) 0,rgba(255,255,255,.10) 1px,transparent 1px,transparent 5px),linear-gradient(135deg,#fbf1df,#d8c19c 48%,#f6e7cb);border:1px solid rgba(143,113,72,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.78),inset 0 -10px 24px rgba(118,84,42,.10),0 18px 38px rgba(73,57,36,.16);'},
 'emerald-glass':{name:'Emerald glass',category:'Tinted glass',swatch:'linear-gradient(135deg,#548273,#173f38)',css:'background:linear-gradient(145deg,rgba(105,157,139,.84),rgba(17,61,53,.86));border:1px solid rgba(220,245,231,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 18px 42px rgba(14,48,42,.26);backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);'},
 'sapphire-veil':{name:'Sapphire veil',category:'Tinted glass',swatch:'linear-gradient(135deg,#526f91,#172b48)',css:'background:linear-gradient(145deg,rgba(92,126,166,.82),rgba(20,39,68,.88));border:1px solid rgba(222,235,255,.25);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 18px 42px rgba(17,34,59,.28);backdrop-filter:blur(17px) saturate(145%);-webkit-backdrop-filter:blur(17px) saturate(145%);'},
 'rose-quartz':{name:'Rose quartz',category:'Soft gloss',swatch:'linear-gradient(135deg,#f5dadd,#b77f8e)',css:'background:linear-gradient(145deg,rgba(255,239,239,.94),rgba(213,159,172,.78));border:1px solid rgba(255,255,255,.76);box-shadow:inset 0 1px 0 rgba(255,255,255,.88),inset 0 -9px 20px rgba(153,83,103,.11),0 16px 38px rgba(116,64,78,.17);'},
 'graphite-gloss':{name:'Graphite gloss',category:'Gloss finish',swatch:'linear-gradient(135deg,#68717c,#20252c)',css:'background:linear-gradient(145deg,#717b85 0%,#39424b 42%,#1e2329 100%);border:1px solid rgba(235,241,246,.27);box-shadow:inset 0 1px 0 rgba(255,255,255,.33),inset 0 -12px 24px rgba(0,0,0,.32),0 18px 42px rgba(0,0,0,.30);'},
 'amethyst-mist':{name:'Amethyst mist',category:'Frosted glass',swatch:'linear-gradient(135deg,#c9b8df,#65547f)',css:'background:linear-gradient(145deg,rgba(219,207,238,.86),rgba(94,78,125,.82));border:1px solid rgba(245,235,255,.4);box-shadow:inset 0 1px 0 rgba(255,255,255,.44),0 18px 40px rgba(53,42,77,.22);backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);'}
};
function isTransparentFill(value){return value==='transparent'||value==='outline'}
function plateData(el){if(!el.plate)el.plate={preset:'frosted-pearl',radius:24};if(!PLATE_PRESETS[el.plate.preset])el.plate.preset='frosted-pearl';el.plate.radius=Math.max(0,Math.min(64,Number(el.plate.radius??24)));return el.plate}
function plateStyleDeclaration(el){const p=plateData(el),preset=PLATE_PRESETS[p.preset]||PLATE_PRESETS['frosted-pearl'];return `display:block;width:100%;height:100%;box-sizing:border-box;overflow:hidden;border-radius:${p.radius}px;${preset.css}`}

function newCollectionSegment(index){const fill=COLLECTION_PALETTE[index%COLLECTION_PALETTE.length];return {id:uid(),label:'Section '+(index+1),href:'https://example.com',newTab:true,fill,hoverFill:'',textColor:'#ffffff',hoverTextColor:'',clickAnimation:''}}
function freshCollection(){return {layout:'pie',fillMode:'solid',borderStyle:'solid',borderColor:'#f4efe5',borderWidth:3,innerRadius:54,gap:2.4,startAngle:-90,centerLabel:'',palette:'olive',clickAnimation:'press',segments:Array.from({length:4},(_,i)=>newCollectionSegment(i))}}
function normalizeCollection(el){if(!el.collection)el.collection=freshCollection();const c=el.collection;if(!Array.isArray(c.segments))c.segments=[];if(c.layout==='radial')c.layout='donut';c.layout=['pie','donut','grid'].includes(c.layout)?c.layout:'pie';c.fillMode=isTransparentFill(c.fillMode)?'transparent':'solid';c.fillFinish=c.fillFinish||'matte';c.borderStyle=['solid','dashed','dotted','double'].includes(c.borderStyle)?c.borderStyle:'solid';c.borderColor=c.borderColor||'#f4efe5';c.borderWidth=Number.isFinite(Number(c.borderWidth))?Math.max(0,Math.min(24,Number(c.borderWidth))):3;c.palette=c.palette||'olive';c.innerRadius=Number.isFinite(Number(c.innerRadius))?Math.max(0,Math.min(78,Number(c.innerRadius))):54;c.gap=Number.isFinite(Number(c.gap))?Math.max(0,Math.min(32,Number(c.gap))):2.4;c.gridColumns=Math.max(1,Math.min(4,Math.round(Number(c.gridColumns)||2)));c.startAngle=Number.isFinite(Number(c.startAngle))?Number(c.startAngle):-90;c.centerLabel=String(c.centerLabel||'');c.clickAnimation=['press','bounce','pulse','tilt','shake','none'].includes(c.clickAnimation)?c.clickAnimation:'press';while(c.segments.length<2)c.segments.push(newCollectionSegment(c.segments.length));c.segments=c.segments.slice(0,16).map((s,i)=>({...newCollectionSegment(i),...s,label:String(s.label??('Section '+(i+1))),fill:s.fill||COLLECTION_PALETTE[i%COLLECTION_PALETTE.length],hoverFill:s.hoverFill||'',textColor:s.textColor||'#ffffff',hoverTextColor:s.hoverTextColor||'',clickAnimation:['','inherit','press','bounce','pulse','tilt','shake','none'].includes(s.clickAnimation)?(s.clickAnimation==='inherit'?'':s.clickAnimation):''}));const pal=BUTTON_PALETTES[c.palette]||BUTTON_PALETTES.olive;c.globalFill=c.globalFill||c.segments[0]?.fill||pal.background;c.globalHoverFill=c.globalHoverFill||pal.hoverBackground;c.globalTextColor=c.globalTextColor||c.segments[0]?.textColor||pal.text;c.globalHoverTextColor=c.globalHoverTextColor||pal.text;return c}
function newCollectionSegmentFromCollection(c,index){const seg=newCollectionSegment(index);seg.fill=c.globalFill||seg.fill;seg.hoverFill=c.globalHoverFill||'';seg.textColor=c.globalTextColor||seg.textColor;seg.hoverTextColor=c.globalHoverTextColor||'';return seg}
function shapeClip(shape,sides=6){const shapes={hexagon:'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)',pentagon:'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)',diamond:'polygon(50% 0,100% 50%,50% 100%,0 50%)',chevron:'polygon(0 0,76% 0,100% 50%,76% 100%,0 100%,24% 50%)',arrow:'polygon(0 0,72% 0,100% 50%,72% 100%,0 100%)',parallelogram:'polygon(18% 0,100% 0,82% 100%,0 100%)',trapezoid:'polygon(18% 0,82% 0,100% 100%,0 100%)',octagon:'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)',heptagon:'polygon(50% 0,90% 18%,100% 60%,72% 100%,28% 100%,0 60%,10% 18%)',star:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 94%,50% 72%,21% 94%,32% 57%,2% 35%,39% 35%)',starburst:'polygon(50% 0,58% 20%,75% 5%,76% 28%,100% 25%,86% 45%,100% 60%,77% 65%,82% 90%,60% 78%,50% 100%,40% 78%,18% 90%,23% 65%,0 60%,14% 45%,0 25%,24% 28%,25% 5%,42% 20%)',tag:'polygon(0 0,78% 0,100% 50%,78% 100%,0 100%)',ticket:'polygon(0 0,100% 0,100% 35%,94% 40%,94% 60%,100% 65%,100% 100%,0 100%,0 65%,6% 60%,6% 40%,0 35%)',speech:'polygon(0 0,100% 0,100% 78%,62% 78%,48% 100%,42% 78%,0 78%)',notched:'polygon(10% 0,90% 0,100% 10%,100% 90%,90% 100%,10% 100%,0 90%,0 10%)',cross:'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',heart:'polygon(50% 94%,8% 58%,2% 38%,8% 18%,23% 8%,39% 12%,50% 29%,61% 12%,77% 8%,92% 18%,98% 38%,92% 58%)',shield:'polygon(50% 0,94% 16%,90% 68%,50% 100%,10% 68%,6% 16%)',leaf:'polygon(50% 0,80% 15%,100% 50%,78% 85%,50% 100%,22% 85%,0 50%,20% 15%)',cloud:'polygon(8% 68%,3% 56%,6% 40%,18% 31%,30% 32%,35% 18%,50% 10%,66% 18%,72% 32%,85% 28%,96% 39%,98% 55%,91% 68%,79% 74%,19% 74%)',wave:'polygon(0 25%,25% 0,50% 25%,75% 0,100% 25%,100% 100%,0 100%)',shieldRound:'polygon(50% 0,94% 17%,88% 65%,50% 100%,12% 65%,6% 17%)'};if(shapes[shape])return shapes[shape];if(shape==='polygon'){const n=Math.max(3,Math.min(24,Number(sides)||6));const pts=Array.from({length:n},(_,i)=>{const a=(-90+i*360/n)*Math.PI/180;return `${(50+50*Math.cos(a)).toFixed(2)}% ${(50+50*Math.sin(a)).toFixed(2)}%`});return `polygon(${pts.join(',')})`}return 'none'}
function buttonShapeStyle(style){const shape=style.shape||'roundedRect';let radius=Number(style.borderRadius)||0;if(shape==='rectangle')radius='0px';else if(shape==='pill')radius='999px';else if(shape==='circle'||shape==='oval')radius='50%';else radius=radius+'px';const clip=shapeClip(shape,style.polygonSides);return `border-radius:${radius};clip-path:${clip};`}
function isTransparentFillMode(value){return value==='transparent'||value==='outline'}
function buttonFill(style){return isTransparentFillMode(style.fillMode)?'transparent':surfaceBackgroundValue(style.background||'#304b42',style.surfaceFinish||'matte')}
function buttonHoverFill(style){if(!isTransparentFillMode(style.fillMode))return surfaceBackgroundValue(style.hoverBackground||style.background||'#243c35',style.surfaceFinish||'matte');const hex=String(style.background||'#304b42').replace('#','');if(!/^[0-9a-f]{6}$/i.test(hex))return 'transparent';const n=parseInt(hex,16);return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},0.12)`}
function effectSettings(el){const e=el.effects||{};const preset=e.preset||'none';const defaults={none:{depth:0,opacity:0},soft:{depth:5,opacity:.16},card:{depth:9,opacity:.19},floating:{depth:16,opacity:.24},emboss:{depth:5,opacity:.13},glass:{depth:10,opacity:.18},dramatic:{depth:22,opacity:.30}};const d=defaults[preset]||defaults.none;return {preset,depth:Math.max(0,Math.min(30,Number(e.depth??d.depth)||0)),opacity:Math.max(0,Math.min(.5,Number(e.opacity??d.opacity)||0)),hoverLift:Math.max(0,Math.min(18,Number(e.hoverLift)||0)),bevel:!!e.bevel}}
function effectFilter(el){const e=effectSettings(el);if(!e.depth||!e.opacity||e.preset==='emboss')return 'none';return `drop-shadow(0 ${Math.max(1,Math.round(e.depth*.28))}px ${Math.max(2,Math.round(e.depth*.72))}px rgba(0,0,0,${e.opacity}))`}
function effectShadow(el){const e=effectSettings(el);if(e.preset==='emboss'||e.bevel)return 'inset 0 1px 0 rgba(255,255,255,.36), inset 0 -2px 5px rgba(0,0,0,.16), 0 3px 8px rgba(0,0,0,.13)';if(e.preset==='glass')return 'inset 0 1px 0 rgba(255,255,255,.42), 0 8px 22px rgba(0,0,0,.16)';return 'none'}
function attachClickAnimation(target,type='press'){if(!target||type==='none')return;const animate=()=>{const klass='click-anim-'+type;target.classList.remove(klass);void target.offsetWidth;target.classList.add(klass);setTimeout(()=>target.classList.remove(klass),520)};target.addEventListener('pointerdown',animate);target.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')animate()})}
function svgDash(style,width){if(style==='dashed')return `${Math.max(2,width*3)} ${Math.max(2,width*2)}`;if(style==='dotted')return `1 ${Math.max(2,width*2)}`;if(style==='double')return '';return ''}
function applyButtonPalette(el,key){const pal=BUTTON_PALETTES[key]||BUTTON_PALETTES.olive;el.style.palette=key;el.style.background=pal.background;el.style.hoverBackground=pal.hoverBackground;el.style.borderColor=pal.borderColor;el.style.color=isTransparentFill(el.style.fillMode)?pal.outlineText:pal.text;el.style.hoverTextColor=pal.text}
function applyCollectionPalette(el,key){const pal=BUTTON_PALETTES[key]||BUTTON_PALETTES.olive,c=normalizeCollection(el);c.palette=key;c.globalFill=pal.background;c.globalHoverFill=pal.hoverBackground;c.globalTextColor=isTransparentFill(c.fillMode)?pal.outlineText:pal.text;c.globalHoverTextColor=pal.text;c.segments.forEach(seg=>{seg.fill=pal.background;seg.hoverFill=pal.hoverBackground;seg.textColor=c.globalTextColor;seg.hoverTextColor=pal.text});c.borderColor=pal.borderColor;el.style.borderColor=pal.borderColor}
function polarPoint(cx,cy,r,angle){const rad=angle*Math.PI/180;return {x:cx+r*Math.cos(rad),y:cy+r*Math.sin(rad)}}
function sectorPath(cx,cy,outer,inner,start,end){const a=polarPoint(cx,cy,outer,start),b=polarPoint(cx,cy,outer,end),large=end-start>180?1:0;if(inner<=0)return `M ${cx} ${cy} L ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${outer} ${outer} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;const c=polarPoint(cx,cy,inner,end),d=polarPoint(cx,cy,inner,start);return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${outer} ${outer} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} L ${c.x.toFixed(2)} ${c.y.toFixed(2)} A ${inner} ${inner} 0 ${large} 0 ${d.x.toFixed(2)} ${d.y.toFixed(2)} Z`}
function renderCollectionSVG(el,mode='editor'){
 const c=normalizeCollection(el),n=c.segments.length,fontSize=Math.max(13,Math.min(31,Math.floor(36-Math.max(0,n-4)*1.65))),outlined=isTransparentFill(c.fillMode),dash=svgDash(c.borderStyle,c.borderWidth);let parts='';const gradientDefs=!outlined&&c.fillFinish&&c.fillFinish!=='matte'?c.segments.map((segment,i)=>svgSurfaceGradient(`pcsurf-${String(el.id||'collection').replace(/[^a-z0-9_-]/gi,'')}-${i}`,segment.fill||COLLECTION_PALETTE[i%COLLECTION_PALETTE.length],c.fillFinish)).join(''):'';
 const makePart=(segment,i,shape,text)=>{
  const label=esc(segment.label||('Section '+(i+1))),rawFill=segment.fill||COLLECTION_PALETTE[i%COLLECTION_PALETTE.length],gradientId=`pcsurf-${String(el.id||'collection').replace(/[^a-z0-9_-]/gi,'')}-${i}`,fill=outlined?'none':(c.fillFinish&&c.fillFinish!=='matte'?`url(#${gradientId})`:esc(rawFill)),stroke=outlined?esc(segment.fill||COLLECTION_PALETTE[i%COLLECTION_PALETTE.length]):esc(c.borderColor||'#f4efe5'),sw=Number(c.borderWidth??3),dashAttr=dash?` stroke-dasharray="${dash}"`:'';
  const geometry=shape==='path'?`<path class="collection-segment segment-${i}" d="${text.d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${dashAttr} pointer-events="all" data-base-fill="${fill}" data-base-stroke="${stroke}"/>`:`<rect class="collection-segment segment-${i}" x="${text.x}" y="${text.y}" width="${text.w}" height="${text.h}" rx="${text.rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr} pointer-events="all" data-base-fill="${fill}" data-base-stroke="${stroke}"/>`;
  const txt=`<text class="collection-label segment-label-${i}" x="${text.tx}" y="${text.ty}" text-anchor="middle" dominant-baseline="middle" font-family="${esc(el.style?.fontFamily||'Inter,Arial,sans-serif')}" font-size="${shape==='grid'?Math.max(12,Math.min(34,fontSize+2)):fontSize}" font-weight="${esc(el.style?.fontWeight||'600')}" fill="${esc(segment.textColor||'#ffffff')}" pointer-events="none">${label}</text>`;
  if(mode==='preview'||mode==='export'){const animation=segment.clickAnimation!==undefined&&segment.clickAnimation!==''?segment.clickAnimation:(c.clickAnimation||'press');return `<a class="collection-link segment-link-${i}" data-click-animation="${esc(animation)}" href="${esc(safeUrl(segment.href))}"${segment.newTab?' target="_blank" rel="noopener noreferrer"':''} aria-label="${label}">${geometry}${txt}</a>`}
  return `<g class="collection-piece" data-segment-index="${i}" role="button" aria-label="Edit ${label}">${geometry.replace('class="collection-segment','data-segment-index="'+i+'" class="collection-segment')}${txt}</g>`;
 };
 if(c.layout==='grid'){
  const cols=c.gridColumns||2,rows=Math.ceil(n/cols),pad=34,gap=Math.max(10,Math.min(38,Number(c.gap)||18)),cellW=(1000-pad*2-gap*(cols-1))/cols,cellH=(1000-pad*2-gap*(rows-1))/rows;
  c.segments.forEach((segment,i)=>{const col=i%cols,row=Math.floor(i/cols),x=pad+col*(cellW+gap),y=pad+row*(cellH+gap);parts+=makePart(segment,i,'grid',{x:x.toFixed(2),y:y.toFixed(2),w:cellW.toFixed(2),h:cellH.toFixed(2),rx:Math.min(26,cellH*.14).toFixed(2),tx:(x+cellW/2).toFixed(2),ty:(y+cellH/2).toFixed(2)})});
 }else{
  const cx=500,cy=500,outer=482,inner=c.layout==='pie'?0:outer*c.innerRadius/100,step=360/n,gap=Math.min(12,Math.max(0,c.gap));
  c.segments.forEach((segment,i)=>{const start=c.startAngle+i*step+gap/2,end=c.startAngle+(i+1)*step-gap/2,mid=(start+end)/2,r=inner>0?(inner+outer)*.52:outer*.61,p=polarPoint(cx,cy,r,mid),d=sectorPath(cx,cy,outer,inner,start,end);parts+=makePart(segment,i,'path',{d,tx:p.x.toFixed(2),ty:p.y.toFixed(2)})});
  if(c.layout==='donut'&&c.centerLabel){parts+=`<text x="500" y="500" text-anchor="middle" dominant-baseline="middle" font-family="${esc(el.style?.fontFamily||'Inter,Arial,sans-serif')}" font-size="${Math.max(15,Math.min(38,fontSize+3))}" font-weight="700" fill="${esc(c.centerTextColor||'#343b4b')}" pointer-events="none">${esc(c.centerLabel)}</text>`}
 }
 return `<svg class="collection-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" role="img" aria-label="${c.layout} button collection">${gradientDefs?`<defs>${gradientDefs}</defs>`:''}${parts}</svg>`;
}
function layoutFor(el,device=state.device){return el.layouts?.[device]||{x:80,y:80,w:300,h:100}}
function bgFor(device=state.device){return state.page.overrides?.[device]?.background||state.page.background}
function pageWidth(){return state.device==='mobile'?(Number(state.page.mobileWidth)||390):(Number(state.page.desktopWidth)||1440)}
function pageHeight(){return state.device==='mobile'?(Number(state.page.mobileHeight)||844):(Number(state.page.desktopHeight)||900)}
function pageDocumentHeight(device=state.device){const viewport=Number(state.page[device+'Height'])||(device==='mobile'?844:900);let contentBottom=viewport;state.elements.forEach(el=>{if(el.hidden?.[device]&&state.mode==='preview')return;const l=layoutFor(el,device);contentBottom=Math.max(contentBottom,(Number(l.y)||0)+(Number(l.h)||0))});const extra=Math.max(0,Number(state.page[device+'ExtraBottom'])||0);const fitted=contentBottom>viewport?contentBottom+32:viewport;return Math.ceil(fitted+extra)}
const VIEWPORT_PRESETS={desktop:[['1366x768','Laptop · 1366 × 768',1366,768],['1440x900','Desktop · 1440 × 900',1440,900],['1536x864','Wide · 1536 × 864',1536,864],['1920x1080','Full HD · 1920 × 1080',1920,1080]],mobile:[['360x800','Compact · 360 × 800',360,800],['375x812','iPhone · 375 × 812',375,812],['390x844','Standard · 390 × 844',390,844],['430x932','Large · 430 × 932',430,932]]};
function currentPresetKey(){const w=pageWidth(),h=pageHeight();const found=VIEWPORT_PRESETS[state.device].find(p=>p[2]===w&&p[3]===h);return found?found[0]:'custom'}
function applyViewportSize(width,height,device=state.device){const minW=device==='mobile'?320:768,maxW=device==='mobile'?600:3840;const w=Math.max(minW,Math.min(maxW,Math.round(Number(width)|| (device==='mobile'?390:1440))));const h=Math.max(400,Math.min(8000,Math.round(Number(height)|| (device==='mobile'?844:900))));snapshot();state.page[device+'Width']=w;state.page[device+'Height']=h;renderAll();markChanged();notify((device==='mobile'?'Mobile':'Desktop')+' canvas set to '+w+' × '+h+' px')}
function renderViewportControls(){const preset=$('#viewportPreset'),w=$('#viewportWidth'),h=$('#viewportHeight');if(!preset||!w||!h)return;const options=VIEWPORT_PRESETS[state.device];const ratio=p=>{const a=Number(p[2]),b=Number(p[3]);let x=a,y=b;while(y){const t=x%y;x=y;y=t}const g=Math.max(1,x);return Math.round(a/g)+' : '+Math.round(b/g)};preset.innerHTML=options.map(p=>`<option value="${p[0]}">${ratio(p)} · ${p[1].split('·')[0].trim()}</option>`).join('')+'<option value="custom">Custom ratio</option>';preset.value=currentPresetKey();w.value=pageWidth();h.value=pageHeight();w.min=state.device==='mobile'?320:768;w.max=state.device==='mobile'?600:3840;}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300)}
function snapshot(){history.push(clone(state));if(history.length>70)history.shift();future=[];updateHistoryButtons()}
function markChanged(){saved=false;$('#saveStatus').textContent='Unsaved · 100% pending';}
function updateHistoryButtons(){$('#undoBtn').disabled=!history.length;$('#redoBtn').disabled=!future.length}
function undo(){if(!history.length)return;future.push(clone(state));state=history.pop();renderAll();updateHistoryButtons();markChanged()}
function redo(){if(!future.length)return;history.push(clone(state));state=future.pop();renderAll();updateHistoryButtons();markChanged()}
function safeUrl(v){let s=String(v||'').trim();if(!s)return '#';if(/^(https?:|mailto:|tel:|\/|#|\?)/i.test(s))return s;if(/^[a-z][a-z0-9+.-]*:/i.test(s))return '#';if(/^(\.\.?\/)/.test(s))return s;if(/\.(html?|pdf|docx?|pptx?|xlsx?|png|jpe?g|gif|webp|svg)(?:[?#].*)?$/i.test(s))return s;if(/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(s))return 'https://'+s;if(s.includes('/'))return s;if(!/\s/.test(s))return s;return '#'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sanitizeRichHTML(html){const doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html');const root=doc.body.firstElementChild;const allowed=new Set(['B','STRONG','I','EM','U','S','STRIKE','SUP','SUB','SPAN','P','BR','H1','H2','H3','H4','BLOCKQUOTE','UL','OL','LI','A','DIV']);const styles=new Set(['font-family','font-size','font-weight','font-style','text-decoration','color','background-color','text-align','line-height','letter-spacing']);
 function clean(node){[...node.childNodes].forEach(ch=>{if(ch.nodeType===1){if(ch.tagName==='FONT'){const span=doc.createElement('span');if(ch.getAttribute('face'))span.style.fontFamily=ch.getAttribute('face');if(ch.getAttribute('color'))span.style.color=ch.getAttribute('color');while(ch.firstChild)span.append(ch.firstChild);ch.replaceWith(span);clean(span);return}if(!allowed.has(ch.tagName)){clean(ch);ch.replaceWith(...ch.childNodes);return}for(const a of [...ch.attributes]){if(a.name==='style'){const kept=[];a.value.split(';').forEach(pair=>{const ix=pair.indexOf(':');if(ix<0)return;const k=pair.slice(0,ix).trim().toLowerCase(),v=pair.slice(ix+1).trim();if(styles.has(k)&&!/[{}<>]/.test(v))kept.push(k+':'+v)});if(kept.length)ch.setAttribute('style',kept.join(';'));else ch.removeAttribute('style')}else if(ch.tagName==='A'&&['href','target','rel'].includes(a.name)){if(a.name==='href'&&!/^(https?:|mailto:|tel:|\/|#)/i.test(a.value)){ch.removeAttribute('href')}}else ch.removeAttribute(a.name)}clean(ch)}})}clean(root);return root.innerHTML}
function addElement(type){snapshot();const idx=state.elements.length;const baseW=state.device==='mobile'?(type==='collection'?310:type==='plate'?340:330):(type==='button'?220:type==='collection'?340:type==='text'?520:type==='plate'?620:type==='sheet'?620:type==='data'?560:500);const baseH=type==='button'?70:type==='collection'?340:type==='text'?140:type==='plate'?340:type==='sheet'?300:type==='data'?320:type==='media'?300:200;let y=100;if(idx){const prev=layoutFor(state.elements[idx-1]);y=prev.y+prev.h+35}const el={id:uid(),type,layer:type==='decoration'?'decorative':type==='plate'?'plates':'content',content:type==='text'?'Your text goes here':type==='button'?'Explore more':type==='data'?'Data visualisation':' ',html:type==='text'?'Your text goes here':'',href:'https://example.com',newTab:true,effects:{preset:'none',depth:0,opacity:0,hoverLift:0,bevel:false},style:clone(defaults[type]||defaults.button),hidden:{desktop:false,mobile:false},layouts:{desktop:{x:Math.max(10,Math.round(((Number(state.page.desktopWidth)||1440)-baseW)/2)),y,w:Math.min(baseW,1100),h:baseH},mobile:{x:Math.max(10,Math.round((390-Math.min(baseW,350))/2)),y,w:Math.min(baseW,350),h:Math.min(baseH,350)}}};
 if(type==='collection'){el.collection=freshCollection();el.style={fontFamily:'Inter,Arial,sans-serif',fontSize:22,fontWeight:'700',borderColor:'#ffffff',borderWidth:3}}
 if(type==='plate'){el.plate={preset:'frosted-pearl',radius:24}}
 if(type==='media'){const galleryMode=window.pendingMediaMode==='gallery';el.media={kind:'image',mode:galleryMode?'gallery':'single',src:'',alt:'Media content',aspectRatio:16/9,activeIndex:0,gallery:galleryMode?Array.from({length:4},(_,i)=>({placeholder:true,label:'Image '+(i+1),src:'',alt:'Placeholder image'})):[]};if(galleryMode)el.style.fit='contain';['desktop','mobile'].forEach(device=>{const box=el.layouts[device];box.h=Math.round(box.w/(el.media.aspectRatio||16/9));});}
 if(type==='sheet')el.sheet={rows:4,cols:4,headerRow:true,cells:[['Item','Description','Amount','Status'],['Sample','Add your content','100','Ready'],['',' ','',''],['','','','']]};
 if(type==='data')el.dataBlock={kind:window.pendingDataKind||'bar',title:'Data visualisation',subtitle:'Add a short description',value:'72%',labels:['A','B','C','D'],values:[38,72,54,88]};
 state.elements.push(el);state.selected=el.id;activeSegmentIndex=0;state.mode='edit';renderAll();if(window.matchMedia('(max-width: 760px)').matches)openMobileInspector();markChanged();notify(typeNames[type]+' added');window.pendingDataKind=null;window.pendingMediaMode=null;}
function activeElement(){return state.elements.find(e=>e.id===state.selected)||null}
function setSelected(id){state.selected=id;activeSegmentIndex=0;scope='shared';renderAll()}
function setDevice(d){if(state.device===d)return;state.device=d;state.selected=state.selected||null;renderAll()}
function activeStyle(el){return el.style}
function currentLayout(el){return layoutFor(el)}
function setLayoutProp(key,val){const el=activeElement();if(!el)return;snapshot();const l=el.layouts[state.device]|| (el.layouts[state.device]=clone(layoutFor(el)));if(el.type==='media'&&key==='w')setMediaFrameWidth(el,val,state.device);else if(el.type==='media'&&key==='h'){l.h=Math.max(40,Math.round(l.w/mediaAspectRatio(el)))}else l[key]=Math.max(key==='x'||key==='y'?0:24,Number(val)||0);renderAll();markChanged()}
function setElProp(key,val){const el=activeElement();if(!el)return;snapshot();if(key.startsWith('media.'))el.media[key.split('.')[1]]=val;else if(key.startsWith('sheet.'))el.sheet[key.split('.')[1]]=val;else if(key==='html'){el.html=sanitizeRichHTML(val)}else if(key==='content'){el.content=val}else if(key==='href'){el.href=val}else if(key==='newTab'){el.newTab=val}else el.style[key]=val;renderCanvas();renderLayers();markChanged()}
function setPageProp(key,val,deviceScope='shared'){snapshot();if(deviceScope==='shared')state.page[key]=val;else{state.page.overrides[state.device]=state.page.overrides[state.device]||{};state.page.overrides[state.device][key]=val}renderAll();markChanged()}
function selectedBackgroundObject(){return bgFor()}
function addGuideLines(lines){const page=$('#pageCanvas');page.querySelectorAll('.guide,.guide-label').forEach(n=>n.remove());lines.forEach(g=>{const n=document.createElement('div');n.className='guide '+g.axis;n.style[g.axis==='vertical'?'left':'top']=g.pos+'px';page.append(n);if(g.label){const label=document.createElement('div');label.className='guide-label';label.textContent=g.label;label.style[g.axis==='vertical'?'left':'top']=(g.pos+3)+'px';label.style[g.axis==='vertical'?'top':'left']='5px';page.append(label)}})}
function renderCanvas(){
 const page=$('#pageCanvas'),wrap=$('#stageWrapper'),scroll=$('#canvasScroll'),bgLayer=$('#pageBackground');
 const W=pageWidth(),H=pageHeight(),DH=pageDocumentHeight();
 const available=Math.max(220,scroll.clientWidth-52);
 const availableH=Math.max(240,scroll.clientHeight-48);
 // Fit the output viewport (not any optional page extension) to both axes.
 // This preserves the exact selected desktop/mobile aspect ratio in the editor.
 scale=Math.min(1,available/W,availableH/H);
 wrap.style.width=(W*scale)+'px';
 wrap.style.height=(DH*scale)+'px';
 page.style.width=W+'px';
 page.style.height=DH+'px';
 page.style.transform=`scale(${scale})`;
 page.style.overflow='visible';
 page.style.background='transparent';
 page.classList.toggle('mobile',state.device==='mobile');
 page.innerHTML='';
 const bg=bgFor();
 bgLayer.className='page-background-stage'+(state.device==='mobile'?' mobile-frame':' desktop-frame');
 bgLayer.style.width=(W*scale)+'px';
 bgLayer.style.height=(H*scale)+'px';
 bgLayer.style.marginBottom=(-H*scale)+'px';
 bgLayer.style.setProperty('--device-scale',String(scale));
 bgLayer.style.backgroundColor=bg.color||'#ffffff';
 bgLayer.style.backgroundImage='none';
 bgLayer.style.backgroundSize='cover';
 bgLayer.style.backgroundPosition='center center';
 bgLayer.style.backgroundRepeat='no-repeat';
 if(bg.type==='gradient'){const base=`linear-gradient(${Number(bg.angle)||135}deg,${bg.color||'#fff'},${bg.color2||'#f1f2f8'})`;bgLayer.style.backgroundImage=surfaceBackgroundValue(base,bg.surfaceFinish||'matte')}
 else if(bg.type==='image'&&bg.image){const layers=surfaceOverlay(bg.surfaceFinish||'matte');bgLayer.style.backgroundImage=[layers,`url("${bg.image}")`].filter(Boolean).join(',');bgLayer.style.backgroundSize=bg.fit==='contain'?'contain':'cover';bgLayer.style.backgroundPosition=bg.position||'center center'}
 else {const layers=surfaceOverlay(bg.surfaceFinish||'matte');bgLayer.style.backgroundImage=layers||'none';}
 bgLayer.style.display=(state.layers&&state.layers.background&&state.layers.background.visible===false)?'none':'';
  const effectId=String(bg.effect||'');
  const effectOptions=bg.effectOptions||{};
  const effectSignature=effectId?JSON.stringify([effectId,effectOptions]):'';
  if(bgLayer.dataset.pcEffectSignature!==effectSignature){
   bgLayer.querySelectorAll(':scope > .pc-bg-effect-layer').forEach(layer=>layer.remove());
   bgLayer.dataset.pcEffectSignature=effectSignature;
  }
  const effectPlugin=effectId&&window.PagecraftEffectsRegistry?.[effectId];
  if(effectPlugin?.mount)effectPlugin.mount(bgLayer,effectOptions);
 if(!state.elements.length&&state.mode==='edit'){
  const e=document.createElement('div');e.className='empty-canvas';e.style.height=H+'px';
  e.innerHTML='<div><b>Your canvas is ready</b><span>Add text, actions, plates and media from the left panel. Select the background to change its colour or texture.</span></div>';
  page.append(e);
 }
 const elementsInLayerOrder=[...state.elements].sort((a,b)=>pcLayerRank(a)-pcLayerRank(b));
 elementsInLayerOrder.forEach((el,i)=>{
  const l=layoutFor(el);
  const node=document.createElement('div');
  node.className='node'+(state.selected===el.id&&state.mode==='edit'?' selected':'')+(state.mode==='preview'?' preview-node':'');
  node.dataset.id=el.id;node.style.left=l.x+'px';node.style.top=l.y+'px';node.style.width=l.w+'px';node.style.height=l.h+'px';node.style.zIndex=String(2+i);
  if(state.layers&&state.layers[el.layer||pcLayerFor(el)]&&state.layers[el.layer||pcLayerFor(el)].visible===false){if(state.mode==='preview')node.style.display='none';else{node.style.opacity='.18';node.style.outline='1px dashed #c05a65'}}
  if(el.hidden?.[state.device]&&state.mode==='edit'){node.style.opacity='.35';node.style.outline='1px dashed #c05a65'}
  if(el.hidden?.[state.device]&&state.mode==='preview')node.style.display='none';
  const content=document.createElement('div');content.className='node-content';
  if(el.type==='text'){
   const textValue=plainTextValue(el),isLinkedText=!!(el.isTextHyperlink||/<a\b/i.test(String(el.html||'')));
   content.textContent=textValue;
   content.style.cssText=`display:block;width:100%;height:100%;white-space:pre-wrap;overflow-wrap:anywhere;overflow-x:hidden;overflow-y:${el.style.verticalScroll?'auto':'hidden'};pointer-events:${el.style.verticalScroll?'auto':'none'};font-family:${el.style.fontFamily||'Inter,Arial,sans-serif'};font-size:${Number(el.style.fontSize)||30}px;font-weight:400;color:${el.style.color||'#262a34'};line-height:1.3;text-align:${el.style.textAlign||'left'};background:transparent;padding:0;`;
    if(el.style.verticalScroll&&state.mode==='edit')content.addEventListener('pointerdown',ev=>{const r=content.getBoundingClientRect();if(ev.clientX>=r.right-18)ev.stopPropagation()});
   if(state.mode==='preview'&&isLinkedText&&el.href){const link=document.createElement('a');link.textContent=textValue;link.href=safeUrl(el.href);if(el.newTab!==false){link.target='_blank';link.rel='noopener noreferrer'}link.style.cssText='display:block;width:100%;height:100%;color:inherit;text-decoration:underline;white-space:pre-wrap;overflow-wrap:anywhere;';content.textContent='';content.append(link)}
  }else if(el.type==='button'){
   const a=document.createElement(state.mode==='preview'?'a':'div');a.className='button-visual';a.textContent=el.content||'Button';a.dataset.clickAnimation=el.style.clickAnimation||'press';
   if(state.mode==='preview'){a.href=safeUrl(el.href);if(el.newTab){a.target='_blank';a.rel='noopener noreferrer'}}
   a.style.cssText=`display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-family:${el.style.fontFamily};font-size:${el.style.fontSize}px;font-weight:${el.style.fontWeight};color:${el.style.color};background:${buttonFill(el.style)};border:${el.style.borderWidth}px ${el.style.borderStyle||'solid'} ${el.style.borderColor};padding:${el.style.paddingY}px ${el.style.paddingX}px;text-decoration:none;box-sizing:border-box;${buttonShapeStyle(el.style)}`;
   a.addEventListener('pointerenter',()=>{a.style.background=buttonHoverFill(el.style);a.style.color=el.style.hoverTextColor||el.style.color});a.addEventListener('pointerleave',()=>{a.style.background=buttonFill(el.style);a.style.color=el.style.color});if(state.mode==='preview')attachClickAnimation(a,el.style.clickAnimation||'press');
   content.append(a);
  }else if(el.type==='collection'){
   content.innerHTML=renderCollectionSVG(el,state.mode==='preview'?'preview':'editor');
   const c=normalizeCollection(el),targets=content.querySelectorAll(state.mode==='preview'?'a.collection-link':'g.collection-piece');
   if(state.mode==='edit')content.style.pointerEvents='auto';
   targets.forEach((target,i)=>{const seg=c.segments[i],path=target.querySelector('.collection-segment'),label=target.querySelector('text'),hoverFill=seg?.hoverFill||c.globalHoverFill,hoverText=seg?.hoverTextColor||c.globalHoverTextColor;if(hoverFill&&path){const baseFill=path.getAttribute('fill');target.addEventListener('pointerenter',()=>{path.setAttribute('fill',hoverFill);path.style.filter='none'});target.addEventListener('pointerleave',()=>{path.setAttribute('fill',baseFill);path.style.filter=''})}if(hoverText&&label){const base=label.getAttribute('fill');target.addEventListener('pointerenter',()=>label.setAttribute('fill',hoverText));target.addEventListener('pointerleave',()=>label.setAttribute('fill',base))}if(state.mode==='preview'&&target.matches('a.collection-link'))attachClickAnimation(target,target.dataset.clickAnimation||c.clickAnimation||'press')});
  }else if(el.type==='plate'){
   node.classList.add('plate-node');content.classList.add('pc-plate-surface');content.style.cssText=plateStyleDeclaration(el);
  }else if(el.type==='decoration'){
   node.classList.add('decoration-node');content.innerHTML=renderDecorationSVG(el);content.style.pointerEvents='none';
  }else if(el.type==='media'){
   node.classList.add('media-node');node.style.borderRadius='16px';node.style.boxShadow='0 7px 18px rgba(44,35,25,.20)';
   if(el.media?.mode!=='gallery'&&!(el.media?.gallery||[]).length&&el.media?.src&&el.media?.kind!=='video'&&!el.media?.aspectRatio){const imageProbe=new Image();imageProbe.onload=()=>updateMediaAspectRatio(el,imageProbe.naturalWidth/Math.max(1,imageProbe.naturalHeight));imageProbe.src=el.media.src}
   renderMediaElement(el,content);
  }else if(el.type==='sheet'){content.className='sheet-canvas';content.append(renderSheetTable(el))}
  else if(el.type==='data'){content.innerHTML=renderDataBlock(el)}
  const ef=effectSettings(el);if(el.type!=='plate'){content.style.filter=effectFilter(el);content.style.boxShadow=effectShadow(el)}content.style.transition='filter .2s ease,box-shadow .2s ease,transform .2s ease';if(state.mode==='preview'&&ef.hoverLift>0){node.addEventListener('pointerenter',()=>{node.style.transform=`translateY(-${ef.hoverLift}px)`});node.addEventListener('pointerleave',()=>{node.style.transform='translateY(0)'})}
  node.append(content);
  if(state.selected===el.id&&state.mode==='edit'){
   const label=document.createElement('div');label.className='node-label';label.textContent=typeNames[el.type];node.append(label);
   (el.type==='media'?['nw','ne','se','sw']:['nw','n','ne','e','se','s','sw','w']).forEach(h=>{const handle=document.createElement('span');handle.className='resize-handle h-'+h;handle.dataset.resize=h;node.append(handle)});
   const dim=document.createElement('div');dim.className='dimension-tag';dim.textContent=`${Math.round(l.w)} × ${Math.round(l.h)}  ·  X ${Math.round(l.x)} Y ${Math.round(l.y)}`;node.append(dim);
  }
  page.append(node);
  // Keep text-bearing components from clipping their own content. Grow the
  // element height when its rendered content needs more room; never shrink it.
  if(el.type==='text'||el.type==='button'||el.type==='data'||el.type==='sheet'){
   const needed=Math.ceil(Math.max(content.scrollHeight,content.getBoundingClientRect().height));
   if(Number.isFinite(needed)&&needed>l.h+2){
    const nextHeight=Math.min(Math.max(needed+8,l.h),Math.max(1200,pageHeight()*1.5));
    if(nextHeight>l.h){l.h=nextHeight;node.style.height=nextHeight+'px';}
   }
  }
 });
 if(state.mode==='edit'&&state.selected){const el=activeElement();if(el){const l=layoutFor(el);const meas=document.createElement('div');meas.style.cssText=`position:absolute;left:${l.x}px;top:${Math.max(0,l.y-28)}px;width:${l.w}px;height:1px;border-top:1px dashed #8793dc;pointer-events:none;z-index:19;`;page.append(meas)}}
 $('#canvasModeLabel').textContent=state.mode==='preview'?'Preview canvas':state.device==='mobile'?'Mobile canvas':'Desktop canvas';
 $('#canvasDimensions').textContent=`${W} × ${H} px frame · page ${DH} px`;
 renderViewportControls();
 $('#app').classList.toggle('mobile-view-active',state.device==='mobile');
 $('#selectionStatus').textContent=state.mode==='preview'?'Live webpage':activeElement()?typeNames[activeElement().type]+' selected':'Background selected';
 const selectionStatus=$('#statusSelection');if(selectionStatus)selectionStatus.textContent=activeElement()?typeNames[activeElement().type]:'Background';
 const scaleStatus=$('#statusScale');if(scaleStatus)scaleStatus.textContent=Math.round(scale*100)+'%';
 $('#previewIndicator').style.display=state.mode==='preview'?'inline-block':'none';
 $('#previewBtn').innerHTML='';
 $('#app').classList.toggle('preview-active',state.mode==='preview');
 if(!suppressQuickRender)renderQuickInspector();
}
function renderSheetTable(el){const table=document.createElement('table');const cells=el.sheet?.cells||[];cells.forEach((row,ri)=>{const tr=document.createElement('tr');row.forEach(v=>{const isHead=ri===0&&el.sheet.headerRow;const td=document.createElement(isHead?'th':'td');td.textContent=v;td.style.borderColor=el.style.borderColor||'#cfd4de';td.style.fontSize=(el.style.fontSize||12)+'px';if(isHead)td.style.background=surfaceBackgroundValue(el.style.headerBackground||'#eef1f6',el.style.headerSurfaceFinish||'matte');tr.append(td)});table.append(tr)});return table}
function renderLayers(){return}function stripText(html){const d=document.createElement('div');d.innerHTML=sanitizeRichHTML(html);return d.textContent||''}
function quickField(label,html){return `<label class="quick-field"><span>${label}</span>${html}</label>`}
function aspectRatioLabel(w,h){
 const known=[[16/9,'16 : 9'],[16/10,'16 : 10'],[3/2,'3 : 2'],[4/3,'4 : 3'],[9/16,'9 : 16'],[3/4,'3 : 4'],[1,'1 : 1']];
 const ratio=w/Math.max(1,h),match=known.find(x=>Math.abs(x[0]-ratio)<.025);
 if(match)return match[1];
 let a=Math.round(w),b=Math.round(h),x=a,y=b;while(y){const t=x%y;x=y;y=t}const g=Math.max(1,x);return `${Math.round(a/g)} : ${Math.round(b/g)}`;
}

function plainTextValue(el){
 const html=String(el.html||'');
 if(!html)return String(el.content||'');
 const withBreaks=html.replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(?:p|div|h1|h2|h3|h4|li|blockquote)>/gi,'\n');
 const box=document.createElement('div');box.innerHTML=sanitizeRichHTML(withBreaks);
 return (box.textContent||el.content||'').replace(/\n+$/,'');
}
function pcRangeControl(id,label,value,min,max,step=1,unit='px'){
 const v=Math.max(min,Math.min(max,Number(value)||min));
 return `<div class="pc-range-control"><div class="pc-range-head"><label for="${id}">${label}</label><output id="${id}Value">${v}${unit}</output></div><div class="pc-range-line"><button type="button" class="pc-range-step" data-range-for="${id}" data-range-step="-1" aria-label="Decrease ${label}">−</button><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${label}"><button type="button" class="pc-range-step" data-range-for="${id}" data-range-step="1" aria-label="Increase ${label}">+</button></div></div>`;
}
function bindPcRange(id,onValue,unit='px'){
 const input=$('#'+id);if(!input)return;
 const output=$('#'+id+'Value');let recording=false;
 const apply=(raw)=>{
  const min=Number(input.min||0),max=Number(input.max||100),step=Number(input.step||1);
  const value=Math.max(min,Math.min(max,Math.round(Number(raw)/step)*step));
  input.value=String(value);if(output)output.textContent=`${value}${unit}`;
  if(!recording){snapshot();recording=true;}
  onValue(value);
 };
 input.addEventListener('pointerdown',()=>{recording=false});
 input.addEventListener('keydown',()=>{recording=false});
 input.addEventListener('input',()=>apply(input.value));
 input.addEventListener('change',()=>{recording=false});
 document.querySelectorAll(`[data-range-for="${id}"]`).forEach(btn=>btn.addEventListener('click',()=>{
  recording=false;apply(Number(input.value)+Number(btn.dataset.rangeStep||0)*Number(input.step||1));recording=false;
 }));
}
function liveCanvasUpdate(skipQuick=false){
 if(skipQuick)suppressQuickRender=true;
 try{renderCanvas()}finally{suppressQuickRender=false}
 markChanged();
}
function renderTextStudio(el,prefix){
 const text=plainTextValue(el),font=el.style.fontFamily||'Inter,Arial,sans-serif';
 const families=ALL_FONTS.map(([label,value])=>`<option value="${esc(value)}" ${font===value?'selected':''} style="font-family:${esc(value)}">${esc(label)}</option>`).join('');
 const align=el.style.textAlign||'left';
 return `<div class="pc-studio" id="${prefix}TextStudio">
  <section class="pc-studio-card"><div class="pc-studio-step"><i>1</i> Write your text</div><textarea class="pc-textarea" id="${prefix}TextContent" spellcheck="true" placeholder="Write something worth reading…">${esc(text)}</textarea><div class="pc-hint">Use Enter wherever you want a new line. Line breaks are preserved on the canvas.</div></section>
  <section class="pc-studio-card"><div class="pc-studio-step"><i>2</i> Set the appearance</div>
   <label class="pc-studio-label">Alignment</label><div class="pc-alignment">${[['left','Align left'],['center','Centre'],['right','Align right'],['justify','Justify']].map(([v,title])=>{const paths={left:'M3 5H20 M3 10H15 M3 15H19 M3 20H12',center:'M4 5H20 M7 10H17 M4 15H20 M7 20H17',right:'M4 5H21 M9 10H21 M5 15H21 M12 20H21',justify:'M3 5H21 M3 10H21 M3 15H21 M3 20H21'};return `<button type="button" class="pc-align-btn ${align===v?'active':''}" data-text-align="${v}" title="${title}" aria-label="${title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[v]}"/></svg></button>`}).join('')}</div>
   <label class="pc-studio-label" for="${prefix}FontFamily">Font type</label><select id="${prefix}FontFamily" style="font-family:${esc(font)}">${families}</select>
   ${pcRangeControl(prefix+'FontSize','Font size',Number(el.style.fontSize)||30,8,120,1,' px')}
   <label class="pc-studio-label" for="${prefix}TextColour">Font colour · HEX code</label>${colorCodeInput(prefix+'TextColour',el.style.color||'#262a34','Font colour')}
   <label class="pc-scroll-toggle"><input id="${prefix}TextVerticalScroll" type="checkbox" ${el.style.verticalScroll?'checked':''}><span><strong>Vertical scrollbar</strong><small>Allow readers to scroll inside this text box when content overflows.</small></span></label>
  </section>
 </div>`;
}
function bindTextStudio(el,prefix){
 const root=$('#'+prefix+'TextStudio');if(!root)return;
 const textarea=$('#'+prefix+'TextContent');let contentSnap=false;
 textarea.addEventListener('focus',()=>{contentSnap=false});
 textarea.addEventListener('input',()=>{
  if(!contentSnap){snapshot();contentSnap=true;}
  el.content=textarea.value;
  const textHtml=esc(textarea.value).replace(/\n/g,'<br>');
  el.html=el.isTextHyperlink&&el.href?`<a href=\"${esc(safeUrl(el.href))}\" target=\"_blank\" rel=\"noopener noreferrer\">${textHtml}</a>`:textHtml;
  liveCanvasUpdate(prefix==='quick');
 });
 const font=$('#'+prefix+'FontFamily');
 font.addEventListener('change',()=>{snapshot();el.style.fontFamily=font.value;font.style.fontFamily=font.value;liveCanvasUpdate(prefix==='quick')});
 root.querySelectorAll('[data-text-align]').forEach(btn=>btn.addEventListener('click',()=>{
  if(el.style.textAlign===btn.dataset.textAlign)return;snapshot();el.style.textAlign=btn.dataset.textAlign;
  root.querySelectorAll('[data-text-align]').forEach(b=>b.classList.toggle('active',b===btn));liveCanvasUpdate(prefix==='quick');
 }));
 bindPcRange(prefix+'FontSize',value=>{el.style.fontSize=value;liveCanvasUpdate(prefix==='quick')},' px');
 const colour=$('#'+prefix+'TextColour');bindColorCode(colour,value=>{snapshot();el.style.color=value;liveCanvasUpdate(prefix==='quick')});
 const scroll=$('#'+prefix+'TextVerticalScroll');if(scroll)scroll.addEventListener('change',()=>{snapshot();el.style.verticalScroll=scroll.checked;liveCanvasUpdate(prefix==='quick')});
}
function renderPlateStudio(el,prefix){
 const p=plateData(el),cards=Object.entries(PLATE_PRESETS).map(([key,preset])=>`<button type="button" class="pc-plate-choice ${p.preset===key?'active':''}" data-plate-preset="${key}" aria-pressed="${p.preset===key}"><span class="pc-plate-swatch" style="background:${preset.swatch}"></span><strong>${preset.name}</strong><small>${preset.category}</small></button>`).join('');
 return `<div class="pc-plate-studio" id="${prefix}PlateStudio"><section class="pc-studio-card"><div class="pc-studio-step"><i>✦</i> Surface library</div><p class="pc-plate-intro">Choose a premium finish for this container. Glass presets reveal the webpage beneath wherever transparency is supported.</p><div class="pc-plate-grid">${cards}</div></section><section class="pc-studio-card"><div class="pc-studio-step"><i>2</i> Shape the plate</div>${pcRangeControl(prefix+'PlateRadius','Corner radius',p.radius,0,64,1,' px')}<div class="pc-hint">The plate is inserted as a separate layer. Add text, media or actions after it to place them visually above its surface.</div></section></div>`;
}
function bindPlateStudio(el,prefix){
 const root=$('#'+prefix+'PlateStudio');if(!root)return;
 root.querySelectorAll('[data-plate-preset]').forEach(btn=>btn.addEventListener('click',()=>{snapshot();const preset=PLATE_PRESETS[btn.dataset.platePreset];plateData(el).preset=btn.dataset.platePreset;if(Number.isFinite(Number(preset?.defaultRadius)))plateData(el).radius=Number(preset.defaultRadius);root.querySelectorAll('[data-plate-preset]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});liveCanvasUpdate(prefix==='quick')}));
 bindPcRange(prefix+'PlateRadius',value=>{plateData(el).radius=value;liveCanvasUpdate(prefix==='quick')},' px');
}
function mediaAspectRatio(el){return Math.max(.08,Math.min(12,Number(el.media?.aspectRatio)||((layoutFor(el).w||16)/(layoutFor(el).h||9))||16/9));}
function setMediaFrameWidth(el,width,device=state.device){
 const l=el.layouts[device]||(el.layouts[device]=clone(layoutFor(el,device)));
 const ratio=mediaAspectRatio(el);l.w=Math.max(60,Math.round(Number(width)||l.w));l.h=Math.max(40,Math.round(l.w/ratio));
}
function updateMediaAspectRatio(el,ratio){
 if(!Number.isFinite(ratio)||ratio<=0||ratio>12||ratio<.08||el.media?.mode==='gallery')return;
 const old=Number(el.media.aspectRatio)||0;if(old&&Math.abs(old-ratio)<.012)return;
 el.media.aspectRatio=ratio;
 ['desktop','mobile'].forEach(device=>{const l=el.layouts[device];if(l)l.h=Math.max(40,Math.round(l.w/ratio))});
 renderAll();markChanged();
}
function loadMediaDimensions(el,src,kind){
 if(!src)return;
 if(kind==='video'){
  const probe=document.createElement('video');probe.preload='metadata';probe.onloadedmetadata=()=>updateMediaAspectRatio(el,probe.videoWidth/Math.max(1,probe.videoHeight));probe.onerror=()=>{};probe.src=src;
 }else{
  const probe=new Image();probe.onload=()=>updateMediaAspectRatio(el,probe.naturalWidth/Math.max(1,probe.naturalHeight));probe.onerror=()=>{};probe.src=src;
 }
}
function mediaTime(seconds){if(!Number.isFinite(seconds))return '0:00';const m=Math.floor(seconds/60),s=Math.floor(seconds%60);return `${m}:${String(s).padStart(2,'0')}`}
function renderMediaElement(el,content){
 const media=el.media||{};const galleryMode=media.mode==='gallery'||(media.gallery||[]).length>0;
 if(galleryMode){
  const slides=media.gallery||[];const visualSlides=slides.length?slides:[{placeholder:true,label:'Image 1'}];const total=visualSlides.length;const index=((Number(media.activeIndex)||0)%total+total)%total;media.activeIndex=index;
  content.classList.add('pc-gallery-frame');content.style.pointerEvents='auto';
  const track=document.createElement('div');track.className='pc-gallery-track';track.style.transform=`translateX(-${index*100}%)`;
  visualSlides.forEach((slide,i)=>{
   const slideEl=document.createElement('div');slideEl.className='pc-gallery-slide';
   if(slide.src){const img=document.createElement('img');img.src=slide.src;img.alt=slide.alt||`Image ${i+1}`;slideEl.append(img)}
   else{const placeholder=document.createElement('div');placeholder.className='pc-gallery-placeholder';placeholder.innerHTML=`<span>▧</span>${esc(slide.label||`Image ${i+1}`)}<small>Replace this placeholder in Media Studio</small>`;slideEl.append(placeholder)}
   track.append(slideEl);
  });
  let startX=null;
  track.addEventListener('pointerdown',e=>{
   if(state.mode==='edit'&&state.selected!==el.id)return;
   if(e.pointerType==='mouse'&&e.button!==0)return;
   startX=e.clientX;track.setPointerCapture?.(e.pointerId);e.stopPropagation();
  });
  track.addEventListener('pointerup',e=>{
   if(startX===null)return;const dx=e.clientX-startX;startX=null;e.stopPropagation();
   if(Math.abs(dx)>35&&total>1){media.activeIndex=(index+(dx<0?1:-1)+total)%total;renderCanvas();}
  });
  track.addEventListener('pointercancel',()=>{startX=null});
  const controls=document.createElement('div');controls.className='pc-gallery-controls';
  const prev=document.createElement('button');prev.type='button';prev.textContent='‹';prev.setAttribute('aria-label','Previous image');
  const count=document.createElement('span');count.className='pc-gallery-indicator';count.textContent=`IMAGE ${index+1} / ${total}`;
  const next=document.createElement('button');next.type='button';next.textContent='›';next.setAttribute('aria-label','Next image');
  [prev,next].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));
  prev.onclick=e=>{e.stopPropagation();media.activeIndex=(index-1+total)%total;renderCanvas()};
  next.onclick=e=>{e.stopPropagation();media.activeIndex=(index+1)%total;renderCanvas()};
  controls.append(prev,count,next);content.append(track,controls);return;
 }
 content.classList.add('pc-media-frame');content.style.pointerEvents='auto';
 if(media.src&&media.kind==='video'){
  const shell=document.createElement('div');shell.className='pc-video-shell';
  const video=document.createElement('video');video.className='pc-video-element';video.src=media.src;video.playsInline=true;video.preload='metadata';video.controls=false;video.style.pointerEvents=state.mode==='preview'?'auto':'none';
  video.onloadedmetadata=()=>updateMediaAspectRatio(el,video.videoWidth/Math.max(1,video.videoHeight));
  const bar=document.createElement('div');bar.className='pc-video-controls';
  const progress=document.createElement('input');progress.type='range';progress.min='0';progress.max='1000';progress.value='0';progress.className='pc-video-progress';progress.setAttribute('aria-label','Video timeline');
  const row=document.createElement('div');row.className='pc-video-control-row';
  const play=document.createElement('button');play.type='button';play.className='pc-video-play';play.textContent='▶';play.setAttribute('aria-label','Play or pause');
  const time=document.createElement('span');time.className='pc-video-time';time.textContent='0:00 / 0:00';
  const mute=document.createElement('button');mute.type='button';mute.className='pc-video-mute';mute.textContent='◖';mute.setAttribute('aria-label','Mute or unmute');
  const volume=document.createElement('input');volume.className='pc-video-volume';volume.type='range';volume.min='0';volume.max='1';volume.step='.05';volume.value=String(video.volume);volume.className='pc-video-volume';volume.setAttribute('aria-label','Volume');
  const spacer=document.createElement('span');spacer.className='pc-video-spacer';
  const settings=document.createElement('button');settings.type='button';settings.className='pc-video-settings';settings.textContent='⚙';settings.setAttribute('aria-label','Playback settings');
  const fullscreen=document.createElement('button');fullscreen.type='button';fullscreen.className='pc-video-fullscreen';fullscreen.textContent='⛶';fullscreen.setAttribute('aria-label','Fullscreen');
  const settingsMenu=document.createElement('div');settingsMenu.className='pc-video-settings-popover';settingsMenu.hidden=true;
  settingsMenu.innerHTML='<strong>Playback speed</strong>'+[[.5,'0.5×'],[.75,'0.75×'],[1,'Normal'],[1.25,'1.25×'],[1.5,'1.5×'],[2,'2×']].map(([rate,label])=>`<button type="button" data-playback-rate="${rate}" class="${rate===1?'active':''}">${label}</button>`).join('');
  [progress,play,mute,volume,settings,fullscreen].forEach(elm=>elm.addEventListener('pointerdown',e=>e.stopPropagation()));
  const update=()=>{const duration=video.duration||0;progress.value=String(duration?Math.round(video.currentTime/duration*1000):0);time.textContent=`${mediaTime(video.currentTime)} / ${mediaTime(duration)}`;play.textContent=video.paused?'▶':'Ⅱ';mute.textContent=video.muted||video.volume===0?'×':'◖';shell.classList.toggle('playing',!video.paused)};
  play.onclick=e=>{e.stopPropagation();if(video.paused)video.play().catch(()=>{});else video.pause();update()};
  video.addEventListener('play',update);video.addEventListener('pause',update);video.addEventListener('timeupdate',update);video.addEventListener('loadedmetadata',update);
  progress.oninput=()=>{if(video.duration)video.currentTime=Number(progress.value)/1000*video.duration};
  mute.onclick=e=>{e.stopPropagation();video.muted=!video.muted;update()};volume.oninput=()=>{video.volume=Number(volume.value);video.muted=video.volume===0;update()};
  settings.onclick=e=>{e.stopPropagation();settingsMenu.hidden=!settingsMenu.hidden};
  settingsMenu.querySelectorAll('[data-playback-rate]').forEach(btn=>{btn.addEventListener('pointerdown',e=>e.stopPropagation());btn.onclick=e=>{e.stopPropagation();video.playbackRate=Number(btn.dataset.playbackRate);settingsMenu.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===btn));settingsMenu.hidden=true}});
  fullscreen.onclick=e=>{e.stopPropagation();if(shell.requestFullscreen)shell.requestFullscreen().catch(()=>{});};
  row.append(play,time,mute,volume,spacer,settings,fullscreen);bar.append(progress,row);shell.append(video,settingsMenu,bar);content.append(shell);update();
 }else if(media.src){
  const img=document.createElement('img');img.className='pc-media-image';img.src=media.src;img.alt=media.alt||'Image';img.onload=()=>updateMediaAspectRatio(el,img.naturalWidth/Math.max(1,img.naturalHeight));content.append(img);
 }else{
  const placeholder=document.createElement('div');placeholder.className='pc-media-placeholder';placeholder.innerHTML='<span class="pc-placeholder-mark">▧</span><strong>YOUR MEDIA</strong><span>Choose an image or video in Media Studio</span>';content.append(placeholder);
 }
}
function renderQuickInspector(){
 const panel=$('#quickInspector'),body=$('#quickPanelBody'),title=$('#quickPanelTitle');
 if(!panel||!body||!title)return;
 const el=activeElement(),W=pageWidth(),H=pageHeight(),ratio=aspectRatioLabel(W,H);
 panel.classList.toggle('has-selection',!!el);
 if(state.mode==='preview'){panel.classList.remove('open');return}
 if(!el){
  const bg=bgFor();
  title.textContent='Background';
  body.innerHTML=`<div class="quick-background-choice">
    <div class="quick-background-label">Background choice</div>
    <div class="quick-background-options" role="group" aria-label="Background type">
      <button type="button" data-quick-background="solid" class="${bg.type==='solid'?'active':''}">Solid</button>
      <button type="button" data-quick-background="gradient" class="${bg.type==='gradient'?'active':''}">Gradient</button>
      <button type="button" data-quick-background="image" class="${bg.type==='image'?'active':''}">Image</button>
    </div>
  </div>`;
  body.querySelectorAll('[data-quick-background]').forEach(button=>button.onclick=()=>{
   const nextType=button.dataset.quickBackground;
   if(bgFor().type===nextType){if(nextType==='image')openInspectorWindow();return}
   snapshot();
   const nextBg=clone(bgFor());nextBg.type=nextType;
   if(scope==='shared')state.page.background=nextBg;
   else{state.page.overrides[state.device]=state.page.overrides[state.device]||{};state.page.overrides[state.device].background=nextBg}
   renderCanvas();markChanged();
   if(nextType==='image')openInspectorWindow();
  });
  return;
 }
 const l=layoutFor(el),type=typeNames[el.type]||'Element';title.textContent=`${type} · Quick Edit`;
 let controls='';
 if(el.type==='text'){
  controls+=renderTextStudio(el,'quick');
 }else if(el.type==='plate'){
  controls+=renderPlateStudio(el,'quick');
 }else if(el.type==='media'){
  const m=el.media||{},gallery=m.mode==='gallery'||(m.gallery||[]).length>0,src=m.src||'';
  controls+=`<div class="pc-media-card"><div class="pc-media-card-head"><strong>Media Studio</strong><small>${gallery?'Album':m.kind==='video'?'Video':src?'Image':'No source'}</small></div><div class="pc-media-meta"><b>${gallery?`${(m.gallery||[]).length} album slides`:src?(m.alt||'Media source attached'):'Your media frame is ready'}</b>${gallery?'Manage placeholders, replace images and add slides.':src?'The frame keeps the source aspect ratio.':'Choose an image or video and its original proportions will be retained.'}</div><button class="pc-media-pick" id="quickOpenMediaStudio">Open Media Studio <span>↗</span></button></div>`;
 }else if(el.type==='button'){
  controls+=`<div class="quick-section"><h3>Button content</h3>${quickField('Label',`<input id="quickLabel" type="text" value="${esc(el.content||'')}">`)}${quickField('Destination URL',`<input id="quickUrl" type="text" value="${esc(el.href||'')}" placeholder="https:// or page.html">`)}</div>`;
 }else if(el.type==='collection'){
  const c=normalizeCollection(el);controls+=`<div class="quick-section"><h3>Collection basics</h3>${quickField('Layout',`<select id="quickCollectionLayout"><option value="pie" ${c.layout==='pie'?'selected':''}>Pie</option><option value="donut" ${c.layout==='donut'?'selected':''}>Donut</option><option value="grid" ${c.layout==='grid'?'selected':''}>Grid</option></select>`)}${c.layout==='grid'?quickField('Buttons per row',`<select id="quickCollectionColumns">${[1,2,3,4].map(n=>`<option value="${n}" ${c.gridColumns===n?'selected':''}>${n}</option>`).join('')}</select>`):c.layout==='donut'?quickField('Centre label',`<input id="quickCenterLabel" type="text" value="${esc(c.centerLabel||'')}">`):''}<div class="quick-info-line">${c.segments.length} editable buttons</div></div>`;
 }else if(el.type==='data'){
  const d=el.dataBlock||{};controls+=`<div class="quick-section"><h3>Data block</h3>${quickField('Title',`<input id="quickDataTitle" type="text" value="${esc(d.title||'')}">`)}${quickField('Description',`<input id="quickDataSubtitle" type="text" value="${esc(d.subtitle||'')}">`)}<div class="quick-info-line">${esc((d.kind||'data').toUpperCase())} visual</div></div>`;
 }else if(el.type==='sheet'){
  controls+=`<div class="quick-section"><h3>Table block</h3><p class="quick-helper-copy">Open the expanded editor to change table values and headings.</p></div>`;
 }
 const positionControls=`${pcRangeControl('quickX','X position',l.x,0,5000,1,' px')}${pcRangeControl('quickY','Y position',l.y,0,5000,1,' px')}`;
 const geometry=el.type==='media'
  ? `<div class="quick-section quick-geometry"><h3>Position & frame</h3>${positionControls}${pcRangeControl('quickMediaWidth','Frame width',l.w,80,Math.max(1800,pageWidth()*1.5),10,' px')}<div class="pc-hint">Aspect ratio locked to ${aspectRatioLabel(Math.round(mediaAspectRatio(el)*1000),1000)}. Resize from a corner on the canvas.</div></div>`
  : `<div class="quick-section quick-geometry"><h3>Position & size</h3>${positionControls}${pcRangeControl('quickW','Width',l.w,24,Math.max(1800,pageWidth()*1.5),10,' px')}${pcRangeControl('quickH','Height',l.h,24,Math.max(1200,pageHeight()*1.5),10,' px')}</div>`;
 body.innerHTML=`<div class="quick-selected-card"><span class="quick-selected-icon">${({text:'T',button:'↗',collection:'◉',media:'▧',plate:'▱',data:'▦',sheet:'▤'})[el.type]||'◇'}</span><div><strong>${esc(type)}</strong><small>${state.device==='mobile'?'Mobile':'Desktop'} layout · selected</small></div><span class="quick-edit-dot"></span></div>${controls}${geometry}<div class="quick-frame-note"><span>OUTPUT FRAME</span><b>${W.toLocaleString()} × ${H.toLocaleString()} px</b><small>${ratio} · ${state.device==='mobile'?'Mobile':'Desktop'}</small></div>`;
 const change=(id,fn)=>{const n=$('#'+id);if(n)n.addEventListener('change',()=>{snapshot();fn(n.value);liveCanvasUpdate(false)})};
 const quickLayout=()=>el.layouts[state.device]||(el.layouts[state.device]=clone(layoutFor(el)));
 bindPcRange('quickX',value=>{quickLayout().x=value;liveCanvasUpdate(true)},' px');
 bindPcRange('quickY',value=>{quickLayout().y=value;liveCanvasUpdate(true)},' px');
 if(el.type==='text')bindTextStudio(el,'quick');
 else if(el.type==='plate'){bindPlateStudio(el,'quick')}
 else if(el.type==='media'){
  $('#quickOpenMediaStudio').onclick=()=>openInspectorWindow();
  bindPcRange('quickMediaWidth',value=>{setMediaFrameWidth(el,value);liveCanvasUpdate(true)},' px');
 }else if(el.type==='button'){change('quickLabel',v=>el.content=v);change('quickUrl',v=>el.href=v)}
 else if(el.type==='collection'){
  change('quickCollectionLayout',v=>{snapshot();const c=normalizeCollection(el);c.layout=v;if(v==='pie')c.innerRadius=0;else if(v==='donut'&&Number(c.innerRadius)===0)c.innerRadius=54;if(v==='grid')c.gridColumns=c.gridColumns||2;renderAll();markChanged()});change('quickCollectionColumns',v=>{snapshot();normalizeCollection(el).gridColumns=Math.max(1,Math.min(4,Number(v)||2));renderAll();markChanged()});change('quickCenterLabel',v=>normalizeCollection(el).centerLabel=v);
 }
 else if(el.type==='data'){el.dataBlock=el.dataBlock||{};change('quickDataTitle',v=>el.dataBlock.title=v);change('quickDataSubtitle',v=>el.dataBlock.subtitle=v)}
 if(el.type!=='media'){
  bindPcRange('quickW',value=>{const lay=el.layouts[state.device]||(el.layouts[state.device]=clone(layoutFor(el)));lay.w=value;liveCanvasUpdate(true)},' px');
  bindPcRange('quickH',value=>{const lay=el.layouts[state.device]||(el.layouts[state.device]=clone(layoutFor(el)));lay.h=value;liveCanvasUpdate(true)},' px');
 }
}
function renderAll(){state.elements.forEach(el=>{if(el.type==='media'){el.media=el.media||{kind:'image',mode:'single',src:'',gallery:[]};if(!el.media.mode)el.media.mode=(el.media.gallery||[]).length?'gallery':'single';if(!el.media.aspectRatio)el.media.aspectRatio=el.media.mode==='gallery'?16/9:(layoutFor(el).w/Math.max(1,layoutFor(el).h));}});renderCanvas();renderLayers();renderInspector();updateHistoryButtons();$('#projectName').value=state.name||'My webpage';$$('.device-btn').forEach(b=>b.classList.toggle('active',b.dataset.device===state.device))}
function group(title,inner){return `<div class="group"><div class="group-head">${title}</div>${inner}</div>`}
function field(label,html,unit=''){return `<div class="field"><label>${label}${unit?`<span class="unit">${unit}</span>`:''}</label>${html}</div>`}
function numField(id,label,val,min=0,max=5000){return field(label,`<input id="${id}" type="number" min="${min}" max="${max}" value="${Number(val)||0}">`,'px')}
function colorField(id,label,val){return field(label,colorCodeInput(id,val,label))}
function selectField(id,label,options,value){return field(label,`<select id="${id}">${options.map(o=>`<option value="${esc(o[0])}" ${o[0]===value?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`)}
function fontOptions(current){return ALL_FONTS.map(([label,value])=>`<option value="${esc(value)}" ${current===value?'selected':''}>${esc(label)}</option>`).join('')}
function fontMenu(){return `<details class="font-section"><summary>Font library · 11 curated typefaces</summary><div class="font-list"><div class="font-caption">Professional</div>${FONT_PRO.map(([n,v])=>`<button class="font-chip" data-font="${esc(v)}">${n}</button>`).join('')}<div class="font-caption">Vintage & royal</div>${FONT_STYLE.map(([n,v])=>`<button class="font-chip stylish" data-font="${esc(v)}" style="font-family:${esc(v)}">${n}</button>`).join('')}</div></details>`}
function renderEffectsEditor(el){const e=effectSettings(el);return group('Depth & visual effects',`${selectField('effectPreset','Visual style',[['none','Flat · no effect'],['soft','Soft shadow'],['card','Raised card'],['floating','Floating 3D'],['emboss','Embossed'],['glass','Glass-like'],['dramatic','Deep shadow']],e.preset)}<div class="field-row">${field('Depth',`<input id="effectDepth" type="number" min=0 max=30 value="${e.depth}">`,'px')}${field('Hover lift',`<input id="effectLift" type="number" min=0 max=18 value="${e.hoverLift}">`,'px')}</div><label class="check-line"><input id="effectBevel" type="checkbox" ${e.bevel?'checked':''}> Add a subtle bevel / inner edge</label><div class="effect-preview-note">Effects apply to this element in the editor preview and exported webpage. Hover lift adds a small 3D rise when a visitor points at it.</div>`)}
function bindEffectsEditor(el){const update=(key,val)=>{snapshot();el.effects=el.effects||{};el.effects[key]=val;renderCanvas();markChanged()};const preset=$('#effectPreset');if(preset)preset.onchange=e=>{const map={none:[0,0],soft:[5,.16],card:[9,.19],floating:[16,.24],emboss:[5,.13],glass:[10,.18],dramatic:[22,.3]};snapshot();el.effects=el.effects||{};el.effects.preset=e.target.value;el.effects.depth=map[e.target.value][0];el.effects.opacity=map[e.target.value][1];renderAll();markChanged()};const depth=$('#effectDepth');if(depth)depth.onchange=e=>update('depth',Math.max(0,Math.min(30,Number(e.target.value)||0)));const lift=$('#effectLift');if(lift)lift.onchange=e=>update('hoverLift',Math.max(0,Math.min(18,Number(e.target.value)||0)));const bevel=$('#effectBevel');if(bevel)bevel.onchange=e=>update('bevel',e.target.checked)}
function geometryEditor(el){
 const l=layoutFor(el),actions=`<div class="action-row" style="margin-top:9px"><button class="small-btn" id="centerX">Center horizontally</button><button class="small-btn" id="centerY">Center vertically</button><button class="small-btn" id="duplicateBox" title="Create an editable copy of this item">Duplicate item</button><button class="small-btn" id="saveItemTemplate" title="Save this element to the item library">Save as item template</button><button class="small-btn" id="deleteBox">Delete box</button></div>`;
 const title=el.type==='media'?'Position & frame size':'Position & dimensions';
 const controls=el.type==='media'?`${pcRangeControl('boxX','X position',l.x,0,5000,1,' px')}${pcRangeControl('boxY','Y position',l.y,0,5000,1,' px')}${pcRangeControl('boxMediaWidth','Frame width',l.w,80,Math.max(1800,pageWidth()*1.5),10,' px')}<div class="tiny-note">Aspect ratio locked to the original media dimensions (${aspectRatioLabel(Math.round(mediaAspectRatio(el)*1000),1000)}). Resize from a corner or adjust the frame width here.</div>${actions}`:`${pcRangeControl('boxX','X position',l.x,0,5000,1,' px')}${pcRangeControl('boxY','Y position',l.y,0,5000,1,' px')}${pcRangeControl('boxW','Width',l.w,24,Math.max(1800,pageWidth()*1.5),10,' px')}${pcRangeControl('boxH','Height',l.h,24,Math.max(1200,pageHeight()*1.5),10,' px')}<div class="tiny-note">Drag the box on the canvas, or adjust the scales. The canvas shows live measurement labels.</div>${actions}`;
 return `<details class="pc-advanced-geometry" open><summary><span>${title}</span><small>Position & size</small></summary><div class="pc-advanced-geometry-content">${controls}</div></details>`;
}
function closeInspectorWindow(){const p=$('#inspector'),back=$('#inspectorBackdrop');if(p)p.classList.remove('open');if(back){back.classList.remove('show');back.setAttribute('aria-hidden','true')}$('#showEditorBtn')?.focus({preventScroll:true})}
function bindInspectorClose(){const b=$('#closeInspector');if(b)b.onclick=closeInspectorWindow}
function bindPagePreviewButton(){const button=$('#pcOpenPagePreview');if(button)button.onclick=openPageComparePreview}
function buildPagePreviewDocument(snapshotState){
 const liveState=state;
 try{
  state=clone(snapshotState);
  return {html:exportHTML(),width:pageWidth(),height:pageDocumentHeight(state.device||'desktop')};
 }finally{state=liveState;}
}
function fitPagePreviewFrame(frame){
 if(!frame)return;
 const viewport=frame.closest('.pc-preview-viewport');
 if(!viewport)return;
 const width=Math.max(320,Number(frame.dataset.pageWidth)||1440);
 const scale=Math.min(1,Math.max(.12,(viewport.clientWidth-22)/width));
 frame.style.width=width+'px';
 frame.style.height=Math.max(400,Number(frame.dataset.pageHeight)||900)+'px';
 frame.style.zoom=String(Number(scale.toFixed(4)));
}
function setPagePreviewFrame(frameId,snapshotState){
 const frame=$('#'+frameId);if(!frame)return;
 const result=buildPagePreviewDocument(snapshotState);
 frame.dataset.pageWidth=String(result.width);frame.dataset.pageHeight=String(result.height);
 frame.onload=()=>fitPagePreviewFrame(frame);
 frame.srcdoc=result.html;
 requestAnimationFrame(()=>fitPagePreviewFrame(frame));
}
function openPageComparePreview(){
 const modal=$('#pcPagePreviewModal');if(!modal)return;
 if(!editorPreviewCheckpoint){editorPreviewCheckpoint=clone(state);editorPreviewHistoryLength=history.length;}
 setPagePreviewFrame('pcPreviewBefore',editorPreviewCheckpoint);
 setPagePreviewFrame('pcPreviewAfter',state);
 const hasChanges=JSON.stringify(state)!==JSON.stringify(editorPreviewCheckpoint);
 const undoButton=$('#pcPagePreviewUndo');if(undoButton)undoButton.disabled=!hasChanges;
 modal.classList.add('show');modal.setAttribute('aria-hidden','false');
 $('#pcPagePreviewClose')?.focus({preventScroll:true});
 requestAnimationFrame(()=>{$$('.pc-preview-viewport iframe').forEach(fitPagePreviewFrame)});
}
function closePageComparePreview(){
 const modal=$('#pcPagePreviewModal');if(!modal)return;
 modal.classList.remove('show');modal.setAttribute('aria-hidden','true');
 $('#pcOpenPagePreview')?.focus({preventScroll:true});
}
function applyPageComparePreview(){
 editorPreviewCheckpoint=clone(state);editorPreviewHistoryLength=history.length;
 closePageComparePreview();
 notify('Changes accepted in the page preview. Save the project to keep them.');
}
function undoPageComparePreview(){
 if(!editorPreviewCheckpoint){closePageComparePreview();return;}
 if(JSON.stringify(state)===JSON.stringify(editorPreviewCheckpoint)){closePageComparePreview();return;}
 const changedVersion=clone(state);
 state=clone(editorPreviewCheckpoint);
 history=history.slice(0,editorPreviewHistoryLength);
 future=[changedVersion];
 renderAll();updateHistoryButtons();markChanged();
 editorPreviewCheckpoint=clone(state);editorPreviewHistoryLength=history.length;
 closePageComparePreview();
 notify('Changes from this editing session were undone.');
}
function openInspectorWindow(){const p=$('#inspector'),back=$('#inspectorBackdrop');if(!p)return;const opening=!p.classList.contains('open');renderInspector();if(opening){editorPreviewCheckpoint=clone(state);editorPreviewHistoryLength=history.length;}p.classList.add('open');if(back){back.classList.add('show');back.setAttribute('aria-hidden','false')}const first=p.querySelector('input,select,textarea,button');if(first)first.focus({preventScroll:true})}
function openMobileInspector(){}
function renderInspector(){
 const panel=$('#inspector'),el=activeElement();
 if(!panel)return;
 const wasOpen=panel.classList.contains('open'),previousScroll=panel.scrollTop;
 if(!el){panel.innerHTML=renderBackgroundEditor();bindInspectorClose();bindPagePreviewButton();bindBackgroundEditor();if(wasOpen)panel.scrollTop=previousScroll;return}
 let html=`<div class="right-head"><div><h2>${typeNames[el.type]} Studio</h2><p>Selected element · ${state.device==='mobile'?'Mobile':'Desktop'} layout</p></div><div class="header-tools"><span class="editor-badge">${el.type.toUpperCase()}</span><button class="small-btn pc-open-page-preview" id="pcOpenPagePreview" type="button">Preview ↗</button><button class="small-btn inspector-close" id="closeInspector">Done</button></div></div>`;
 if(el.type==='text')html+=renderTextStudio(el,'full');
 else if(el.type==='media')html+=renderMediaEditor(el);
 else if(el.type==='plate')html+=renderPlateStudio(el,'full');
 else{
  html+=`<div class="tiny-note inspector-intro">Position and size are independent for desktop and mobile. Content and appearance are shared.</div>`;
  if(el.type==='button')html+=renderButtonEditor(el);
  if(el.type==='collection')html+=renderCollectionEditor(el);
  if(el.type==='sheet')html+=renderSheetEditor(el);
  if(el.type==='data')html+=renderDataBlockEditor(el);
  if(el.type==='decoration')html+=renderDecorationEditor(el);
  html+=renderEffectsEditor(el);
 }
 html+=geometryEditor(el);
 panel.innerHTML=html;bindInspectorClose();bindPagePreviewButton();bindCommonInspector(el);
 if(el.type==='text')bindTextStudio(el,'full');
 if(el.type==='button')bindButtonEditor(el);
 if(el.type==='collection')bindCollectionEditor(el);
 if(el.type==='media')bindMediaEditor(el);
 if(el.type==='plate')bindPlateStudio(el,'full');
 if(el.type==='sheet')bindSheetEditor(el);
 if(el.type==='data')bindDataBlockEditor(el);
 if(el.type==='decoration')bindDecorationEditor(el);
 if(!['text','media','plate'].includes(el.type))bindEffectsEditor(el);
 if(wasOpen)panel.scrollTop=previousScroll;
}
function renderDecorationEditor(el){
 const d=el.decoration||{};
 return group('Decorative element',`${selectField('decorationVariant','Pattern',DECORATION_VARIANTS,d.variant||'fine-weave')}${colorField('decorationColor','Stroke colour',d.color||'#b18b58')}<div class="field-row">${field('Opacity',`<input id="decorationOpacity" type="range" min="0" max="1" step=".02" value="${d.opacity??.28}">`)}${field('Line thickness',`<input id="decorationWidth" type="range" min=".5" max="8" step=".5" value="${d.lineWidth||1.5}">`,'px')}</div><div class="tiny-note">Choose the ornamental pattern, ink colour, opacity and stroke weight. Position and dimensions can be adjusted separately below.</div>`);
}
function bindDecorationEditor(el){
 const bind=(id,key,convert=v=>v)=>{const node=$('#'+id);if(!node)return;node.addEventListener('change',e=>{const raw=node.hasAttribute('data-color-code')?normaliseHexColor(e.target.value):e.target.value;if(node.hasAttribute('data-color-code')&&!raw){updateColorSwatch(node);return;}snapshot();el.decoration=el.decoration||{};el.decoration[key]=convert(raw);renderCanvas();markChanged()})};
 bind('decorationVariant','variant');
 bind('decorationColor','color');
 bind('decorationOpacity','opacity',Number);
 bind('decorationWidth','lineWidth',Number);
}
function renderTextEditor(el){return renderTextStudio(el,'full')}
function renderButtonEditor(el){const shape=el.style.shape||'roundedRect',finish=isTransparentFill(el.style.fillMode)?'transparent':'solid';return group('Button content',`${field('Button label',`<input id="buttonLabel" type="text" value="${esc(el.content)}">`)}${field('Destination URL',`<input id="buttonUrl" type="text" value="${esc(el.href)}" placeholder="pages/advanced-accounting.html or https://example.com">`)}<div class="tiny-note">For GitHub Pages, use a relative file path such as pages/advanced-accounting.html. The path is relative to the page being exported.</div><label class="check-line"><input id="buttonNewTab" type="checkbox" ${el.newTab?'checked':''}> Open link in a new tab</label>${selectField('buttonClickAnimation','Click animation',[['press','Press'],['bounce','Bounce'],['pulse','Pulse'],['tilt','Tilt'],['shake','Shake'],['none','None']],el.style.clickAnimation||'press')}`)+group('Button shape',`${selectField('buttonShape','Shape',BUTTON_SHAPES,shape)}${shape==='polygon'?field('Polygon sides',`<input id="buttonPolygonSides" type="number" min="3" max="24" value="${Number(el.style.polygonSides)||6}">`):''}<div class="tiny-note">Clean geometric edges, considered proportions and consistent stroke weight. Circle and oval buttons work best with a compact label.</div>`)+group('Signature palette',`${selectField('buttonPalette','Colour pairing',Object.entries(BUTTON_PALETTES).map(([k,v])=>[k,v.label]),el.style.palette||'olive')}<div class="tiny-note">Muted heritage tones, deep inks and warm metallic accents. Choose a pairing, then fine-tune each colour below.</div>`)+group('Typography',`${selectField('buttonFont','Font family',ALL_FONTS.map(([name,css])=>[css,name]),el.style.fontFamily)}<div class="field-row">${field('Font size',`<input id="buttonSize" type="number" min="8" max="80" value="${el.style.fontSize}">`,'px')}${selectField('buttonWeight','Weight',[['400','Regular'],['500','Medium'],['600','Semibold'],['700','Bold'],['800','Extra bold']],String(el.style.fontWeight))}</div>${colorField('buttonTextColor','Text colour',el.style.color)}${colorField('buttonHoverText','Hover label colour',el.style.hoverTextColor||el.style.color)}`)+group('Button finish',`${selectField('buttonFinish','Interior',[['solid','Solid fill'],['transparent','Transparent fill · show surface beneath']],finish)}${surfaceFinishOptions(el.style.surfaceFinish||'matte','buttonSurfaceFinish')}<div class="tiny-note">Transparent fill lets the page background, image or plate show through the button interior.</div><div class="field-row">${colorField('buttonBg','Fill / outline tint',el.style.background)}${colorField('buttonHover','Hover fill',el.style.hoverBackground)}</div><div class="field-row">${colorField('buttonBorder','Outline colour',el.style.borderColor)}${field('Outline thickness',`<input id="buttonBorderWidth" type="number" min="0" max="20" step="0.5" value="${el.style.borderWidth}">`,'px')}</div><div class="field-row">${selectField('buttonBorderStyle','Outline style',[['solid','Solid'],['double','Double'],['dashed','Dashed'],['dotted','Dotted']],el.style.borderStyle||'solid')}${field('Corner radius',`<input id="buttonRadius" type="number" min="0" max="100" value="${el.style.borderRadius}">`,'px')}</div><div class="field-row">${field('Horizontal padding',`<input id="buttonPadX" type="number" min="0" max="100" value="${el.style.paddingX}">`,'px')}${field('Vertical padding',`<input id="buttonPadY" type="number" min="0" max="100" value="${el.style.paddingY}">`,'px')}</div>`)+fontMenu()}
function renderCollectionEditor(el){
 const c=normalizeCollection(el);if(activeSegmentIndex>=c.segments.length)activeSegmentIndex=0;const s=c.segments[activeSegmentIndex],choices=c.segments.map((item,i)=>[String(i),`${i+1}. ${item.label||'Untitled button'}`]);
 const layoutOptions=[['pie','Pie · circular sectors'],['donut','Donut · ring menu'],['grid','Button grid · rows']];
 const arrangementExtra=c.layout==='grid'?`<div class="field-row">${field('Buttons per row',`<select id="collectionGridColumns">${[1,2,3,4].map(n=>`<option value="${n}" ${c.gridColumns===n?'selected':''}>${n}</option>`).join('')}</select>`)}${field('Button gap',`<input id="collectionGap" type="number" min="8" max="38" value="${Math.max(8,Number(c.gap)||18)}">`,'px')}</div><div class="tiny-note">Grid collections arrange individual linked buttons into evenly spaced rows. Change the number of columns to suit your labels.</div>`:`<div class="field-row">${field('Segment gap',`<input id="collectionGap" type="number" min="0" max="12" step="0.2" value="${c.gap}">`,'degrees')}${field('Starting angle',`<input id="collectionAngle" type="number" min="-360" max="360" value="${c.startAngle}">`,'degrees')}</div>${c.layout==='donut'?`<div class="field-row">${field('Inner radius',`<input id="collectionInner" type="number" min="20" max="78" value="${Math.max(20,c.innerRadius)}">`,'%')}${field('Centre label',`<input id="collectionCenterLabel" type="text" maxlength="24" value="${esc(c.centerLabel)}" placeholder="e.g. MENU">`)}</div>`:''}`;
 return group('Collection layout',`${selectField('collectionLayout','Arrangement',layoutOptions,c.layout)}${field('Number of buttons',`<input id="collectionCount" type="number" min="2" max="16" value="${c.segments.length}">`)}${arrangementExtra}<div class="tiny-note">Each button remains an independent link and can have its own label, destination and colour.</div>`)+group('Collection finish',`${selectField('collectionPalette','Colour pairing',Object.entries(BUTTON_PALETTES).map(([k,v])=>[k,v.label]),c.palette||'olive')}${selectField('collectionFinish','Segment fill',[['solid','Solid fill'],['transparent','Transparent fill · show surface beneath']],c.fillMode||'solid')}${surfaceFinishOptions(c.fillFinish||'matte','collectionSurfaceFinish')}<div class="field-row">${colorField('collectionBorder',isTransparentFill(c.fillMode)?'Outline colour':'Separator colour',c.borderColor||'#f4efe5')}${field('Outline thickness',`<input id="collectionBorderWidth" type="number" min="0" max="24" step="0.5" value="${Number(c.borderWidth??3)}">`,'px')}</div>${selectField('collectionBorderStyle','Outline style',[['solid','Solid'],['dashed','Dashed'],['dotted','Dotted']],c.borderStyle||'solid')}`)+group('Collection-wide colours',`${colorField('collectionAllFill','Fill / outline colour · all buttons',c.globalFill)}<div class="field-row">${colorField('collectionAllHover','Hover fill · all buttons',c.globalHoverFill)}${colorField('collectionAllText','Label colour · all buttons',c.globalTextColor)}</div>${colorField('collectionAllHoverText','Hover label colour · all buttons',c.globalHoverTextColor)}<div class="tiny-note">Transparent fill lets the plate, image or page background show through. Hover fill remains visible on interaction.</div>`)+group('Collection click animation',`${selectField('collectionClickAnimation','Default click animation',[['press','Press'],['bounce','Bounce'],['pulse','Pulse'],['tilt','Tilt'],['shake','Shake'],['none','None']],c.clickAnimation||'press')}`)+group('Edit a button',`${field('Selected button',`<select id="collectionActiveSegment">${choices.map(o=>`<option value="${o[0]}" ${Number(o[0])===activeSegmentIndex?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`)}${field('Button label',`<input id="segmentLabel" type="text" maxlength="32" value="${esc(s.label)}">`)}${field('Destination URL',`<input id="segmentUrl" type="text" value="${esc(s.href||'')}" placeholder="pages/section.html or https://example.com">`)}<label class="check-line"><input id="segmentNewTab" type="checkbox" ${s.newTab?'checked':''}> Open this link in a new tab</label><div class="field-row">${colorField('segmentFill',isTransparentFill(c.fillMode)?'Outline colour':'Button colour',s.fill)}${colorField('segmentHover','Hover fill',s.hoverFill||c.globalHoverFill||s.fill)}</div><div class="field-row">${colorField('segmentTextColor','Label colour',s.textColor)}${colorField('segmentHoverText','Hover label colour',s.hoverTextColor||s.textColor)}</div>${selectField('segmentClickAnimation','Click animation',[['','Use collection default'],['press','Press'],['bounce','Bounce'],['pulse','Pulse'],['tilt','Tilt'],['shake','Shake'],['none','None']],s.clickAnimation||'')}`)+group('Typography',`${selectField('collectionFont','Font family',ALL_FONTS.map(([name,css])=>[css,name]),el.style.fontFamily||'Inter,Arial,sans-serif')}<div class="field-row">${field('Label size',`<input id="collectionFontSize" type="number" min="10" max="48" value="${el.style.fontSize||22}">`,'px')}${selectField('collectionFontWeight','Weight',[['400','Regular'],['500','Medium'],['600','Semibold'],['700','Bold'],['800','Extra bold']],String(el.style.fontWeight||'700'))}</div>${c.layout==='donut'?colorField('collectionCenterTextColor','Centre label colour',c.centerTextColor||'#343b4b'):''}`)+fontMenu();
}
function renderMediaEditor(el){
 const media=el.media||(el.media={kind:'image',mode:'single',src:'',alt:'Media content',gallery:[],aspectRatio:16/9});
 const galleryMode=media.mode==='gallery'||(media.gallery||[]).length>0;
 if(galleryMode){
  const slides=media.gallery||[];
  const rows=slides.map((item,i)=>`<div class="pc-album-row"><div class="pc-album-thumb">${item.src?`<img src="${item.src}" alt="">`:`IMAGE ${i+1}`}</div><div class="pc-album-info"><b>Image ${i+1}</b><small>${esc(item.alt|| (item.placeholder?'Placeholder · ready to replace':'Image attached'))}</small></div><div class="pc-album-actions"><button type="button" data-gallery-replace="${i}">Replace</button><button type="button" data-gallery-remove="${i}" aria-label="Remove image ${i+1}">×</button></div></div>`).join('');
  return `<div class="pc-media-studio"><section class="pc-media-card"><div class="pc-media-card-head"><strong>Image album</strong><span class="pc-ratio-pill">${slides.length} slides</span></div><div class="pc-media-meta"><b>Your scrollable album</b>Each slide occupies the same frame. Use Replace to fill a placeholder, or add more images at the end.</div><div class="pc-album-list">${rows||'<div class="pc-media-meta">No slides yet. Add a placeholder or choose images.</div>'}</div><div class="pc-media-secondary"><button type="button" id="galleryAddImages">＋ Add images</button><button type="button" id="galleryAddPlaceholder">＋ Add placeholder</button><button type="button" class="pc-danger" id="removeMedia">Remove album</button></div></section><div class="pc-hint">The album scrolls one image at a time. The canvas frame stays fixed while visitors move through the slides.</div></div>`;
 }
 const hasSource=!!media.src,kind=media.kind==='video'?'Video':hasSource?'Image':'No media selected';
 return `<div class="pc-media-studio"><section class="pc-media-card"><div class="pc-media-card-head"><strong>Single media</strong><span class="pc-ratio-pill">${kind}</span></div><button type="button" class="pc-media-pick" id="chooseMedia">＋ Choose image or video</button><div class="pc-media-meta"><b>${hasSource?esc(media.alt||'Media source attached'):'Your frame is ready'}</b>${hasSource?`Original dimensions define the frame ratio · ${aspectRatioLabel(Math.round(mediaAspectRatio(el)*1000),1000)}.`:'Choose a file or enter a direct image/video URL. The frame will adopt its original proportions.'}</div><label class="pc-studio-label" for="mediaUrl">Or use a direct media URL</label><input class="pc-media-url" id="mediaUrl" type="url" value="${media.src&&!media.src.startsWith('data:')?esc(media.src):''}" placeholder="https://example.com/image.jpg or video.mp4"><label class="pc-studio-label" for="mediaAlt">Alternative text</label><input class="pc-media-url" id="mediaAlt" type="text" value="${esc(media.alt||'')}" placeholder="Describe the image"><div class="pc-media-secondary"><button type="button" class="pc-danger" id="removeMedia">Remove media source</button></div></section><div class="pc-hint">The frame has rounded corners and a subtle shadowed outline. Resize it from any corner on the canvas; its original aspect ratio stays locked.</div></div>`;
}
function renderDataBlock(el){const d=el.dataBlock||{kind:'bar',title:'Data visualisation',subtitle:'',values:[35,65,48,82]};const vals=(d.values||[35,65,48,82]).map(v=>Math.max(8,Math.min(100,Number(v)||8)));let visual='';if(d.kind==='bar'||d.kind==='comparison'){visual='<div class="data-bars">'+vals.map(v=>`<i style="height:${v}%"></i>`).join('')+'</div>'}else if(d.kind==='pie'){visual='<div class="data-pie"></div>'}else if(d.kind==='line'||d.kind==='area'){visual='<div class="data-line"><svg viewBox="0 0 400 170" preserveAspectRatio="none"><path d="M0 145 '+vals.map((v,i)=>`L${i*400/Math.max(1,vals.length-1)} ${150-v*1.35}`).join(' ')+' L400 170 L0 170 Z" fill="'+(d.kind==='area'?'#dce6d5':'none')+'" stroke="#819574" stroke-width="4"/></svg></div>'}else if(d.kind==='map'){visual='<div class="data-map">⌖</div>'}else if(d.kind==='metric'){visual=`<div class="data-metric">${esc(d.value||'72%')}</div>`}else{visual='<div class="data-bars">'+vals.map(v=>`<i style="height:${v}%"></i>`).join('')+'</div>'}return `<div class="data-block"><h3>${esc(d.title||'Data visualisation')}</h3><p>${esc(d.subtitle||'')}</p>${visual}</div>`}
function renderDataBlockEditor(el){const d=el.dataBlock||{};return group('Data block content',`${field('Title',`<input id="dataTitle" type="text" value="${esc(d.title||'')}" maxlength="100">`)}${field('Description',`<input id="dataSubtitle" type="text" value="${esc(d.subtitle||'')}" maxlength="160">`)}${d.kind==='metric'?field('Headline value',`<input id="dataValue" type="text" value="${esc(d.value||'72%')}">`):field('Values (comma separated)',`<input id="dataValues" type="text" value="${(d.values||[35,65,48,82]).join(', ')}">`)}<div class="tiny-note">${({table:'A structured table can be added from the Data templates.',comparison:'A comparison visual starter.',bar:'Bar chart starter visual.',pie:'Pie chart starter visual.',line:'Line graph starter visual.',area:'Area graph starter visual.',map:'Map placeholder for your geographic content.',metric:'Headline metric visual.'})[d.kind]||'Data visual starter.'}</div>`)+group('Visual format',`<div class="editor-badge">${esc((d.kind||'data').toUpperCase())} TEMPLATE</div><div class="tiny-note">Choose another template from Data on the left to add a different visual block.</div>`)}
function bindDataBlockEditor(el){['dataTitle','dataSubtitle','dataValue'].forEach(id=>{const n=$('#'+id);if(n)n.onchange=()=>{snapshot();el.dataBlock[id==='dataTitle'?'title':id==='dataSubtitle'?'subtitle':'value']=n.value;renderCanvas();markChanged()}});const vals=$('#dataValues');if(vals)vals.onchange=()=>{const a=vals.value.split(',').map(v=>Math.max(0,Math.min(100,Number(v.trim())||0))).slice(0,12);snapshot();el.dataBlock.values=a;renderCanvas();markChanged()}}
function renderSheetEditor(el){const s=el.sheet;let table='<div class="sheet-wrap"><table class="sheet-grid"><thead><tr><th></th>'+Array.from({length:s.cols},(_,c)=>`<th>${String.fromCharCode(65+c)}</th>`).join('')+'</tr></thead><tbody>';for(let r=0;r<s.rows;r++){table+=`<tr><th>${r+1}</th>`;for(let c=0;c<s.cols;c++)table+=`<td><input data-cell="${r},${c}" value="${esc(s.cells[r]?.[c]||'')}" aria-label="Cell ${r+1}, ${c+1}"></td>`;table+='</tr>'}table+='</tbody></table></div>';return group('Table editor',`<div class="sheet-tools"><button id="addSheetRow">＋ Row</button><button id="addSheetCol">＋ Column</button><button id="removeSheetRow">− Row</button><button id="removeSheetCol">− Column</button></div>${table}<div class="tiny-note">Click any cell and type. Add or remove rows and columns here. The canvas shows the live spreadsheet section.</div><label class="check-line" style="margin-top:9px"><input id="sheetHeader" type="checkbox" ${s.headerRow?'checked':''}> Use first row as headings</label>`)+group('Table appearance',`<div class="field-row">${field('Text size',`<input id="sheetFontSize" type="number" min="8" max="28" value="${el.style.fontSize}">`,'px')}${colorField('sheetBorder','Grid colour',el.style.borderColor)}</div>${colorField('sheetHeaderBg','Heading row fill',el.style.headerBackground)}${surfaceFinishOptions(el.style.headerSurfaceFinish||'matte','sheetHeaderFinish')}`)}
function renderBackgroundEditor(){
 const bg=bgFor(),device=state.device,viewport=pageHeight(),docHeight=pageDocumentHeight(),extension=Math.max(0,docHeight-viewport);
 const imageTools=`<button class="small-btn" id="chooseBackground">＋ Choose background image</button><div class="tiny-note">${bg.image?'Image attached.':'Select an image from your device.'} Cover fills the frame proportionally and crops only where needed. It never stretches the image out of shape.</div>${field('Image fit',`<select id="bgImageFit"><option value="cover" ${(bg.fit||'cover')==='cover'?'selected':''}>Cover · Fill the frame</option><option value="contain" ${bg.fit==='contain'?'selected':''}>Contain · Show the whole image</option></select>`)}${field('Image position',`<select id="bgImagePosition"><option value="center center" ${(bg.position||'center center')==='center center'?'selected':''}>Centre</option><option value="center top" ${bg.position==='center top'?'selected':''}>Top</option><option value="center bottom" ${bg.position==='center bottom'?'selected':''}>Bottom</option><option value="left center" ${bg.position==='left center'?'selected':''}>Left</option><option value="right center" ${bg.position==='right center'?'selected':''}>Right</option></select>`)}<button class="danger-btn" id="removeBackground" style="margin-top:8px">Remove background image</button>`;
 return `<div class="right-head"><div><h2>Background editor</h2><p>Page surface · ${device==='mobile'?'Mobile':'Desktop'} view</p></div><div class="header-tools"><span class="editor-badge">PAGE</span><button class="small-btn pc-open-page-preview" id="pcOpenPagePreview" type="button">Preview ↗</button><button class="small-btn inspector-close" id="closeInspector">Done</button></div></div>
 <div class="scope-box"><label>Background applies to</label><select id="bgScope"><option value="shared" ${scope==='shared'?'selected':''}>Both views · Shared</option><option value="device" ${scope==='device'?'selected':''}>Current device only</option></select><div class="tiny-note">Choose a shared background or give desktop and mobile their own surfaces.</div></div>
 ${group('Background type',`<div class="segmented" id="bgType"><button data-type="solid" class="${bg.type==='solid'?'active':''}">Solid</button><button data-type="gradient" class="${bg.type==='gradient'?'active':''}">Gradient</button><button data-type="image" class="${bg.type==='image'?'active':''}">Image</button></div>`)}
 ${bg.type==='solid'?group('Surface colour',`${colorField('bgColor','Background colour',bg.color)}${surfaceFinishOptions(bg.surfaceFinish||'matte','bgSurfaceFinish')}`):bg.type==='gradient'?group('Gradient',`<div class="field-row">${colorField('bgColor','Start colour',bg.color)}${colorField('bgColor2','End colour',bg.color2)}</div>${field('Gradient angle',`<input id="bgAngle" type="range" min="0" max="360" value="${bg.angle||135}">`,'degrees')}${surfaceFinishOptions(bg.surfaceFinish||'matte','bgSurfaceFinish')}`):group('Background image',`${imageTools}${surfaceFinishOptions(bg.surfaceFinish||'matte','bgSurfaceFinish')}`)}
 ${group('Page extension',`<div class="extension-summary"><div class="extension-line"><span>Visible frame height</span><strong>${viewport.toLocaleString()} px</strong></div><div class="extension-line"><span>Full page height</span><strong>${docHeight.toLocaleString()} px</strong></div><div class="extension-line"><span>Scrollable below frame</span><strong>${extension.toLocaleString()} px</strong></div><div class="extension-note">The page grows automatically when a box extends below the frame. The background remains fitted to the frame while the content scrolls over it.</div></div>${field('Extra bottom space',`<input id="extraPageSpace" type="number" min="0" max="5000" step="20" value="${Number(state.page[device+'ExtraBottom'])||0}">`,'px')}<div class="tiny-note">Adds blank space after the lowest box. Set to 0 to use only the space required by your content.</div>`)}
 ${group('Viewport dimensions',`<div class="viewport-dimension-card"><div class="viewport-dimension-title">▭ Desktop canvas</div><div class="field-row">${field('Width',`<input id="desktopWidth" type="number" min="768" max="3840" value="${Number(state.page.desktopWidth)||1440}">`,'px')}${field('Height',`<input id="desktopHeight" type="number" min="400" max="8000" value="${Number(state.page.desktopHeight)||900}">`,'px')}</div></div><div class="viewport-dimension-card"><div class="viewport-dimension-title">▯ Mobile portal</div><div class="field-row">${field('Width',`<input id="mobileWidth" type="number" min="320" max="600" value="${Number(state.page.mobileWidth)||390}">`,'px')}${field('Height',`<input id="mobileHeight" type="number" min="400" max="8000" value="${Number(state.page.mobileHeight)||844}">`,'px')}</div></div><div class="tiny-note">Use the viewport bar above the canvas for quick presets, or enter exact dimensions here. A standard starting point is 1440 × 900 desktop and 390 × 844 mobile.</div>`)}
 <div class="group"><button class="small-btn" id="deselectAll">Deselect all boxes</button></div>`;
}
function bindScope(){const x=$('#deviceScope');if(x)x.onchange=()=>{scope=x.value;renderInspector()}}
function bindCommonInspector(el){
 bindScope();
 const fullLayout=()=>el.layouts[state.device]||(el.layouts[state.device]=clone(layoutFor(el)));
 bindPcRange('boxX',value=>{fullLayout().x=value;liveCanvasUpdate(false)},' px');
 bindPcRange('boxY',value=>{fullLayout().y=value;liveCanvasUpdate(false)},' px');
 if(el.type==='media')bindPcRange('boxMediaWidth',value=>{setMediaFrameWidth(el,value);liveCanvasUpdate(false)},' px');
 else{
  bindPcRange('boxW',value=>{const l=el.layouts[state.device]||(el.layouts[state.device]=clone(layoutFor(el)));l.w=value;liveCanvasUpdate(false)},' px');
  bindPcRange('boxH',value=>{const l=el.layouts[state.device]||(el.layouts[state.device]=clone(layoutFor(el)));l.h=value;liveCanvasUpdate(false)},' px');
 }
 $('#centerX').onclick=()=>{snapshot();const l=layoutFor(el);l.x=Math.round((pageWidth()-l.w)/2);renderAll();markChanged()};
 $('#centerY').onclick=()=>{snapshot();const l=layoutFor(el);l.y=Math.round((pageHeight()-l.h)/2);renderAll();markChanged()};
 $('#deleteBox').onclick=()=>deleteElement(el.id);$('#duplicateBox').onclick=()=>duplicateElement(el.id);$('#saveItemTemplate').onclick=()=>openItemTemplates(el);

}
function setTextStyle(key,val){const el=activeElement();if(!el)return;snapshot();el.style[key]=val;renderCanvas();markChanged()}
function bindTextEditor(el){bindTextStudio(el,'full')}
function bindButtonEditor(el){const bind=(id,key,conv=v=>v)=>{const n=$('#'+id);if(n)n.addEventListener('change',e=>{const raw=n.hasAttribute('data-color-code')?normaliseHexColor(e.target.value):e.target.value;if(n.hasAttribute('data-color-code')&&!raw){updateColorSwatch(n);return;}setElProp(key,conv(raw))})};bind('buttonLabel','content');bind('buttonUrl','href');$('#buttonNewTab').onchange=e=>setElProp('newTab',e.target.checked);const shapeNode=$('#buttonShape');if(shapeNode)shapeNode.onchange=e=>{snapshot();el.style.shape=e.target.value;if(e.target.value==='circle'){['desktop','mobile'].forEach(d=>{const l=el.layouts[d]||(el.layouts[d]=clone(layoutFor(el,d)));const size=Math.max(110,Math.min(160,Math.max(l.w,l.h<110?110:l.h)));l.w=size;l.h=size})}renderAll();markChanged()};bind('buttonPolygonSides','polygonSides',v=>Math.max(3,Math.min(24,Number(v)||6)));bind('buttonFont','fontFamily');bind('buttonSize','fontSize',Number);bind('buttonWeight','fontWeight');bind('buttonBg','background',v=>normaliseHexColor(v));bind('buttonHover','hoverBackground',v=>normaliseHexColor(v));bind('buttonTextColor','color',v=>normaliseHexColor(v));bind('buttonHoverText','hoverTextColor',v=>normaliseHexColor(v));bind('buttonBorder','borderColor',v=>normaliseHexColor(v));bind('buttonBorderWidth','borderWidth',v=>Math.max(0,Math.min(20,Number(v)||0)));bind('buttonBorderStyle','borderStyle');bind('buttonRadius','borderRadius',Number);bind('buttonPadX','paddingX',Number);bind('buttonPadY','paddingY',Number);bind('buttonClickAnimation','clickAnimation');const finish=$('#buttonFinish');if(finish)finish.onchange=e=>{snapshot();el.style.fillMode=isTransparentFill(e.target.value)?'transparent':'solid';if(isTransparentFill(e.target.value)){el.style.borderWidth=Math.max(3,Number(el.style.borderWidth)||0);const pal=BUTTON_PALETTES[el.style.palette];if(pal)el.style.color=pal.outlineText}else{const pal=BUTTON_PALETTES[el.style.palette];if(pal)el.style.color=pal.text}renderAll();markChanged()};const surface=$('#buttonSurfaceFinish');if(surface)surface.onchange=e=>setElProp('surfaceFinish',e.target.value);const palette=$('#buttonPalette');if(palette)palette.onchange=e=>{snapshot();applyButtonPalette(el,e.target.value);renderAll();markChanged()};$$('.font-chip').forEach(b=>b.onclick=()=>setElProp('fontFamily',b.dataset.font))}
function setCollectionProp(key,value){const el=activeElement();if(!el||el.type!=='collection')return;snapshot();const c=normalizeCollection(el);c[key]=value;renderAll();markChanged()}
function setSegmentProp(key,value){const el=activeElement();if(!el||el.type!=='collection')return;snapshot();const c=normalizeCollection(el);const s=c.segments[activeSegmentIndex];if(!s)return;s[key]=value;renderCanvas();renderLayers();markChanged()}
function setCollectionAllColor(key,value){const el=activeElement();if(!el||el.type!=='collection')return;snapshot();const c=normalizeCollection(el);const map={globalFill:'fill',globalHoverFill:'hoverFill',globalTextColor:'textColor',globalHoverTextColor:'hoverTextColor'};c[key]=value;c.segments.forEach(seg=>seg[map[key]]=value);renderAll();markChanged()}
function bindCollectionEditor(el){const c=normalizeCollection(el);const change=(id,fn)=>{const n=$('#'+id);if(n)n.addEventListener('change',e=>{const raw=n.hasAttribute('data-color-code')?normaliseHexColor(e.target.value):e.target.value;if(n.hasAttribute('data-color-code')&&!raw){updateColorSwatch(n);return;}fn(raw,e)})};
 change('collectionLayout',v=>{snapshot();const c=normalizeCollection(el);c.layout=v;if(v==='pie')c.innerRadius=0;if(v==='donut'){if(!c.innerRadius)c.innerRadius=54;if(!c.centerLabel)c.centerLabel='Explore'}if(v==='grid'){c.gridColumns=c.gridColumns||2;c.gap=Math.max(8,Number(c.gap)||18)}renderAll();markChanged()});
 change('collectionGridColumns',v=>setCollectionProp('gridColumns',Math.max(1,Math.min(4,Number(v)||2))));
 change('collectionCount',v=>{const count=Math.max(2,Math.min(16,Math.round(Number(v)||2)));snapshot();const c=normalizeCollection(el);while(c.segments.length<count)c.segments.push(newCollectionSegmentFromCollection(c,c.segments.length));c.segments=c.segments.slice(0,count);activeSegmentIndex=Math.min(activeSegmentIndex,count-1);renderAll();markChanged()});
 change('collectionGap',v=>setCollectionProp('gap',Math.max(c.layout==='grid'?8:0,Math.min(c.layout==='grid'?38:12,Number(v)||0))));change('collectionAngle',v=>setCollectionProp('startAngle',Math.max(-360,Math.min(360,Number(v)||0))));change('collectionInner',v=>setCollectionProp('innerRadius',Math.max(0,Math.min(78,Number(v)||0))));change('collectionCenterLabel',v=>setCollectionProp('centerLabel',v));
 change('collectionAllFill',v=>setCollectionAllColor('globalFill',v));change('collectionAllHover',v=>setCollectionAllColor('globalHoverFill',v));change('collectionAllText',v=>setCollectionAllColor('globalTextColor',v));change('collectionAllHoverText',v=>setCollectionAllColor('globalHoverTextColor',v));const collectionFinish=$('#collectionSurfaceFinish');if(collectionFinish)collectionFinish.onchange=e=>setCollectionProp('fillFinish',e.target.value);change('collectionClickAnimation',v=>setCollectionProp('clickAnimation',v));change('collectionActiveSegment',v=>{activeSegmentIndex=Math.max(0,Math.min(c.segments.length-1,Number(v)||0));renderInspector()});
 change('segmentLabel',v=>setSegmentProp('label',v));change('segmentUrl',v=>setSegmentProp('href',v));change('segmentFill',v=>setSegmentProp('fill',v));change('segmentHover',v=>setSegmentProp('hoverFill',v));change('segmentTextColor',v=>setSegmentProp('textColor',v));change('segmentHoverText',v=>setSegmentProp('hoverTextColor',v));change('segmentClickAnimation',v=>setSegmentProp('clickAnimation',v));const newTab=$('#segmentNewTab');if(newTab)newTab.onchange=e=>setSegmentProp('newTab',e.target.checked);
 change('collectionFont',v=>{snapshot();el.style.fontFamily=v;renderAll();markChanged()});change('collectionFontSize',v=>{snapshot();el.style.fontSize=Math.max(10,Math.min(48,Number(v)||22));renderCanvas();markChanged()});change('collectionFontWeight',v=>{snapshot();el.style.fontWeight=v;renderCanvas();markChanged()});change('collectionBorder',v=>setCollectionProp('borderColor',v));change('collectionBorderWidth',v=>setCollectionProp('borderWidth',Math.max(0,Math.min(24,Number(v)||0))));change('collectionBorderStyle',v=>setCollectionProp('borderStyle',v));
 change('collectionFinish',v=>{snapshot();const c=normalizeCollection(el);c.fillMode=isTransparentFill(v)?'transparent':'solid';if(c.fillMode==='transparent'){c.borderWidth=Math.max(2,c.borderWidth||0);const pal=BUTTON_PALETTES[c.palette];if(pal){c.globalTextColor=pal.outlineText;c.segments.forEach(seg=>seg.textColor=pal.outlineText)}}else{const pal=BUTTON_PALETTES[c.palette];if(pal){c.globalTextColor=pal.text;c.segments.forEach(seg=>seg.textColor=pal.text)}}renderAll();markChanged()});
 change('collectionPalette',v=>{snapshot();applyCollectionPalette(el,v);renderAll();markChanged()});change('collectionCenterTextColor',v=>setCollectionProp('centerTextColor',v));$$('.font-chip').forEach(b=>b.onclick=()=>{snapshot();el.style.fontFamily=b.dataset.font;renderAll();markChanged()})
}
function bindMediaEditor(el){
 const input=$('#mediaFile');
 const choose=(mode,slot=null)=>{window.pendingMediaMode=mode;window.pendingMediaSlot=slot;input.multiple=mode==='gallery-add';input.accept=mode==='single'?'image/*,video/mp4,video/webm,video/ogg':'image/*';input.click()};
 const singleBtn=$('#chooseMedia');if(singleBtn)singleBtn.onclick=()=>choose('single');
 const addImages=$('#galleryAddImages');if(addImages)addImages.onclick=()=>choose('gallery-add');
 const addPlaceholder=$('#galleryAddPlaceholder');if(addPlaceholder)addPlaceholder.onclick=()=>{snapshot();el.media.mode='gallery';el.media.gallery=el.media.gallery||[];el.media.gallery.push({placeholder:true,label:`Image ${el.media.gallery.length+1}`,src:'',alt:'Placeholder image'});renderAll();markChanged()};
 $$('[data-gallery-replace]').forEach(b=>b.onclick=()=>choose('gallery-replace',Number(b.dataset.galleryReplace)));
 $$('[data-gallery-remove]').forEach(b=>b.onclick=()=>{snapshot();el.media.gallery.splice(Number(b.dataset.galleryRemove),1);el.media.activeIndex=Math.min(Number(el.media.activeIndex)||0,Math.max(0,el.media.gallery.length-1));renderAll();markChanged()});
 input.onchange=async e=>{
  const files=[...e.target.files||[]];if(!files.length)return;
  if(files.some(f=>f.size>18*1024*1024)){notify('Each file must be smaller than 18 MB');e.target.value='';return}
  const mode=window.pendingMediaMode||'single',slot=window.pendingMediaSlot;
  if(mode.startsWith('gallery')&&files.some(f=>!f.type.startsWith('image/'))){notify('Image albums accept image files only');e.target.value='';return}
  const results=await Promise.all(files.map(file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({src:reader.result,alt:file.name,name:file.name,kind:file.type.startsWith('video/')?'video':'image'});reader.onerror=reject;reader.readAsDataURL(file)}).catch(()=>null)));
  const ready=results.filter(Boolean);if(!ready.length){notify('Could not read the selected media');return}
  snapshot();
  if(mode==='gallery-add'||mode==='gallery-replace'){
   el.media.mode='gallery';el.media.kind='image';el.media.src='';el.media.gallery=el.media.gallery||[];
   if(mode==='gallery-replace'&&Number.isInteger(slot))el.media.gallery[slot]={...ready[0],placeholder:false};
   else el.media.gallery.push(...ready.map(item=>({...item,placeholder:false})));
   el.media.aspectRatio=16/9;
  }else{
   const item=ready[0];el.media.mode='single';el.media.gallery=[];el.media.src=item.src;el.media.alt=item.alt;el.media.kind=item.kind;el.style.fit=item.kind==='video'?'contain':'contain';
   loadMediaDimensions(el,item.src,item.kind);
  }
  window.pendingMediaMode=null;window.pendingMediaSlot=null;renderAll();markChanged();notify(mode.startsWith('gallery')?`${ready.length} album image(s) added`:`${ready[0].kind} added`);e.target.value='';
 };
 const url=$('#mediaUrl');if(url)url.onchange=()=>{
  const src=url.value.trim();if(!src)return;snapshot();el.media.mode='single';el.media.gallery=[];el.media.src=src;el.media.kind=/\.(mp4|webm|ogv)(\?|#|$)/i.test(src)?'video':'image';el.style.fit='contain';loadMediaDimensions(el,src,el.media.kind);renderAll();markChanged();
 };
 const alt=$('#mediaAlt');if(alt){let altSnapshot=false;alt.onfocus=()=>{altSnapshot=false};alt.oninput=()=>{if(!altSnapshot){snapshot();altSnapshot=true}el.media.alt=alt.value;liveCanvasUpdate(false)};alt.onchange=()=>{altSnapshot=false}};
 const remove=$('#removeMedia');if(remove)remove.onclick=()=>{snapshot();el.media={kind:'image',mode:'single',src:'',alt:'Media content',gallery:[],aspectRatio:16/9};renderAll();markChanged()};
}
function bindSheetEditor(el){const grid=$('.sheet-grid');grid.querySelectorAll('input[data-cell]').forEach(input=>{let cellSnapshotTaken=false;input.addEventListener('focus',()=>{cellSnapshotTaken=false});input.addEventListener('input',()=>{if(!cellSnapshotTaken){snapshot();cellSnapshotTaken=true}const [r,c]=input.dataset.cell.split(',').map(Number);el.sheet.cells[r][c]=input.value;renderCanvas();markChanged()})});const rerender=()=>{renderInspector();renderCanvas();markChanged()};$('#addSheetRow').onclick=()=>{snapshot();el.sheet.cells.push(Array(el.sheet.cols).fill(''));el.sheet.rows++;rerender()};$('#addSheetCol').onclick=()=>{snapshot();el.sheet.cells.forEach(r=>r.push(''));el.sheet.cols++;rerender()};$('#removeSheetRow').onclick=()=>{if(el.sheet.rows<=1)return;snapshot();el.sheet.cells.pop();el.sheet.rows--;rerender()};$('#removeSheetCol').onclick=()=>{if(el.sheet.cols<=1)return;snapshot();el.sheet.cells.forEach(r=>r.pop());el.sheet.cols--;rerender()};$('#sheetHeader').onchange=e=>{snapshot();el.sheet.headerRow=e.target.checked;renderCanvas();markChanged()};$('#sheetFontSize').onchange=e=>setElProp('fontSize',Number(e.target.value));bindColorCode($('#sheetBorder'),v=>setElProp('borderColor',v));bindColorCode($('#sheetHeaderBg'),v=>setElProp('headerBackground',v));const finish=$('#sheetHeaderFinish');if(finish)finish.onchange=e=>setElProp('headerSurfaceFinish',e.target.value)}
function bindBackgroundEditor(){const scopeNode=$('#bgScope');if(scopeNode)scopeNode.onchange=()=>{scope=scopeNode.value;renderInspector()};const current=()=>scope==='shared'?state.page.background:(state.page.overrides[state.device]?.background||state.page.background);const put=(key,val)=>{const bg=clone(current());bg[key]=val;snapshot();if(scope==='shared')state.page.background=bg;else{state.page.overrides[state.device]=state.page.overrides[state.device]||{};state.page.overrides[state.device].background=bg}renderCanvas();markChanged()};$$('#bgType button').forEach(b=>b.onclick=()=>{put('type',b.dataset.type);renderInspector()});if($('#bgColor'))bindColorCode($('#bgColor'),v=>put('color',v));if($('#bgColor2'))bindColorCode($('#bgColor2'),v=>put('color2',v));const bgFinish=$('#bgSurfaceFinish');if(bgFinish)bgFinish.onchange=e=>put('surfaceFinish',e.target.value);if($('#bgAngle'))$('#bgAngle').oninput=e=>put('angle',Number(e.target.value));if($('#bgImageFit'))$('#bgImageFit').onchange=e=>put('fit',e.target.value);if($('#bgImagePosition'))$('#bgImagePosition').onchange=e=>put('position',e.target.value);if($('#extraPageSpace'))$('#extraPageSpace').onchange=e=>setPageProp(state.device+'ExtraBottom',Math.max(0,Math.min(5000,Number(e.target.value)||0)));if($('#chooseBackground'))$('#chooseBackground').onclick=()=>$('#backgroundFile').click();$('#backgroundFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>12*1024*1024){notify('Choose an image smaller than 12 MB');return}const r=new FileReader();r.onload=()=>put('image',r.result);r.readAsDataURL(f)};if($('#removeBackground'))$('#removeBackground').onclick=()=>put('image','');['desktopWidth','desktopHeight','mobileWidth','mobileHeight'].forEach(id=>{const input=$('#'+id);if(input)input.onchange=()=>{const device=id.startsWith('mobile')?'mobile':'desktop';const key=id.endsWith('Width')?'Width':'Height';applyViewportSize(key==='Width'?input.value:state.page[device+'Width']|| (device==='mobile'?390:1440),key==='Height'?input.value:state.page[device+'Height']|| (device==='mobile'?844:900),device)}});$('#deselectAll').onclick=()=>{state.selected=null;renderAll()}}
function reorder(id,delta){const i=state.elements.findIndex(e=>e.id===id),j=i+delta;if(i<0||j<0||j>=state.elements.length)return;snapshot();const [e]=state.elements.splice(i,1);state.elements.splice(j,0,e);renderAll();markChanged()}
function deleteElement(id){snapshot();state.elements=state.elements.filter(e=>e.id!==id);state.selected=null;renderAll();markChanged();notify('Box deleted')}
function duplicateElement(id){const i=state.elements.findIndex(e=>e.id===id);if(i<0)return;snapshot();const copy=clone(state.elements[i]);copy.id=uid();Object.keys(copy.layouts).forEach(d=>{const vw=Number(state.page[d+'Width'])||(d==='mobile'?390:1440);copy.layouts[d].x=Math.max(0,Math.min(vw-copy.layouts[d].w,copy.layouts[d].x+24));copy.layouts[d].y+=24});state.elements.splice(i+1,0,copy);state.selected=copy.id;renderAll();markChanged();notify('Box duplicated')}
function snapMove(el,l){const W=pageWidth(),H=pageHeight(),others=state.elements.filter(e=>e.id!==el.id).map(e=>layoutFor(e));const tol=9, gx=[],gy=[];let x=l.x,y=l.y;const xs=[0,W/2,W],ys=[0,H/2,H];others.forEach(o=>{xs.push(o.x,o.x+o.w/2,o.x+o.w);ys.push(o.y,o.y+o.h/2,o.y+o.h)});const xEdges=[{v:x,t:'left'},{v:x+l.w/2,t:'center'},{v:x+l.w,t:'right'}];let bestX=null;for(const a of xEdges)for(const target of xs){const diff=target-a.v;if(Math.abs(diff)<=tol&&(!bestX||Math.abs(diff)<Math.abs(bestX.diff)))bestX={diff,target}}if(bestX){x+=bestX.diff;gx.push({axis:'vertical',pos:bestX.target,label:'X '+Math.round(bestX.target)})}const yEdges=[{v:y,t:'top'},{v:y+l.h/2,t:'center'},{v:y+l.h,t:'bottom'}];let bestY=null;for(const a of yEdges)for(const target of ys){const diff=target-a.v;if(Math.abs(diff)<=tol&&(!bestY||Math.abs(diff)<Math.abs(bestY.diff)))bestY={diff,target}}if(bestY){y+=bestY.diff;gy.push({axis:'horizontal',pos:bestY.target,label:'Y '+Math.round(bestY.target)})}return {x:Math.max(0,Math.min(W-l.w,x)),y:Math.max(0,y),guides:[...gx,...gy]}}
function pointerCoords(e){const rect=$('#pageCanvas').getBoundingClientRect();return {x:(e.clientX-rect.left)/scale,y:(e.clientY-rect.top)/scale}}
function startAction(e,node){if(state.mode!=='edit')return;const id=node.dataset.id,el=state.elements.find(x=>x.id===id);if(!el)return;if(state.selected!==id){state.selected=id;renderInspector()}const handle=e.target.closest('[data-resize]')?.dataset.resize||null;snapshot();const l=clone(layoutFor(el));action={id,handle,start:pointerCoords(e),orig:l,device:state.device};$('#pageCanvas').setPointerCapture?.(e.pointerId);e.preventDefault()}
function onPointerMove(e){
 if(!action)return;const el=state.elements.find(x=>x.id===action.id);if(!el)return;
 const p=pointerCoords(e),dx=p.x-action.start.x,dy=p.y-action.start.y,l=el.layouts[action.device];
 if(!action.handle){const proposed={...action.orig,x:action.orig.x+dx,y:action.orig.y+dy};const snap=snapMove(el,proposed);l.x=Math.round(snap.x);l.y=Math.round(snap.y);guides=snap.guides;addGuideLines(guides)}
 else{
  const h=action.handle;let x=action.orig.x,y=action.orig.y,w=action.orig.w,hh=action.orig.h;const minW=30,minH=24;
  if(el.type==='media'){
   const ratio=mediaAspectRatio(el),left=h.includes('w'),top=h.includes('n');
   const widthFromX=action.orig.w+(left?-dx:dx);
   const heightFromY=action.orig.h+(top?-dy:dy);
   const widthFromY=heightFromY*ratio;
   const useX=Math.abs(widthFromX-action.orig.w)>=Math.abs(widthFromY-action.orig.w);
   w=Math.max(minW,useX?widthFromX:widthFromY);hh=Math.max(minH,w/ratio);
   if(left)x=action.orig.x+action.orig.w-w;
   if(top)y=action.orig.y+action.orig.h-hh;
  }else{
   if(h.includes('e'))w=Math.max(minW,action.orig.w+dx);if(h.includes('s'))hh=Math.max(minH,action.orig.h+dy);
   if(h.includes('w')){w=Math.max(minW,action.orig.w-dx);x=action.orig.x+(action.orig.w-w)}
   if(h.includes('n')){hh=Math.max(minH,action.orig.h-dy);y=action.orig.y+(action.orig.h-hh)}
  }
  l.x=Math.max(0,Math.round(x));l.y=Math.max(0,Math.round(y));l.w=Math.round(w);l.h=Math.round(hh);guides=[];addGuideLines(guides);
 }
 const node=$(`.node[data-id="${el.id}"]`);if(node){node.style.left=l.x+'px';node.style.top=l.y+'px';node.style.width=l.w+'px';node.style.height=l.h+'px';const dim=node.querySelector('.dimension-tag');if(dim)dim.textContent=`${Math.round(l.w)} × ${Math.round(l.h)}  ·  X ${Math.round(l.x)} Y ${Math.round(l.y)}`}
 const scaleStatus=$('#statusScale');if(scaleStatus)scaleStatus.textContent=Math.round(scale*100)+'%';
}
function endAction(){if(!action)return;action=null;guides=[];addGuideLines([]);renderCanvas();renderLayers();renderInspector();markChanged()}
function togglePreview(){state.mode=state.mode==='preview'?'edit':'preview';if(state.mode==='preview')state.selected=null;renderAll()}
const ITEM_TEMPLATE_STORAGE='pagecraft-studio-item-templates-v1';
function makeBlankState(name){return {id:uid(),name:name||'My webpage',fileName:name||'My webpage',device:'desktop',mode:'edit',page:{desktopWidth:1440,desktopHeight:900,mobileWidth:390,mobileHeight:844,desktopExtraBottom:0,mobileExtraBottom:0,background:{type:'solid',color:'#ffffff',color2:'#f1f2f8',angle:135,surfaceFinish:'matte',image:'',fit:'cover',position:'center center'},overrides:{}},elements:[]}}
function showStartWizard(){ensureAcademicStarterTemplates();const select=$('#startTemplateSelect');select.innerHTML='';getTemplates().forEach(t=>{const o=document.createElement('option');o.value=t.id;o.textContent=t.name;select.append(o)});$('#startPageName').value=state.name||'My webpage';$('#pageStartStep').style.display='block';$('#blogTemplateStep').hidden=true;$('#startWizardTitle').textContent='Create a webpage';$('#startModal').classList.add('show')}
function startFresh(){const name=$('#startPageName').value.trim()||'My webpage';state=makeBlankState(name);history=[];future=[];scope='shared';saved=false;$('#startModal').classList.remove('show');renderAll();markChanged();notify('Blank page created')}
function startFromChosenTemplate(){const name=$('#startPageName').value.trim()||'My webpage';const item=getTemplates().find(t=>t.id===$('#startTemplateSelect').value);if(!item){notify('Choose a template first');return}state=clone(item.data);state.id=uid();state.name=name;state.fileName=name;state.device='desktop';state.mode='edit';state.selected=null;history=[];future=[];scope='shared';saved=false;$('#startModal').classList.remove('show');renderAll();markChanged();notify('Page created from template')}
function openSaveOptions(){ $('#saveCopyForm').style.display='none';$('#saveCopyName').value=(state.name||'My webpage')+' copy';$('#saveOptionsModal').classList.add('show')}
async function saveProjectCopy(){const name=$('#saveCopyName').value.trim();if(!name){$('#saveCopyName').focus();notify('Enter a name for the copy');return}const copy=clone(state);copy.id=uid();copy.name=name;copy.fileName=name;state=copy;$('#projectName').value=name;$('#saveOptionsModal').classList.remove('show');saved=false;await saveProject()}
function openOptions(){ $('#openOptionsModal').classList.add('show')}
function getItemTemplates(){try{const arr=JSON.parse(pcStorageGet(ITEM_TEMPLATE_STORAGE)||'[]');return Array.isArray(arr)?arr:[]}catch{return []}}
async function saveSelectedItemTemplate(){const el=activeElement();if(!el){notify('Select an item on the canvas first');return}const name=$('#itemTemplateName').value.trim();if(!name){$('#itemTemplateName').focus();return}const data=clone(el);const list=getItemTemplates();list.unshift({id:uid(),name,type:el.type,createdAt:Date.now(),data});try{pcStorageSet(ITEM_TEMPLATE_STORAGE,JSON.stringify(list));await pcFlushStorage();renderItemTemplateList();$('#itemTemplateName').value=name+' copy';notify('Item template saved')}catch(e){notify(`Could not save item template: ${e.message||'storage unavailable'}`)}}
function openItemTemplates(el=null){if(el)$('#itemTemplateName').value=(el.content||typeNames[el.type]||'Item')+' template';else $('#itemTemplateName').value='';renderItemTemplateList();$('#itemTemplateModal').classList.add('show')}
function renderItemTemplateList(){const list=$('#itemTemplateList'),items=getItemTemplates();$('#itemTemplateCount').textContent=items.length+' saved';list.innerHTML='';if(!items.length){list.innerHTML='<div class="template-empty"><b>No item templates yet.</b>Select an element, choose Save as item template, and it will appear here.</div>';return}items.forEach(item=>{const card=document.createElement('div');card.className='template-card';const info=document.createElement('div');info.className='template-card-info';const icon=document.createElement('div');icon.className='template-card-icon';icon.textContent=({button:'▰',collection:'◉',text:'T',media:'▧',sheet:'▦'})[item.type]||'✦';const title=document.createElement('div');title.className='template-card-info';title.innerHTML=`<strong>${esc(item.name)}</strong><small>${esc(typeNames[item.type]||item.type)} · ${new Date(item.createdAt||Date.now()).toLocaleDateString()}</small>`;info.append(icon,title);const actions=document.createElement('div');actions.className='template-card-actions';const add=document.createElement('button');add.className='small-btn primary-small';add.textContent='Insert';add.onclick=()=>insertItemTemplate(item.id);const del=document.createElement('button');del.className='danger-btn';del.textContent='Delete';del.onclick=()=>{pcStorageSet(ITEM_TEMPLATE_STORAGE,JSON.stringify(getItemTemplates().filter(x=>x.id!==item.id)));void pcFlushStorage().catch(error=>notify(`Could not update item templates: ${error.message}`));renderItemTemplateList()};actions.append(add,del);card.append(info,actions);list.append(card)})}
function insertItemTemplate(id){const item=getItemTemplates().find(x=>x.id===id);if(!item)return;const copy=clone(item.data);copy.id=uid();if(copy.type==='collection'&&copy.collection?.segments)copy.collection.segments.forEach(seg=>seg.id=uid());['desktop','mobile'].forEach(d=>{copy.layouts=copy.layouts||{};const l=copy.layouts[d]||clone(layoutFor(copy,d));l.x=d==='mobile'?20:Math.max(30,Math.round(((Number(state.page[d+'Width'])||(d==='mobile'?390:1440))-l.w)/2));l.y=Math.max(30,l.y||80);copy.layouts[d]=l});snapshot();state.elements.push(copy);state.selected=copy.id;$('#itemTemplateModal').classList.remove('show');renderAll();markChanged();notify('Item template inserted')}
function insertHeaderKit(kind){const startX=state.device==='mobile'?18:58, y=state.device==='mobile'?20:34, desktop=state.device!=='mobile';const brand=starterText(kind==='minimal'?'YOUR INSTITUTION':'ACADEMIC / NOTES',{fontFamily:'Playfair Display,Georgia,serif',fontSize:kind==='minimal'?28:24,fontWeight:'700',color:'#252525',letterSpacing:.4,verticalAlign:'center'},{x:58,y:34,w:330,h:52},{x:18,y:20,w:350,h:44});const links=['COURSES','NOTES','RESOURCES'];const nav=links.map((label,i)=>starterButton(label,'#'+label.toLowerCase(),{fontFamily:'Inter,Arial,sans-serif',fontSize:11,fontWeight:'700',color:'#272727',hoverTextColor:'#ffffff',background:'transparent',hoverBackground:'#666666',borderColor:'transparent',borderWidth:0,borderRadius:7,paddingX:12,paddingY:8,fillMode:'outline',shape:'roundedRect',clickAnimation:'press'},{x:830+i*145,y:42,w:126,h:38},{x:18+i*112,y:78,w:102,h:34}));if(kind==='minimal'){brand.content='A thoughtful place to learn';brand.html=brand.content;brand.style.fontSize=28;brand.layouts.desktop.w=430;brand.layouts.mobile.w=350;nav.splice(0,1);nav[0].content='EXPLORE';nav[1].content='ABOUT'}snapshot();state.elements.push(brand,...nav);state.selected=brand.id;$('#itemTemplateModal').classList.remove('show');renderAll();markChanged();notify('Header kit inserted. Edit the labels and links to suit your site.')}
async function saveProject(silent=false){try{const projects=getProjects();const data={...clone(state),updatedAt:Date.now()};const i=projects.findIndex(p=>p.id===state.id);if(i>=0)projects[i]=data;else projects.push(data);pcStorageSet(STORAGE,JSON.stringify(projects));$('#saveStatus').textContent='Saving…';await pcFlushStorage();saved=true;$('#saveStatus').textContent='Saved · 0% pending';if(!silent)notify(window.PagecraftLocalWorkspace?.getStatus().kind==='connected'?'Project saved to local files':'Project saved in browser storage');return true}catch(e){saved=false;$('#saveStatus').textContent='Save failed';notify(`Could not save the project: ${e.message||'storage is unavailable'}`);return false}}
function getProjects(){try{return JSON.parse(pcStorageGet(STORAGE)||'[]')}catch{return []}}
function openProjects(){const list=$('#projectList');list.innerHTML='';const projects=getProjects().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));if(!projects.length)list.innerHTML='<div style="padding:20px;text-align:center;color:#9399a5;font-size:11px">No saved projects yet. Save this page to see it here.</div>';projects.forEach(p=>{const row=document.createElement('div');row.className='project-row';const left=document.createElement('div');left.innerHTML=`<strong>${esc(p.name||'Untitled page')}</strong><small>${p.elements?.length||0} boxes · ${new Date(p.updatedAt||Date.now()).toLocaleString()}</small>`;const actions=document.createElement('div');actions.className='action-row';const op=document.createElement('button');op.className='small-btn';op.textContent='Open';op.onclick=()=>{state=clone(p);state.mode='edit';$('#projectName').value=state.name||'My webpage';history=[];future=[];$('#projectModal').classList.remove('show');renderAll();saved=true;$('#saveStatus').textContent='Saved · 0% pending'};const del=document.createElement('button');del.className='danger-btn';del.textContent='Delete';del.onclick=()=>{if(confirm('Delete this saved project?')){pcStorageSet(STORAGE,JSON.stringify(getProjects().filter(x=>x.id!==p.id)));void pcFlushStorage().catch(error=>notify(`Could not update the local project library: ${error.message}`));openProjects()}};actions.append(op,del);row.append(left,actions);list.append(row)});$('#projectModal').classList.add('show')}
function starterText(html,style,d,m,hiddenMobile=false){return {id:uid(),type:'text',content:html.replace(/<[^>]+>/g,' ').trim(),html,href:'',newTab:false,style:{...clone(defaults.text),padding:0,...style},hidden:{desktop:false,mobile:hiddenMobile},layouts:{desktop:{...d},mobile:{...m}}}}
function starterButton(label,href,style,d,m,hiddenMobile=false){return {id:uid(),type:'button',content:label,html:'',href:href||'#',newTab:false,style:{...clone(defaults.button),...style},hidden:{desktop:false,mobile:hiddenMobile},layouts:{desktop:{...d},mobile:{...m}}}}
function starterCollection(layout,centerLabel,labels,d,m,palette,style={}){const segments=labels.map((label,i)=>({id:uid(),label,href:'#'+label.toLowerCase().replace(/[^a-z0-9]+/g,'-'),newTab:false,fill:palette[i%palette.length],hoverFill:'',textColor:'#ffffff'}));return {id:uid(),type:'collection',content:'',html:'',href:'',newTab:false,style:{fontFamily:'Inter,Arial,sans-serif',fontSize:20,fontWeight:'700',borderColor:'#ffffff',borderWidth:3,...style},collection:{layout,innerRadius:layout==='pie'?0:55,gap:2.2,startAngle:-90,centerLabel,centerTextColor:style.centerTextColor||'#303949',borderColor:style.borderColor||'#ffffff',borderWidth:style.borderWidth??3,segments},hidden:{desktop:false,mobile:false},layouts:{desktop:{...d},mobile:{...m}}}}
function academicStarterData(name,desktopHeight,mobileHeight,bg,elements){return {id:uid(),name,device:'desktop',mode:'edit',selected:null,page:{desktopWidth:1440,desktopHeight,mobileWidth:390,mobileHeight,desktopExtraBottom:0,mobileExtraBottom:0,background:bg,overrides:{}},elements}}
function buildAcademicStarterTemplates(){
 const templates=[];const now=Date.now();
 // 1. Academic Hub: bright, contemporary, subject-led.
 {
  const ink='#243047',muted='#677184',accent='#b16e45',cream='#f7f4ed',blue='#354b83';
  const els=[
   starterText('STUDY\u00a0/\u00a0ROOM',{fontFamily:'Cinzel,serif',fontSize:21,fontWeight:'700',color:ink,letterSpacing:1.2},{x:92,y:48,w:340,h:42},{x:24,y:22,w:340,h:36}),
   starterText('COURSES　　 NOTES　　 RESOURCES　　 ABOUT',{fontFamily:'Inter,Arial,sans-serif',fontSize:12,fontWeight:'700',color:muted,textAlign:'right',letterSpacing:.8},{x:760,y:58,w:580,h:28},{x:24,y:66,w:340,h:22},true),
   starterText('A CLEARER WAY TO LEARN',{fontFamily:'Inter,Arial,sans-serif',fontSize:13,fontWeight:'800',color:accent,letterSpacing:2},{x:110,y:178,w:580,h:26},{x:25,y:105,w:340,h:24}),
   starterText('Learn deeply.<br>Revise confidently.',{fontFamily:'Playfair Display,Georgia,serif',fontSize:67,fontWeight:'700',color:ink,lineHeight:1.02,letterSpacing:-1.2},{x:105,y:222,w:690,h:174},{x:24,y:143,w:342,h:132}),
   starterText('Your notes, lectures and study resources, organised into one thoughtful learning space. Find a subject, follow a path and make every study session count.',{fontFamily:'Inter,Arial,sans-serif',fontSize:18,fontWeight:'400',color:muted,lineHeight:1.65},{x:110,y:420,w:610,h:112},{x:25,y:285,w:340,h:105}),
   starterButton('Explore subjects','#subjects',{background:blue,hoverBackground:'#263965',borderColor:blue,color:'#ffffff',fontSize:15,borderRadius:8},{x:110,y:574,w:205,h:58},{x:25,y:410,w:340,h:56}),
   starterButton('Browse the library','#library',{background:'#ffffff',hoverBackground:'#eee9df',borderColor:'#c9c4b8',color:ink,fontSize:15,borderRadius:8},{x:330,y:574,w:190,h:58},{x:25,y:478,w:340,h:52}),
   starterCollection('donut','STUDY',['ACCOUNTS','LAW','AUDIT','TAX'],{x:865,y:190,w:420,h:420},{x:75,y:553,w:240,h:240},['#405889','#ba704c','#567f75','#c49b4e'],{fontSize:20,centerTextColor:ink,borderColor:cream,borderWidth:5}),
   starterText('Find your next chapter',{fontFamily:'Playfair Display,Georgia,serif',fontSize:34,fontWeight:'700',color:ink},{x:108,y:765,w:600,h:48},{x:25,y:824,w:340,h:42}),
   starterButton('01  ·  Lecture notes','#notes',{background:'#ffffff',hoverBackground:'#f0eee8',borderColor:'#e2ddd2',color:ink,fontSize:18,borderRadius:10},{x:108,y:838,w:370,h:112},{x:25,y:884,w:340,h:82}),
   starterButton('02  ·  Study materials','#materials',{background:'#ffffff',hoverBackground:'#f0eee8',borderColor:'#e2ddd2',color:ink,fontSize:18,borderRadius:10},{x:535,y:838,w:370,h:112},{x:25,y:980,w:340,h:82}),
   starterButton('03  ·  Practice questions','#practice',{background:'#ffffff',hoverBackground:'#f0eee8',borderColor:'#e2ddd2',color:ink,fontSize:18,borderRadius:10},{x:962,y:838,w:370,h:112},{x:25,y:1076,w:340,h:82}),
   starterText('A STUDY SPACE FOR CURIOUS MINDS',{fontFamily:'Inter,Arial,sans-serif',fontSize:10,fontWeight:'700',color:'#9b9a92',letterSpacing:1.6},{x:110,y:1000,w:500,h:22},{x:25,y:1185,w:340,h:20})
  ];
  templates.push({id:'starter-academic-hub',name:'The Academic Hub',icon:'✦',description:'A bright, modern landing page for courses, notes and study resources.',createdAt:now-4000,updatedAt:now-4000,data:academicStarterData('The Academic Hub',1080,844,{type:'solid',color:cream,color2:'#ffffff',angle:135,image:'',fit:'cover',position:'center center'},els)});
 }
 // 2. Scholar's Library: dark, editorial, bookish.
 {
  const ivory='#f3ead8',muted='#b9b4a8',gold='#c69a58',navy='#182235';
  const els=[
   starterText('THE SCHOLAR’S LIBRARY',{fontFamily:'Cinzel,serif',fontSize:21,fontWeight:'700',color:ivory,letterSpacing:1.1},{x:88,y:48,w:410,h:40},{x:24,y:22,w:342,h:34}),
   starterText('READ　·　THINK　·　UNDERSTAND',{fontFamily:'Inter,Arial,sans-serif',fontSize:11,fontWeight:'700',color:muted,textAlign:'right',letterSpacing:1.5},{x:850,y:58,w:500,h:24},{x:24,y:65,w:340,h:20},true),
   starterText('A HOME FOR<br>YOUR BEST IDEAS',{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:76,fontWeight:'700',color:ivory,lineHeight:.94,letterSpacing:-.4},{x:105,y:190,w:690,h:190},{x:24,y:116,w:342,h:148}),
   starterText('Explore carefully curated academic notes, reading lists and reference material. A calm, considered space for work that deserves your attention.',{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:23,fontWeight:'400',color:muted,lineHeight:1.35},{x:110,y:415,w:570,h:118},{x:25,y:278,w:340,h:105}),
   starterButton('Enter the library','#library',{background:gold,hoverBackground:'#aa8148',borderColor:gold,color:'#1c2638',fontFamily:'Inter,Arial,sans-serif',fontSize:14,borderRadius:2},{x:110,y:575,w:210,h:58},{x:25,y:405,w:340,h:55}),
   starterButton('View reading lists','#reading-lists',{background:'transparent',hoverBackground:'#26334a',borderColor:'#667084',color:ivory,fontSize:14,borderRadius:2},{x:335,y:575,w:210,h:58},{x:25,y:472,w:340,h:52}),
   starterCollection('radial','DISCOVER',['THEORY','LECTURES','PAPERS','REFERENCES','ARCHIVE'],{x:890,y:190,w:385,h:385},{x:77,y:545,w:236,h:236},['#405d68','#8e714d','#71658a','#58745e','#9b5f50'],{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:18,centerTextColor:ivory,borderColor:navy,borderWidth:4}),
   starterText('EXPLORE THE COLLECTION',{fontFamily:'Cinzel,serif',fontSize:19,fontWeight:'700',color:gold,letterSpacing:1.5},{x:110,y:740,w:600,h:34},{x:25,y:810,w:340,h:30}),
   starterButton('01  /  Core concepts','#concepts',{background:'#202d43',hoverBackground:'#2a3a54',borderColor:'#3c4a60',color:ivory,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:3},{x:108,y:800,w:370,h:112},{x:25,y:855,w:340,h:82}),
   starterButton('02  /  Lecture archive','#lectures',{background:'#202d43',hoverBackground:'#2a3a54',borderColor:'#3c4a60',color:ivory,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:3},{x:535,y:800,w:370,h:112},{x:25,y:951,w:340,h:82}),
   starterButton('03  /  Research papers','#papers',{background:'#202d43',hoverBackground:'#2a3a54',borderColor:'#3c4a60',color:ivory,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:3},{x:962,y:800,w:370,h:112},{x:25,y:1047,w:340,h:82}),
   starterText('EST. FOR THE LOVE OF LEARNING',{fontFamily:'Inter,Arial,sans-serif',fontSize:10,fontWeight:'700',color:'#858b96',letterSpacing:2},{x:110,y:970,w:500,h:20},{x:25,y:1165,w:340,h:20})
  ];
  templates.push({id:'starter-scholars-library',name:'The Scholar’s Library',icon:'▤',description:'A dark editorial design for a reading room, knowledge archive or academic library.',createdAt:now-3000,updatedAt:now-3000,data:academicStarterData('The Scholar’s Library',1040,844,{type:'solid',color:navy,color2:'#202a3c',angle:135,image:'',fit:'cover',position:'center center'},els)});
 }
 // 3. Exam Prep Portal: warm parchment and a clear study route.
 {
  const ink='#3b3028',muted='#786d60',rust='#a75e40',paper='#f0e6d5',olive='#687456';
  const els=[
   starterText('THE PREP PORTAL',{fontFamily:'Cinzel,serif',fontSize:22,fontWeight:'700',color:ink,letterSpacing:1.4},{x:90,y:48,w:360,h:40},{x:24,y:22,w:340,h:36}),
   starterText('SYLLABUS　/　NOTES　/　PRACTICE',{fontFamily:'Inter,Arial,sans-serif',fontSize:11,fontWeight:'700',color:muted,textAlign:'right',letterSpacing:1},{x:780,y:58,w:560,h:22},{x:24,y:65,w:340,h:20},true),
   starterText('YOUR STUDY MAP',{fontFamily:'Inter,Arial,sans-serif',fontSize:12,fontWeight:'800',color:rust,letterSpacing:2.2},{x:110,y:173,w:480,h:24},{x:25,y:107,w:340,h:22}),
   starterText('Turn the syllabus<br>into a journey.',{fontFamily:'IM Fell English,Georgia,serif',fontSize:65,fontWeight:'400',color:ink,lineHeight:1.02},{x:105,y:215,w:700,h:155},{x:24,y:145,w:342,h:125}),
   starterText('A structured home for your study material. Move from concepts to examples, from revision to practice, one well-marked step at a time.',{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:23,fontWeight:'500',color:muted,lineHeight:1.35},{x:110,y:397,w:600,h:112},{x:25,y:280,w:340,h:102}),
   starterButton('Open the study map','#study-map',{background:rust,hoverBackground:'#874a34',borderColor:rust,color:'#fffaf1',fontFamily:'Inter,Arial,sans-serif',fontSize:14,borderRadius:4},{x:110,y:548,w:230,h:58},{x:25,y:405,w:340,h:55}),
   starterCollection('donut','PREPARE',['LEARN','REVISE','PRACTISE','REVIEW'],{x:870,y:175,w:405,h:405},{x:76,y:545,w:238,h:238},['#a75e40','#687456','#b58b4e','#52677b'],{fontFamily:'Cinzel,serif',fontSize:19,centerTextColor:ink,borderColor:paper,borderWidth:5}),
   starterText('CHOOSE YOUR NEXT CHECKPOINT',{fontFamily:'Cinzel,serif',fontSize:19,fontWeight:'700',color:ink,letterSpacing:.8},{x:110,y:720,w:700,h:34},{x:25,y:810,w:340,h:32}),
   starterButton('01  ·  Understand the concept','#concepts',{background:'#e5d6bf',hoverBackground:'#d9c5a9',borderColor:'#d4c0a3',color:ink,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:5},{x:108,y:784,w:280,h:130},{x:25,y:855,w:340,h:82}),
   starterButton('02  ·  Work through examples','#examples',{background:'#e5d6bf',hoverBackground:'#d9c5a9',borderColor:'#d4c0a3',color:ink,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:5},{x:405,y:784,w:280,h:130},{x:25,y:951,w:340,h:82}),
   starterButton('03  ·  Test your knowledge','#quizzes',{background:'#e5d6bf',hoverBackground:'#d9c5a9',borderColor:'#d4c0a3',color:ink,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:5},{x:702,y:784,w:280,h:130},{x:25,y:1047,w:340,h:82}),
   starterButton('04  ·  Revise & revisit','#revision',{background:'#e5d6bf',hoverBackground:'#d9c5a9',borderColor:'#d4c0a3',color:ink,fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:21,borderRadius:5},{x:999,y:784,w:280,h:130},{x:25,y:1143,w:340,h:82}),
   starterText('ONE TOPIC AT A TIME. ONE STEP CLOSER.',{fontFamily:'Inter,Arial,sans-serif',fontSize:10,fontWeight:'800',color:muted,letterSpacing:1.6},{x:110,y:958,w:600,h:20},{x:25,y:1265,w:340,h:20})
  ];
  templates.push({id:'starter-exam-prep-portal',name:'The Exam Prep Portal',icon:'⌖',description:'A parchment-inspired study dashboard with checkpoints, revision and practice routes.',createdAt:now-2000,updatedAt:now-2000,data:academicStarterData('The Exam Prep Portal',1030,844,{type:'solid',color:paper,color2:'#f8f1e5',angle:135,image:'',fit:'cover',position:'center center'},els)});
 }
 // 4. Research Desk: clean, structured and professional.
 {
  const ink='#1d3840',muted='#61757a',teal='#2f7772',mist='#edf3ef',white='#fbfcfa';
  const els=[
   starterText('FIELDNOTES',{fontFamily:'Inter,Arial,sans-serif',fontSize:20,fontWeight:'800',color:ink,letterSpacing:2.1},{x:88,y:45,w:300,h:38},{x:24,y:22,w:342,h:34}),
   starterText('LEARN　　RESEARCH　　SHARE',{fontFamily:'Inter,Arial,sans-serif',fontSize:11,fontWeight:'700',color:muted,textAlign:'right',letterSpacing:1.2},{x:830,y:55,w:510,h:24},{x:24,y:65,w:340,h:20},true),
   starterText('A workspace for<br>better questions.',{fontFamily:'Marcellus,Georgia,serif',fontSize:66,fontWeight:'400',color:ink,lineHeight:1.05},{x:104,y:190,w:680,h:160},{x:24,y:126,w:342,h:126}),
   starterText('Bring lectures, reading lists and research material together. Follow ideas across subjects and build a library that grows with your curiosity.',{fontFamily:'Inter,Arial,sans-serif',fontSize:17,fontWeight:'400',color:muted,lineHeight:1.7},{x:110,y:390,w:585,h:108},{x:25,y:270,w:340,h:104}),
   starterButton('Explore the knowledge base','#knowledge-base',{background:teal,hoverBackground:'#245f5b',borderColor:teal,color:'#ffffff',fontSize:14,borderRadius:7},{x:110,y:535,w:255,h:58},{x:25,y:398,w:340,h:55}),
   starterCollection('radial','EXPLORE',['LECTURES','READING','JOURNALS','PROJECTS','NOTES','ARCHIVE'],{x:870,y:180,w:405,h:405},{x:77,y:535,w:236,h:236},['#2f7772','#638c78','#b28a55','#537c8a','#77709b','#a5664c'],{fontFamily:'Inter,Arial,sans-serif',fontSize:16,centerTextColor:ink,borderColor:white,borderWidth:5}),
   starterText('START WITH A RESOURCE',{fontFamily:'Inter,Arial,sans-serif',fontSize:12,fontWeight:'800',color:teal,letterSpacing:2},{x:110,y:700,w:500,h:24},{x:25,y:800,w:340,h:22}),
   starterButton('Lecture notes  ↗','#lectures',{background:mist,hoverBackground:'#dce9e2',borderColor:'#d9e4dd',color:ink,fontSize:18,borderRadius:7},{x:108,y:750,w:370,h:126},{x:25,y:844,w:340,h:82}),
   starterButton('Reading lists  ↗','#reading',{background:mist,hoverBackground:'#dce9e2',borderColor:'#d9e4dd',color:ink,fontSize:18,borderRadius:7},{x:535,y:750,w:370,h:126},{x:25,y:940,w:340,h:82}),
   starterButton('Research archive  ↗','#research',{background:mist,hoverBackground:'#dce9e2',borderColor:'#d9e4dd',color:ink,fontSize:18,borderRadius:7},{x:962,y:750,w:370,h:126},{x:25,y:1036,w:340,h:82}),
   starterText('A LIVING INDEX OF IDEAS, EVIDENCE AND DISCOVERY',{fontFamily:'Inter,Arial,sans-serif',fontSize:10,fontWeight:'700',color:'#80908b',letterSpacing:1.2},{x:110,y:925,w:650,h:20},{x:25,y:1150,w:340,h:20})
  ];
  templates.push({id:'starter-research-desk',name:'The Research Desk',icon:'⌕',description:'A crisp research and lecture portal for papers, projects, reading lists and notes.',createdAt:now-1000,updatedAt:now-1000,data:academicStarterData('The Research Desk',1000,844,{type:'solid',color:'#f4f7f3',color2:white,angle:135,image:'',fit:'cover',position:'center center'},els)});
 }
 return templates;
}
function ensureAcademicStarterTemplates(){
 const marker='pagecraft-studio-academic-starters-v1';
 try{if(localStorage.getItem(marker)==='1')return;const existing=getTemplates();const starter=buildAcademicStarterTemplates();const ids=new Set(existing.map(t=>t.id));const merged=[...starter.filter(t=>!ids.has(t.id)),...existing];if(persistTemplates(merged))localStorage.setItem(marker,'1')}catch(e){notify('Academic starter templates could not be added to browser storage.')} 
}

function getTemplates(){try{const parsed=JSON.parse(pcStorageGet(TEMPLATE_STORAGE)||'[]');return Array.isArray(parsed)?parsed:[]}catch{return []}}
function persistTemplates(templates){try{pcStorageSet(TEMPLATE_STORAGE,JSON.stringify(templates));void pcFlushStorage().catch(e=>notify(`Could not write the template library: ${e.message}`));return true}catch(e){notify('Could not store template. Browser storage may be full; export the template JSON instead.');return false}}
function openTemplates(){
 ensureAcademicStarterTemplates();
 $('#templateName').value=(state.name||'My webpage')+' template';
 $('#templateDescription').value='';
 renderTemplateList();
 $('#templateModal').classList.add('show');
}
function saveCurrentAsTemplate(){
 const name=$('#templateName').value.trim();
 if(!name){notify('Give your template a name first');$('#templateName').focus();return}
 const data=clone(state);data.mode='edit';data.selected=null;
 const now=Date.now();
 const item={id:uid(),name,description:$('#templateDescription').value.trim(),createdAt:now,updatedAt:now,data};
 const templates=getTemplates();templates.unshift(item);
 if(!persistTemplates(templates))return;
 renderTemplateList();
 $('#templateName').value=name+' copy';$('#templateDescription').value='';
 notify('Template saved to your library');
}
function renderTemplateList(){
 const list=$('#templateList');const templates=getTemplates().sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));
 $('#templateCount').textContent=templates.length+' saved';list.innerHTML='';
 if(!templates.length){list.innerHTML='<div class="template-empty"><b>Your template shelf is empty.</b>Save the current design above to reuse its layout, typography, backgrounds and elements in future pages.</div>';return}
 templates.forEach(t=>{
  const card=document.createElement('div');card.className='template-card';
  const info=document.createElement('div');info.className='template-card-info';
  const icon=document.createElement('div');icon.className='template-card-icon';icon.textContent=t.icon||'✦';
  const text=document.createElement('div');text.style.minWidth='0';
  const title=document.createElement('strong');title.textContent=t.name||'Untitled template';
  const meta=document.createElement('small');const data=t.data||{};const count=Array.isArray(data.elements)?data.elements.length:0;const when=t.createdAt?new Date(t.createdAt).toLocaleDateString():'';meta.textContent=(t.description?t.description+' · ':'')+count+' elements'+(when?' · Saved '+when:'');
  text.append(title,meta);info.append(icon,text);
  const actions=document.createElement('div');actions.className='template-card-actions';
  const use=document.createElement('button');use.className='small-btn primary-small';use.textContent='Use template';use.onclick=()=>useTemplate(t.id);
  const exp=document.createElement('button');exp.className='small-btn';exp.textContent='Export JSON';exp.onclick=()=>exportTemplate(t.id);
  const del=document.createElement('button');del.className='danger-btn';del.textContent='Delete';del.onclick=()=>deleteTemplate(t.id);
  actions.append(use,exp,del);card.append(info,actions);list.append(card);
 });
}
function useTemplate(id){
 const item=getTemplates().find(t=>t.id===id);if(!item||!item.data){notify('This template could not be opened');return}
 if(!saved&&(state.elements?.length||0)>0&&!confirm('Replace the current unsaved page with a new page based on this template? Your template will remain unchanged.'))return;
 const device=state.device;state=clone(item.data);state.id=uid();state.name=(item.name||'Template')+' copy';state.fileName=state.name;$('#projectName').value=state.name;state.device=device||'desktop';state.mode='edit';state.selected=null;
 history=[];future=[];action=null;scope='shared';saved=false;
 $('#templateModal').classList.remove('show');renderAll();updateHistoryButtons();markChanged();notify('New page created from template. Save it as a project when ready.');
}
function deleteTemplate(id){
 const item=getTemplates().find(t=>t.id===id);if(!item)return;
 if(!confirm('Delete the template “'+(item.name||'Untitled template')+'”? This will not affect projects created from it.'))return;
 const next=getTemplates().filter(t=>t.id!==id);if(persistTemplates(next)){renderTemplateList();notify('Template deleted')}
}
function exportTemplate(id){
 const item=getTemplates().find(t=>t.id===id);if(!item)return;
 const payload={pagecraftTemplateVersion:1,name:item.name,description:item.description||'',createdAt:item.createdAt||Date.now(),data:item.data};
 const filename=(item.name||'pagecraft-template').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.pagecraft-template.json';
 download(filename,JSON.stringify(payload,null,2),'application/json');notify('Template JSON exported');
}
function importTemplate(file){
 const reader=new FileReader();reader.onload=()=>{try{
  const parsed=JSON.parse(reader.result);const data=parsed.data||parsed;
  if(!data.page||!Array.isArray(data.elements))throw new Error('Invalid template');
  const now=Date.now();const item={id:uid(),name:String(parsed.name||data.name||file.name.replace(/\.json$/i,'')).slice(0,70),description:String(parsed.description||'Imported template').slice(0,180),createdAt:now,updatedAt:now,data:clone(data)};
  item.data.mode='edit';item.data.selected=null;
  const templates=getTemplates();templates.unshift(item);if(persistTemplates(templates)){renderTemplateList();notify('Template imported to your library')}
 }catch(e){notify('That file is not a valid PageCraft template or project JSON')}};reader.readAsText(file);
}
function exportJSON(){download('pagecraft-project.json',JSON.stringify(state,null,2),'application/json')}
function importJSON(file){const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!x.page||!Array.isArray(x.elements))throw Error('Invalid');snapshot();state=x;state.mode='edit';renderAll();markChanged();notify('Project imported')}catch{notify('This is not a valid PageCraft project')}};r.readAsText(file)}
function download(name,content,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function exportHTML(){
 const W=Number(state.page.desktopWidth)||1440,H=Number(state.page.desktopHeight)||900;
 const MW=Number(state.page.mobileWidth)||390,MH=Number(state.page.mobileHeight)||844;
 const DH=pageDocumentHeight('desktop'),MDH=pageDocumentHeight('mobile');
 const bgDesktop=bgFor('desktop'),bgMobile=bgFor('mobile');
 const exportEffectId=bgDesktop.effect||bgMobile.effect||'';
 const exportEffectOptions=bgDesktop.effect?bgDesktop.effectOptions||{}:bgMobile.effectOptions||{};
 const exportEffect=exportEffectId?window.PagecraftEffectsRegistry?.[exportEffectId]?.exportBundle?.(exportEffectOptions):null;
 const cssUrl=value=>String(value||'').replace(/["\\\n\r]/g,'');
 function bgDeclaration(bg){
  if(bg.type==='gradient'){const base=`linear-gradient(${Number(bg.angle)||135}deg,${bg.color||'#fff'},${bg.color2||'#f1f2f8'})`;return `background-color:${bg.color||'#fff'};background-image:${surfaceBackgroundValue(base,bg.surfaceFinish||'matte')};background-size:cover;background-position:center;background-repeat:no-repeat;`;}
  if(bg.type==='image'&&bg.image){const overlay=surfaceOverlay(bg.surfaceFinish||'matte');return `background-color:${bg.color||'#fff'};background-image:${[overlay,`url("${cssUrl(bg.image)}")`].filter(Boolean).join(',')};background-size:${bg.fit==='contain'?'contain':'cover'};background-position:${bg.position||'center center'};background-repeat:no-repeat;`;}
  const overlay=surfaceOverlay(bg.surfaceFinish||'matte');return `background-color:${bg.color||'#fff'};${overlay?`background-image:${overlay};`:''}`;
 }
 let css=`
 *{box-sizing:border-box}
 html,body{margin:0;padding:0;min-height:100%;}
 body{font-family:Inter,Arial,sans-serif;background:#eceef2;overflow-x:auto;}
 .page{position:relative;width:${W}px;height:${DH}px;min-height:${H}px;margin:0 auto;overflow:visible;background:transparent;}
 .page-bg{position:sticky;top:0;left:0;z-index:0;isolation:isolate;overflow:hidden;pointer-events:none;width:100%;height:${H}px;margin-bottom:-${H}px;${bgDeclaration(bgDesktop)}}
 .item{position:absolute;overflow:hidden;z-index:1;box-sizing:border-box;}
 .rich{width:100%;height:100%;overflow:hidden;overflow-wrap:anywhere;}
 .button-link{display:flex;align-items:center;justify-content:center;width:100%;height:100%;box-sizing:border-box;text-decoration:none;}
 .collection-svg{display:block;width:100%;height:100%;overflow:visible}.collection-link{cursor:pointer;transform-box:fill-box;transform-origin:center center}.collection-segment{transition:filter .16s,fill .16s,stroke .16s}.collection-label{transition:fill .16s}.collection-link:hover .collection-segment{filter:brightness(.9)}
 .media-frame{width:100%;height:100%;display:block;object-fit:cover;}
 .data-block{width:100%;height:100%;padding:16px;background:#fffdf8;border:1px solid #e5dacb;border-radius:8px;color:#39463f;font-family:Arial,sans-serif;overflow:hidden}.data-block h3{font-size:16px;margin:0 0 5px}.data-block p{font-size:11px;color:#8a8176;margin:0 0 12px}.data-bars{height:calc(100% - 55px);display:flex;align-items:end;gap:8%;border-bottom:1px solid #cfc5b7;padding:8px}.data-bars i{display:block;flex:1;background:#8a9b7b;border-radius:4px 4px 0 0}.data-line{width:100%;height:calc(100% - 55px)}.data-line svg{width:100%;height:100%}.data-pie{width:120px;height:120px;border-radius:50%;margin:10px auto;background:conic-gradient(#879a7a 0 38%,#c9a47e 38% 67%,#b8a9c5 67% 85%,#e4d7bd 85%)}.data-map{height:calc(100% - 55px);display:grid;place-items:center;background:linear-gradient(30deg,#e8eee5,#f4eadc);border-radius:8px;color:#73856d;font-size:48px}.data-metric{font-size:42px;color:#7d8d70;margin-top:14px}
 .sheet-table{width:100%;height:100%;border-collapse:collapse;table-layout:fixed;}
 .sheet-table td,.sheet-table th{border:1px solid #ccd2de;padding:4px 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
 .sheet-table th{background:#eef1f6;}
 `;
 let body='';
 if(state.layers&&state.layers.background&&state.layers.background.visible===false)css+='.page-bg{display:none!important}';
 const exportElementsInLayerOrder=[...state.elements].sort((a,b)=>pcLayerRank(a)-pcLayerRank(b));
 exportElementsInLayerOrder.forEach((el,i)=>{if(state.layers&&state.layers[el.layer||pcLayerFor(el)]&&state.layers[el.layer||pcLayerFor(el)].visible===false)return;
  const d=el.layouts?.desktop||{x:80,y:80,w:300,h:100};
  const m=el.layouts?.mobile||d;
  css+=`.el-${i}{left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.h}px;filter:${effectFilter(el)};box-shadow:${effectShadow(el)};transition:filter .2s,box-shadow .2s,transform .2s}`;const fx=effectSettings(el);if(fx.hoverLift>0)css+=`.el-${i}:hover{transform:translateY(-${fx.hoverLift}px)}`;
  css+=`@media(max-width:600px){.el-${i}{left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px}}`;
  if(el.hidden?.desktop)css+=`.el-${i}{display:none!important}`;
  if(el.hidden?.mobile)css+=`@media(max-width:600px){.el-${i}{display:none!important}}`;
  if(el.type==='text'){
   const st=el.style;
   const plain=plainTextValue(el);
   css+=`.el-${i} .rich{font-family:${st.fontFamily||'Inter,Arial,sans-serif'};font-size:${Number(st.fontSize)||30}px;font-weight:400;color:${st.color||'#262a34'};text-align:${st.textAlign||'left'};white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.3;overflow-x:hidden;overflow-y:${st.verticalScroll?'auto':'hidden'};width:100%;height:100%;}`;
   const linkedText=!!(el.isTextHyperlink||/<a\b/i.test(String(el.html||'')));
   const textMarkup=linkedText&&el.href?`<a class="rich-link" href="${esc(safeUrl(el.href))}"${el.newTab!==false?' target="_blank" rel="noopener noreferrer"':''}>${esc(plain)}</a>`:esc(plain);
   if(linkedText)css+=`.el-${i} .rich-link{display:block;width:100%;height:100%;color:inherit;text-decoration:underline;white-space:pre-wrap;overflow-wrap:anywhere}`;
   body+=`<div class="item el-${i}"><div class="rich">${textMarkup}</div></div>`;
  }else if(el.type==='button'){
   const st=el.style;
   const shapeCss=buttonShapeStyle(st);
   css+=`.el-${i} .button-link{font-family:${st.fontFamily};font-size:${st.fontSize}px;font-weight:${st.fontWeight};color:${st.color};background:${buttonFill(st)};border:${st.borderWidth}px ${st.borderStyle||'solid'} ${st.borderColor};padding:${st.paddingY}px ${st.paddingX}px;transition:background .15s,filter .15s,color .15s;${shapeCss}}.el-${i} .button-link:hover{background:${buttonHoverFill(st)};color:${st.hoverTextColor||st.color}}`;
   body+=`<div class="item el-${i}"><a class="button-link" data-click-animation="${st.clickAnimation||'press'}" href="${esc(safeUrl(el.href))}"${el.newTab?' target="_blank" rel="noopener noreferrer"':''}>${esc(el.content||'Button')}</a></div>`;
  }else if(el.type==='collection'){
   const c=normalizeCollection(el);css+=`.el-${i} .collection-svg{display:block;width:100%;height:100%}`;c.segments.forEach((seg,j)=>{const hoverFill=seg.hoverFill||c.globalHoverFill,hoverText=seg.hoverTextColor||c.globalHoverTextColor;if(hoverFill)css+=`.el-${i} .segment-link-${j}:hover .collection-segment{fill:${hoverFill};filter:none}`;if(hoverText)css+=`.el-${i} .segment-link-${j}:hover .segment-label-${j}{fill:${hoverText}}`});
   body+=`<div class="item el-${i}">${renderCollectionSVG(el,'export')}</div>`;
  }else if(el.type==='plate'){
   css+=`.el-${i}{${plateStyleDeclaration(el)}}`;body+=`<div class="item el-${i} pc-plate-export" aria-hidden="true"></div>`;
  }else if(el.type==='decoration'){
   css+=`.el-${i} svg{display:block;width:100%;height:100%;opacity:${Math.max(0,Math.min(1,Number(el.decoration?.opacity??.28)))};}`;body+=`<div class=\"item el-${i}\">${renderDecorationSVG(el)}</div>`;
  }else if(el.type==='media'){
   const med=el.media||{},src=med.src||'',galleryMode=med.mode==='gallery'||(med.gallery||[]).length>0;
   css+=`.el-${i}{border-radius:16px;overflow:hidden;background:#eee6d9;border:1px solid rgba(116,94,65,.36);box-shadow:0 7px 18px rgba(44,35,25,.20)}.el-${i} img{display:block;width:100%;height:100%;object-fit:contain;background:#eee6d9}.pc-export-gallery{display:flex;width:100%;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:thin}.pc-export-slide{flex:0 0 100%;height:100%;scroll-snap-align:start;display:grid;place-items:center;overflow:hidden;background:#e9e0d2}.pc-export-placeholder{width:100%;height:100%;display:grid;place-items:center;background:repeating-linear-gradient(135deg,#f4ecdf,#f4ecdf 14px,#ede2d1 14px,#ede2d1 28px);color:#806f54;font:600 13px Cinzel,serif;letter-spacing:.13em}.pc-export-video{position:relative;width:100%;height:100%;background:#090909}.pc-export-video video{width:100%;height:100%;object-fit:contain;display:block}.pc-export-video-controls{position:absolute;inset:auto 0 0;display:grid;gap:5px;padding:18px 10px 8px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.88));color:#fff}.pc-export-video-controls input[type=range]{accent-color:#c99b54}.pc-export-video-controls button{border:0;background:transparent;color:#fff;padding:4px 7px;cursor:pointer}.pc-export-video-row{display:flex;align-items:center;gap:8px;font:10px Inter,sans-serif}.pc-export-video-row .spacer{flex:1}.pc-export-speed{position:absolute;right:50px;bottom:48px;display:grid;gap:3px;min-width:112px;padding:8px;border:1px solid #76664c;border-radius:8px;background:rgba(18,22,20,.96);box-shadow:0 6px 22px #0007}.pc-export-speed[hidden]{display:none}.pc-export-speed b{color:#d8bd8c;font:700 9px Inter,sans-serif;text-transform:uppercase;letter-spacing:.08em;padding:3px}.pc-export-speed button{text-align:left;font:10px Inter,sans-serif}.pc-export-speed button.active,.pc-export-speed button:hover{background:#4d604e;color:#f5dbad}`;
   if(galleryMode){const slides=med.gallery||[];body+=`<div class="item el-${i} pc-export-gallery">${slides.map((g,j)=>`<div class="pc-export-slide">${g.src?`<img src="${g.src}" alt="${esc(g.alt||`Image ${j+1}`)}">`:`<div class="pc-export-placeholder">IMAGE ${j+1}</div>`}</div>`).join('')}</div>`}
   else if(med.kind==='video'&&src)body+=`<div class="item el-${i} pc-export-video"><video src="${src}" playsinline preload="metadata"></video><div class="pc-export-video-controls"><div class="pc-export-speed" hidden><b>Playback speed</b><button data-rate="0.5">0.5×</button><button data-rate="0.75">0.75×</button><button data-rate="1" class="active">Normal</button><button data-rate="1.25">1.25×</button><button data-rate="1.5">1.5×</button><button data-rate="2">2×</button></div><input class="pc-export-progress" type="range" min="0" max="1000" value="0" aria-label="Video timeline"><div class="pc-export-video-row"><button class="pc-export-play">▶</button><span class="pc-export-time">0:00 / 0:00</span><button class="pc-export-mute">◖</button><input class="pc-export-volume" type="range" min="0" max="1" step=".05" value="1" aria-label="Volume"><span class="spacer"></span><button class="pc-export-settings">⚙</button><button class="pc-export-full">⛶</button></div></div></div>`;
   else body+=`<div class="item el-${i}">${src?`<img src="${src}" alt="${esc(med.alt||'Image')}" style="width:100%;height:100%;object-fit:contain">`:'<div class="pc-export-placeholder">YOUR MEDIA</div>'}</div>`;
  }else if(el.type==='data'){body+=`<div class="item el-${i}">${renderDataBlock(el)}</div>`
  }else if(el.type==='sheet'){
   const st=el.sheet;
   css+=`.el-${i} .sheet-table{font-size:${el.style.fontSize||12}px}.el-${i} .sheet-table td,.el-${i} .sheet-table th{border-color:${el.style.borderColor||'#ccd2de'}}.el-${i} .sheet-table th{background:${surfaceBackgroundValue(el.style.headerBackground||'#eef1f6',el.style.headerSurfaceFinish||'matte')}}`;
   let rows='';st.cells.forEach((r,ri)=>{rows+='<tr>'+r.map(v=>`<${ri===0&&st.headerRow?'th':'td'}>${esc(v)}</${ri===0&&st.headerRow?'th':'td'}>`).join('')+'</tr>'});
   body+=`<div class="item el-${i}"><table class="sheet-table">${rows}</table></div>`;
  }
 });
 if(bgMobile!==bgDesktop){css+=`@media(max-width:600px){.page-bg{${bgDeclaration(bgMobile)}}}`}
 if(exportEffect?.css)css+=exportEffect.css;
 css+=`.click-anim-press{animation:pcPress .22s ease}.click-anim-bounce{animation:pcBounce .42s ease}.click-anim-pulse{animation:pcPulse .36s ease}.click-anim-shake{animation:pcShake .32s ease}.click-anim-tilt{animation:pcTilt .34s ease}@keyframes pcPress{0%{transform:scale(1)}45%{transform:scale(.94)}100%{transform:scale(1)}}@keyframes pcBounce{0%{transform:translateY(0)}35%{transform:translateY(4px) scale(.98)}70%{transform:translateY(-3px)}100%{transform:translateY(0)}}@keyframes pcPulse{0%{transform:scale(1)}50%{transform:scale(1.06)}100%{transform:scale(1)}}@keyframes pcShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes pcTilt{0%,100%{transform:perspective(500px) rotateX(0) rotateY(0)}50%{transform:perspective(500px) rotateX(5deg) rotateY(-5deg)}}`;
 css+=`@media(max-width:600px){.page{width:${MW}px;height:${MDH}px;min-height:${MH}px;margin:0;max-width:none}.page-bg{height:${MH}px;margin-bottom:-${MH}px}}`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(state.name||'Webpage')}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,700&family=Cinzel:wght@400;700&family=Cormorant+Garamond:wght@400;700&family=Great+Vibes&family=IM+Fell+English&family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Marcellus&family=Playfair+Display:wght@400;700&family=Source+Sans+3:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=EB+Garamond:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;500;600;700&family=Fraunces:wght@400;500;600;700&family=Forum&family=Prata&family=Vollkorn:wght@400;500;600;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,700&family=Cinzel:wght@400;700&family=Cormorant+Garamond:wght@400;700&family=Great+Vibes&family=IM+Fell+English&family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Marcellus&family=Playfair+Display:wght@400;700&family=Source+Sans+3:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=EB+Garamond:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;500;600;700&family=Fraunces:wght@400;500;600;700&family=Forum&family=Prata&family=Vollkorn:wght@400;500;600;700&display=swap" rel="stylesheet"></noscript><style>${css}</style></head><body><main class="page"><div class="page-bg">${exportEffect?.markup||''}</div>${body}</main><script>${exportEffect?.script||''}document.querySelectorAll('.rich a').forEach(a=>{const box=a.closest('[data-link-animation]');if(box)a.dataset.clickAnimation=box.dataset.linkAnimation});document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-click-animation]');if(!t)return;const type=t.dataset.clickAnimation;if(!type||type==='none')return;const c='click-anim-'+type;t.classList.remove(c);void t.offsetWidth;t.classList.add(c);setTimeout(()=>t.classList.remove(c),520)});document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-click-animation]')){const t=e.target,type=t.dataset.clickAnimation;if(type&&type!=='none'){t.classList.remove('click-anim-'+type);void t.offsetWidth;t.classList.add('click-anim-'+type);setTimeout(()=>t.classList.remove('click-anim-'+type),520)}}});document.querySelectorAll('.pc-export-video').forEach(box=>{const v=box.querySelector('video'),p=box.querySelector('.pc-export-progress'),play=box.querySelector('.pc-export-play'),time=box.querySelector('.pc-export-time'),mute=box.querySelector('.pc-export-mute'),vol=box.querySelector('.pc-export-volume'),full=box.querySelector('.pc-export-full'),settings=box.querySelector('.pc-export-settings'),speed=box.querySelector('.pc-export-speed');const fmt=n=>{n=Number.isFinite(n)?n:0;return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')};const update=()=>{p.value=v.duration?String(Math.round(v.currentTime/v.duration*1000)):'0';time.textContent=fmt(v.currentTime)+' / '+fmt(v.duration);play.textContent=v.paused?'▶':'Ⅱ';mute.textContent=v.muted||v.volume===0?'×':'◖'};play.onclick=()=>{v.paused?v.play():v.pause();update()};v.addEventListener('timeupdate',update);v.addEventListener('loadedmetadata',update);v.addEventListener('play',update);v.addEventListener('pause',update);p.oninput=()=>{if(v.duration)v.currentTime=Number(p.value)/1000*v.duration};mute.onclick=()=>{v.muted=!v.muted;update()};vol.oninput=()=>{v.volume=Number(vol.value);v.muted=v.volume===0;update()};if(settings&&speed){settings.onclick=()=>speed.hidden=!speed.hidden;speed.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{v.playbackRate=Number(b.dataset.rate);speed.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));speed.hidden=true})}full.onclick=()=>box.requestFullscreen&&box.requestFullscreen()});<\/script></body></html>`;
}
function doExport(){download((state.fileName||state.name||'pagecraft-page').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html',exportHTML(),'text/html');notify('Standalone webpage exported')}
const M27_BACKGROUND_DATA_URI = "data:image/webp;base64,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";

const BLOG_DRAFT_STORAGE='pagecraft-studio-blog-drafts-v1';
const BLOG_SITE_TEMPLATES=[
 {id:'m27',site:'M27',name:'The Silk Scroll',description:'A handwritten long-form journal over the M27 underwater background. The silk body expands with the article and ends in a rolled lower edge.',background:M27_BACKGROUND_DATA_URI}
];
let activeBlogId=null;
let blogSavedRange=null;
function todayForBlog(){return new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}
function showBlogTemplateStep(){
 $('#pageStartStep').style.display='none';
 $('#blogTemplateStep').hidden=false;
 $('#startWizardTitle').textContent='Choose a blog template';
 $('#blogTemplateCards').innerHTML='';
 BLOG_SITE_TEMPLATES.forEach(template=>{
  const card=document.createElement('article');card.className='blog-template-card';
  const thumb=document.createElement('div');thumb.className='blog-template-thumb';thumb.style.backgroundImage=`linear-gradient(180deg,rgba(0,15,22,.12),rgba(0,7,13,.5)),url("${template.background}")`;
  const mini=document.createElement('div');mini.className='blog-template-mini-scroll';thumb.append(mini);
  const copy=document.createElement('div');copy.className='blog-template-card-copy';
  const site=document.createElement('small');site.textContent=template.site+' · BLOG TEMPLATE';
  const title=document.createElement('strong');title.textContent=template.name;
  const description=document.createElement('p');description.textContent=template.description;
  const use=document.createElement('button');use.className='small-btn primary-small';use.type='button';use.textContent='Use this template';use.onclick=()=>launchBlogStudio(template.id);
  copy.append(site,title,description,use);card.append(thumb,copy);$('#blogTemplateCards').append(card);
 });
}
function returnToProjectStart(){
 $('#blogTemplateStep').hidden=true;$('#pageStartStep').style.display='block';
 $('#startWizardTitle').textContent='Create a webpage';
}
function defaultBlogDraft(templateId){
 return {id:uid(),templateId,site:'M27',category:'M27 JOURNAL',date:todayForBlog(),title:'An Untitled Chronicle',deck:'A short introduction belongs here. Set the scene before the first paragraph begins.',body:'<p>Begin your article here. The middle of this scroll will lengthen naturally as your words gather. Nothing is trapped inside a fixed-height box.</p><h2>A new section</h2><p>Add your thoughts, examples, images and quotations. The page will keep flowing beneath the silk while the scroll\'s lower edge moves down with it.</p>',createdAt:Date.now(),updatedAt:Date.now()};
}
function launchBlogStudio(templateId='m27',draft=null){
 const template=BLOG_SITE_TEMPLATES.find(t=>t.id===templateId);if(!template){notify('That blog template is not available yet');return}
 const data=draft?JSON.parse(JSON.stringify(draft)):defaultBlogDraft(templateId);
 activeBlogId=data.id||uid();
 $('#startModal').classList.remove('show');$('#app').style.display='none';
 $('#blogStudio').classList.add('active');document.body.classList.add('blog-mode');
 $('#blogPreviewArea').style.backgroundImage=`linear-gradient(180deg,rgba(0,13,20,.17),rgba(0,6,11,.5)),url("${template.background}")`;
 $('#blogCategory').value=data.category||template.site+' JOURNAL';$('#blogDate').value=data.date||todayForBlog();
 $('#blogTitle').textContent=data.title||'An Untitled Chronicle';$('#blogDeck').textContent=data.deck||'';$('#blogBody').innerHTML=data.body||'';
 syncBlogMeta();$('#blogSaveStatus').textContent=draft?'Saved draft opened':'New draft';
 $('#blogPreviewArea').scrollTop=0;
}
function syncBlogMeta(){
 $('#blogCategoryPreview').textContent=$('#blogCategory').value.trim()||'M27 JOURNAL';
 $('#blogDatePreview').textContent=$('#blogDate').value.trim();
}
function currentBlogDraft(){
 return {id:activeBlogId||uid(),templateId:'m27',site:'M27',category:$('#blogCategory').value.trim(),date:$('#blogDate').value.trim(),title:$('#blogTitle').textContent.trim(),deck:$('#blogDeck').textContent.trim(),body:$('#blogBody').innerHTML,updatedAt:Date.now()};
}
async function saveBlogDraft(){
 const draft=currentBlogDraft();const list=(()=>{try{const v=JSON.parse(pcStorageGet(BLOG_DRAFT_STORAGE)||'[]');return Array.isArray(v)?v:[]}catch{return []}})();
 const i=list.findIndex(x=>x.id===draft.id);if(i>=0)list[i]={...list[i],...draft};else{draft.createdAt=Date.now();list.unshift(draft)}
 try{pcStorageSet(BLOG_DRAFT_STORAGE,JSON.stringify(list));await pcFlushStorage();activeBlogId=draft.id;$('#blogSaveStatus').textContent='Saved just now';notify(window.PagecraftLocalWorkspace?.getStatus().kind==='connected'?'Blog draft saved to local files':'Blog draft saved in browser storage')}
 catch(e){notify(`Could not save this draft: ${e.message||'storage unavailable'}`)}
}
function cleanBlogRichHTML(source){
 const parser=new DOMParser();const doc=parser.parseFromString('<div>'+String(source||'')+'</div>','text/html');const root=doc.body.firstElementChild;
 const allowed=new Set(['P','BR','H2','H3','STRONG','B','EM','I','U','UL','OL','LI','BLOCKQUOTE','A','IMG','HR']);
 function walk(node){
  if(node.nodeType===Node.TEXT_NODE)return esc(node.textContent);
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  const tag=node.tagName;if(!allowed.has(tag))return [...node.childNodes].map(walk).join('');
  if(tag==='IMG'){
   const src=node.getAttribute('src')||'';if(!/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(src)&&!/^https:\/\//i.test(src))return '';
   return `<img src="${esc(src)}" alt="${esc(node.getAttribute('alt')||'')}">`;
  }
  let attrs='';if(tag==='A'){
   const href=node.getAttribute('href')||'';if(/^(https?:\/\/|mailto:|#)/i.test(href))attrs=` href="${esc(href)}" rel="noopener noreferrer"`;
  }
  const inner=[...node.childNodes].map(walk).join('');return `<${tag.toLowerCase()}${attrs}>${inner}</${tag.toLowerCase()}>`;
 }
 return [...root.childNodes].map(walk).join('');
}
function blogExportCSS(background){
 return `
 *{box-sizing:border-box}html,body{margin:0;min-height:100%;}body{background:#06131b;color:#3d3327;font-family:'IM Fell English',Georgia,serif;}
 .blog-export-stage{min-height:100vh;padding:32px 16px 60px;background-image:linear-gradient(180deg,rgba(0,13,20,.17),rgba(0,6,11,.5)),url("${background}");background-size:cover;background-position:center;background-repeat:no-repeat;background-attachment:fixed;}
 .blog-stage-caption,.blog-stage-footnote{max-width:850px;margin:0 auto 16px;color:rgba(182,222,218,.65);font:9px Cinzel,serif;letter-spacing:.2em;text-align:center;display:flex;justify-content:space-between;gap:12px}.blog-stage-footnote{display:block;margin:20px auto 0;font-size:8px;color:rgba(182,222,218,.42)}
 .m27-scroll{position:relative;width:min(850px,calc(100vw - 40px));margin:0 auto;filter:drop-shadow(0 26px 30px rgba(0,0,0,.43)) drop-shadow(0 8px 10px rgba(0,0,0,.24));}
 .scroll-roller{height:38px;position:relative;z-index:2;border-radius:50%/48%;background:linear-gradient(180deg,#6c5335 0%,#c2a777 13%,#f0e3c1 31%,#d7c095 52%,#a7895a 76%,#614a30 100%);box-shadow:inset 0 3px 5px rgba(255,255,255,.55),inset 0 -5px 7px rgba(48,32,17,.55),0 3px 5px rgba(0,0,0,.28)}.scroll-roller-top{margin-bottom:-5px}.scroll-roller-bottom{margin-top:-5px}.roller-finial{position:absolute;top:-3px;bottom:-3px;width:27px;border-radius:50%;background:radial-gradient(ellipse at 35% 27%,#fff0c9 0 5%,#d7bd8d 22%,#96754a 55%,#4f3a25 78%,#d6bd8e 100%);box-shadow:inset 0 0 4px rgba(255,255,255,.5),0 2px 5px rgba(0,0,0,.35)}.roller-finial-left{left:-8px}.roller-finial-right{right:-8px}
 .scroll-sheet{position:relative;min-height:640px;padding:clamp(35px,5.5vw,68px) clamp(27px,7vw,84px) 38px;background-color:#efe4cb;background-image:repeating-linear-gradient(0deg,rgba(130,101,57,.025) 0,rgba(130,101,57,.025) 1px,transparent 1px,transparent 4px),repeating-linear-gradient(90deg,rgba(255,255,255,.16) 0,rgba(255,255,255,.16) 1px,transparent 1px,transparent 5px),linear-gradient(90deg,#cbb58b 0%,#e7d7b5 4%,#f8f0dc 12%,#fff8e9 48%,#f7ecd4 88%,#ddc99f 97%,#baa176 100%);border-left:1px solid rgba(113,81,43,.62);border-right:1px solid rgba(113,81,43,.62);box-shadow:inset 14px 0 18px rgba(100,70,34,.11),inset -14px 0 18px rgba(100,70,34,.1),inset 0 1px 2px rgba(255,255,255,.82),inset 0 -1px 2px rgba(107,76,40,.18)}
 .scroll-sheet:before,.scroll-sheet:after{content:"";position:absolute;top:0;bottom:0;width:5px;pointer-events:none;opacity:.7;background:repeating-linear-gradient(180deg,rgba(126,94,54,.24) 0,rgba(126,94,54,.24) 1px,transparent 1px,transparent 5px)}.scroll-sheet:before{left:13px}.scroll-sheet:after{right:13px}.scroll-inner-rule{position:absolute;inset:17px 21px;pointer-events:none;border:1px solid rgba(157,127,82,.23)}
 .scroll-category{text-align:center;margin:0 0 17px;color:#8d714b;font:700 9px Cinzel,serif;letter-spacing:.24em;text-transform:uppercase}.scroll-title{max-width:680px;margin:0 auto 12px;text-align:center;color:#3a3024;font:400 clamp(45px,6vw,72px)/1.08 'Cinzel','Cinzel','Playfair Display',serif;overflow-wrap:anywhere}.scroll-deck{max-width:610px;margin:0 auto 18px;text-align:center;color:#746044;font:italic 19px/1.48 'IM Fell English',Georgia,serif}.scroll-meta{display:flex;justify-content:center;gap:11px;color:#927b58;font:10px Cinzel,serif;letter-spacing:.09em;text-transform:uppercase}.scroll-ornament{display:flex;align-items:center;justify-content:center;gap:13px;margin:30px auto 29px;color:#a18354}.scroll-ornament span{width:95px;height:1px;background:linear-gradient(90deg,transparent,#ae9061)}.scroll-ornament span:last-child{transform:rotate(180deg)}.scroll-ornament b{font:14px Georgia,serif}
 .scroll-body{position:relative;z-index:1;min-height:260px;color:#3d3327;font:20px/1.82 'IM Fell English',Georgia,serif;letter-spacing:.012em;overflow-wrap:anywhere}.scroll-body p{margin:0 0 19px}.scroll-body h2{margin:34px 0 13px;color:#59452e;font:500 27px/1.3 'Cormorant Garamond',Georgia,serif;letter-spacing:.045em}.scroll-body h3{margin:27px 0 10px;color:#665039;font:600 21px/1.35 'Cormorant Garamond',Georgia,serif}.scroll-body blockquote{margin:28px 8px;padding:5px 20px;border-left:2px solid #b49464;color:#765d3d;font:italic 23px/1.55 'Pinyon Script','Great Vibes',cursive}.scroll-body ul,.scroll-body ol{padding-left:28px;margin:12px 0 22px}.scroll-body li{padding-left:4px;margin:6px 0}.scroll-body a{color:#765a37;text-decoration:underline;text-underline-offset:3px}.scroll-body img{display:block;max-width:100%;height:auto;margin:26px auto;border:7px solid rgba(255,250,235,.68);box-shadow:0 8px 18px rgba(78,56,30,.22)}
 .scroll-colophon{display:flex;justify-content:center;gap:12px;margin:35px auto 0;color:#a08358;font:8px Cinzel,serif;letter-spacing:.22em}.scroll-colophon span{color:#ad8c5d;font-size:12px}
 @media(max-width:760px){.blog-export-stage{padding:20px 10px 40px;background-attachment:scroll}.m27-scroll{width:calc(100vw - 32px)}.scroll-roller{height:29px}.roller-finial{width:22px}.scroll-sheet{min-height:600px;padding:36px 24px 30px}.scroll-inner-rule{inset:12px 13px}.scroll-sheet:before{left:8px}.scroll-sheet:after{right:8px}.scroll-title{font-size:clamp(43px,12vw,62px)}.scroll-deck{font-size:17px}.scroll-body{font-size:19px;line-height:1.72}.scroll-body h2{font-size:24px}}
 `;
}
function exportBlogHTML(){
 const template=BLOG_SITE_TEMPLATES.find(t=>t.id==='m27');const article=$('#m27Scroll').cloneNode(true);
 article.querySelectorAll('[contenteditable]').forEach(el=>el.removeAttribute('contenteditable'));
 article.querySelector('#blogCategoryPreview').textContent=$('#blogCategory').value.trim()||'M27 JOURNAL';
 article.querySelector('#blogDatePreview').textContent=$('#blogDate').value.trim();
 article.querySelector('#blogTitle').textContent=$('#blogTitle').textContent.trim()||'Untitled';
 article.querySelector('#blogDeck').textContent=$('#blogDeck').textContent.trim();
 article.querySelector('#blogBody').innerHTML=cleanBlogRichHTML($('#blogBody').innerHTML);
 const caption=`<div class="blog-stage-caption"><span>M27 / JOURNAL</span><span>THE UNDERWATER ARCHIVE</span></div>`;
 const foot=`<div class="blog-stage-footnote">M27 · A LIVING ARCHIVE OF LEARNING</div>`;
 const title=esc($('#blogTitle').textContent.trim()||'M27 Blog Post');
 const documentHTML=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Great+Vibes&family=IM+Fell+English:ital@0;1&family=Pinyon+Script&family=UnifrakturCook:wght@700&family=Cinzel:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${blogExportCSS(template.background)}


</style></head><body><main class="blog-export-stage">${caption}${article.outerHTML}${foot}</main></body></html>`;
 const filename=(($('#blogTitle').textContent.trim()||'m27-blog-post').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))||'m27-blog-post';
 download(filename+'.html',documentHTML,'text/html');$('#blogSaveStatus').textContent='Exported just now';notify('Standalone M27 blog post exported');
}
function exitBlogStudio(){
 $('#blogStudio').classList.remove('active');document.body.classList.remove('blog-mode');$('#app').style.display='flex';renderAll();
}
function bindBlogEvents(){
 ['blogCategory','blogDate'].forEach(id=>$('#'+id).addEventListener('input',()=>{syncBlogMeta();$('#blogSaveStatus').textContent='Unsaved changes'}));
 ['blogTitle','blogDeck','blogBody'].forEach(id=>$('#'+id).addEventListener('input',()=>{$('#blogSaveStatus').textContent='Unsaved changes'}));
 $('#blogFormatToolbar').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
 $('#blogFormatToolbar').addEventListener('click',e=>{const b=e.target.closest('[data-blog-command]');if(!b)return;const cmd=b.dataset.blogCommand;$('#blogBody').focus();if(cmd==='heading2')document.execCommand('formatBlock',false,'h2');else if(cmd==='quote')document.execCommand('formatBlock',false,'blockquote');else document.execCommand(cmd,false,null);$('#blogSaveStatus').textContent='Unsaved changes'});
 $('#blogInsertImageBtn').onclick=()=>{const sel=window.getSelection();if(sel&&sel.rangeCount&&$('#blogBody').contains(sel.anchorNode))blogSavedRange=sel.getRangeAt(0).cloneRange();$('#blogImageFile').click()};
 $('#blogImageFile').onchange=e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){notify('Choose an image file');e.target.value='';return}const reader=new FileReader();reader.onload=()=>{const body=$('#blogBody');body.focus();const sel=window.getSelection();if(blogSavedRange){sel.removeAllRanges();sel.addRange(blogSavedRange)}const imgHTML=`<p><img src="${reader.result}" alt="${esc(file.name.replace(/\.[^.]+$/,''))}"></p>`;document.execCommand('insertHTML',false,imgHTML);blogSavedRange=null;$('#blogSaveStatus').textContent='Unsaved changes'};reader.onerror=()=>notify('That image could not be read');reader.readAsDataURL(file);e.target.value=''};
 document.addEventListener('selectionchange',()=>{const sel=window.getSelection();if(sel&&sel.rangeCount&&$('#blogBody')?.contains(sel.anchorNode))blogSavedRange=sel.getRangeAt(0).cloneRange()});
 $('#blogSaveBtn').onclick=saveBlogDraft;$('#blogExportBtn').onclick=exportBlogHTML;$('#blogBackBtn').onclick=exitBlogStudio;
}

function bindEvents(){
 $$('[data-add]').forEach(b=>b.onclick=()=>addElement(b.dataset.add));
 const menuPairs=[['actionsMenuBtn','actionsDropdown'],['mediaMenuBtn','mediaDropdown']];menuPairs.forEach(([bid,did])=>{$('#'+bid).onclick=()=>{const box=$('#'+did),open=!box.classList.contains('open');$$('.tool-dropdown').forEach(x=>x.classList.remove('open'));menuPairs.forEach(([b])=>$('#'+b).setAttribute('aria-expanded','false'));box.classList.toggle('open',open);$('#'+bid).setAttribute('aria-expanded',String(open))}});
 $$('[data-action-choice]').forEach(b=>b.onclick=()=>{const choice=b.dataset.actionChoice;$('#actionsDropdown').classList.remove('open');$('#actionsMenuBtn').setAttribute('aria-expanded','false');if(choice==='button')addElement('button');if(choice==='collection')$('#collectionTemplateModal').classList.add('show');if(choice==='link'){const el=activeElement();if(!el||el.type!=='text'){notify('Select a Text item first, then choose this option.');return}const url=prompt('Enter the hyperlink URL:',el.href||'https://');if(!url)return;snapshot();const safe=safeUrl(url);const raw=esc(plainTextValue(el)).replace(/\n/g,'<br>');el.href=safe;el.isTextHyperlink=true;el.html=`<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${raw}</a>`;renderAll();markChanged();notify('Selected text converted to a hyperlink')}});
 $$('[data-media-choice]').forEach(b=>b.onclick=()=>{window.pendingMediaMode=b.dataset.mediaChoice==='gallery'?'gallery':'single';$('#mediaDropdown').classList.remove('open');$('#mediaMenuBtn').setAttribute('aria-expanded','false');addElement('media')});
 $$('[data-close-modal]').forEach(b=>b.onclick=()=>$('#'+b.dataset.closeModal).classList.remove('show'));
 $$('[data-collection-template]').forEach(b=>b.onclick=()=>{const layout=b.dataset.collectionTemplate;$('#collectionTemplateModal').classList.remove('show');addElement('collection');const el=activeElement();if(el){el.collection=freshCollection();el.collection.layout=layout;if(layout==='donut')el.collection.centerLabel='Explore';if(layout==='grid'){el.collection.gridColumns=2;el.collection.gap=18;}renderAll();markChanged()}});
 $('#chooseGalleryFiles').onclick=()=>$('#galleryFiles').click();$('#galleryFiles').onchange=e=>{const files=[...e.target.files||[]];if(!files.length)return;if(files.some(f=>!f.type.startsWith('image/')||f.size>18*1024*1024)){notify('Choose image files smaller than 18 MB each');return}const items=[];let count=0;files.forEach(f=>{const r=new FileReader();r.onload=()=>{items.push({src:r.result,alt:f.name});if(++count===files.length){$('#galleryModal').classList.remove('show');addElement('media');const el=activeElement();el.media.gallery=items;el.media.src='';renderAll();markChanged();notify('Image gallery created with '+items.length+' images')}};r.readAsDataURL(f)});e.target.value=''};

 $$('.device-btn').forEach(b=>b.onclick=()=>setDevice(b.dataset.device));
 
 $('#closeElements').onclick=()=>$('#elementPanel').classList.remove('mobile-open');
 $('#viewportPreset').onchange=e=>{const preset=VIEWPORT_PRESETS[state.device].find(p=>p[0]===e.target.value);if(preset)applyViewportSize(preset[2],preset[3],state.device)};
 $('#viewportWidth').onchange=e=>applyViewportSize(e.target.value,pageHeight(),state.device);$('#viewportHeight').onchange=e=>applyViewportSize(pageWidth(),e.target.value,state.device);
 $('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;$('#saveBtn').onclick=openSaveOptions;$('#openBtn').onclick=openOptions;
 $('#showEditorBtn').onclick=()=>openInspectorWindow();
 $('#pcPagePreviewClose').onclick=closePageComparePreview;$('#pcPagePreviewUndo').onclick=undoPageComparePreview;$('#pcPagePreviewApply').onclick=applyPageComparePreview;
 $('#pcPagePreviewModal').addEventListener('click',e=>{if(e.target.id==='pcPagePreviewModal')closePageComparePreview()});
 $('#toggleLayersBtn').onclick=()=>$('#elementPanel').classList.toggle('mobile-open');
 $('#themeBtn').onclick=()=>applyTheme(currentTheme==='dark'?'light':'dark',true);$('#previewBtn').onclick=togglePreview;$('#exportBtn').onclick=doExport;
 $('#projectName').onchange=e=>{state.name=e.target.value.trim()||'My webpage';state.fileName=state.name;markChanged()};
 // Save and Open menus
 $('#closeSaveOptions').onclick=()=>$('#saveOptionsModal').classList.remove('show');
 $('#saveCurrentOption').onclick=async()=>{if(await saveProject())$('#saveOptionsModal').classList.remove('show')};
 $('#saveCopyOption').onclick=()=>{$('#saveCopyForm').style.display='grid';$('#saveCopyName').focus()};
 $('#confirmSaveCopy').onclick=saveProjectCopy;$('#cancelSaveCopy').onclick=()=>$('#saveCopyForm').style.display='none';
 $('#saveTemplateOption').onclick=()=>{$('#saveOptionsModal').classList.remove('show');openTemplates()};
 $('#closeOpenOptions').onclick=()=>$('#openOptionsModal').classList.remove('show');
 $('#openSavedProjects').onclick=()=>{$('#openOptionsModal').classList.remove('show');openProjects()};
 $('#openSavedTemplates').onclick=()=>{$('#openOptionsModal').classList.remove('show');openTemplates()};
 // New page wizard, blog-post templates and item templates
 $('#startFreshBtn').onclick=startFresh;$('#startFromTemplateBtn').onclick=startFromChosenTemplate;
 $('#createBlogPostStart').onclick=showBlogTemplateStep;$('#blogTemplateBack').onclick=returnToProjectStart;bindBlogEvents();
 $('#closeItemTemplates').onclick=()=>$('#itemTemplateModal').classList.remove('show');
 $('#itemTemplatesBtn').onclick=()=>openItemTemplates();$('#saveItemTemplateBtn').onclick=saveSelectedItemTemplate;
 $('#insertAcademicHeader').onclick=()=>insertHeaderKit('academic');$('#insertMinimalHeader').onclick=()=>insertHeaderKit('minimal');
 $('#newProjectBtn').onclick=()=>{$('#projectModal').classList.remove('show');state=makeBlankState('My webpage');history=[];future=[];scope='shared';saved=false;renderAll();markChanged();notify('New blank page created')};
 $('#openBlogStudio').onclick=()=>{$('#openOptionsModal').classList.remove('show');$('#startModal').classList.add('show');showBlogTemplateStep()};
 // Right-click an element to edit it or remove it.
  let contextElementId=null;
  const contextMenu=$('#canvasContextMenu');
  function closeCanvasContextMenu(){if(contextMenu){contextMenu.hidden=true;contextElementId=null}}
  $('#pageCanvas').addEventListener('contextmenu',e=>{
    const node=e.target.closest('.node');
    if(state.mode!=='edit')return;
    e.preventDefault();
    contextElementId=node?node.dataset.id:null;
    const target=contextElementId?state.elements.find(x=>x.id===contextElementId):null;
    if(node&&!target)return;
    state.selected=target?target.id:null;
    activeSegmentIndex=0;
    renderCanvas();
    contextMenu.querySelector('[data-context-action="edit"]').hidden=!node;
    contextMenu.querySelector('[data-context-action="remove"]').hidden=!node;
    contextMenu.querySelector('[data-context-action="background"]').hidden=!!node;
    const menu=contextMenu;
    menu.hidden=false;
    const w=menu.offsetWidth||176,h=menu.offsetHeight||94;
    menu.style.left=Math.max(8,Math.min(e.clientX,window.innerWidth-w-8))+'px';
    menu.style.top=Math.max(8,Math.min(e.clientY,window.innerHeight-h-8))+'px';
  });
  contextMenu.addEventListener('click',e=>{
    const item=e.target.closest('[data-context-action]');
    if(!item)return;
    const id=contextElementId,actionName=item.dataset.contextAction;
    closeCanvasContextMenu();
    if(actionName==='background'){
      state.selected=null;renderAll();openInspectorWindow();
    }else if(actionName==='edit'&&id){
      state.selected=id;activeSegmentIndex=0;scope='shared';renderAll();openInspectorWindow();
    }else if(actionName==='remove'&&id){
      deleteElement(id);
    }
  });
  document.addEventListener('pointerdown',e=>{
    if(contextMenu&&!contextMenu.hidden&&!e.target.closest('#canvasContextMenu'))closeCanvasContextMenu();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCanvasContextMenu();closeInspectorWindow()}});
  $('#inspectorBackdrop').addEventListener('click',closeInspectorWindow);
  // Workspace selection, moving and resizing
$('#pageCanvas').addEventListener('pointerdown',e=>{if(e.button!==0)return;const node=e.target.closest('.node');if(state.mode==='preview')return;if(node){const el=state.elements.find(x=>x.id===node.dataset.id);if(el?.type==='text'&&el.style?.verticalScroll&&e.target.closest('.node-content')){if(state.selected!==el.id){state.selected=el.id;renderAll();openMobileInspector()}return}const part=e.target.closest('[data-segment-index]');if(el?.type==='collection'&&part){activeSegmentIndex=Math.max(0,Math.min(el.collection?.segments?.length-1,Number(part.dataset.segmentIndex)||0));if(state.selected!==el.id){state.selected=el.id}renderInspector()}startAction(e,node);openMobileInspector()}else if(e.target.id==='pageCanvas'||e.target.classList.contains('empty-canvas')){state.selected=null;renderAll();openMobileInspector()}});
 document.addEventListener('pointermove',onPointerMove);document.addEventListener('pointerup',endAction);document.addEventListener('pointercancel',endAction);
 $('#pageCanvas').addEventListener('dblclick',e=>{const node=e.target.closest('.node');if(node&&state.mode==='edit'){state.selected=node.dataset.id;renderAll();openInspectorWindow();if(activeElement()?.type==='text')$('#richEditor')?.focus()}});
 // Existing project and page-template libraries
 $('#closeModal').onclick=()=>$('#projectModal').classList.remove('show');
 $('#closeTemplateModal').onclick=()=>$('#templateModal').classList.remove('show');
 $('#saveTemplateBtn').onclick=saveCurrentAsTemplate;$('#templateName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveCurrentAsTemplate()}});
 $('#importTemplateBtn').onclick=()=>$('#templateFile').click();$('#templateFile').onchange=e=>{const file=e.target.files?.[0];if(file)importTemplate(file);e.target.value=''};
 $('#exportJsonBtn').onclick=exportJSON;$('#importJsonBtn').onclick=()=>$('#jsonFile').click();$('#jsonFile').onchange=e=>{if(e.target.files[0])importJSON(e.target.files[0])};
 $('#canvasScroll').addEventListener('scroll',()=>{});window.addEventListener('resize',()=>{renderCanvas();if($('#pcPagePreviewModal')?.classList.contains('show'))$$('.pc-preview-viewport iframe').forEach(fitPagePreviewFrame)});
 document.addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey;const tag=document.activeElement?.tagName;if(e.key==='Escape'&&$('#pcPagePreviewModal')?.classList.contains('show')){e.preventDefault();closePageComparePreview();return;}if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}else if(mod&&e.key.toLowerCase()==='d'&&activeElement()){e.preventDefault();duplicateElement(activeElement().id)}else if((e.key==='Delete'||e.key==='Backspace')&&activeElement()&&!['INPUT','TEXTAREA'].includes(tag)&&!document.activeElement?.isContentEditable){deleteElement(activeElement().id)}else if(e.key==='Escape'&&state.mode==='preview')togglePreview()});
}
function init(){if(window.matchMedia('(max-width: 600px)').matches)state.device='mobile';loadSavedTheme();ensureAcademicStarterTemplates();bindEvents();renderAll();updateHistoryButtons();saved=false;$('#saveStatus').textContent='Unsaved · 100% pending'}

/* ----------------------------------------------------------
   Pagecraft / Express Mode application layer
---------------------------------------------------------- */
const GUIDED_PROJECTS_KEY='mise-guided-projects-v1';
const GUIDED_TEMPLATES_KEY='mise-guided-templates-v1';
const BRAND_KEY='pagecraft-brand-choice-v1';
let currentBrand='pagecraft';
let sessionKind='canvas';
let sessionStarted=false;
let guidedState=null;
let guideSelectedSectionId=null;
let guideCurrentView='content';
let guideTesterDevice='desktop';
let guideTesterTimer=null;

const CHAPTER_WALKTHROUGH_SEED=[
 ['Introduction','Porter’s three ways to compete. Cost Leadership means producing goods or services at the lowest possible cost while keeping quality intact, so the entity can price competitively and still earn a margin.'],
 ['Objectives','The system exists to ascertain costs, support pricing and profitability decisions, control costs against standards, achieve permanent cost reductions, and supply relevant information for managerial decisions.'],
 ['Scope','The practical work of a cost accounting system covers costing, formal cost accounting, analysis, comparisons, control, reporting and statutory compliance.'],
 ['Relationship with Other Disciplines','Cost Accounting sits at the centre, feeding both Financial Accounting and Management Accounting. Financial Management provides the broader decision-making framework.'],
 ['Role & Functions','Cost Accounting focuses on accumulation and allocation of costs to objects, while Management Accounting converts that data into timely, relevant information for decision-making through an MIS.'],
 ['Users','Information is used by internal stakeholders such as policy makers, managers and operational staff, and external parties such as regulators, auditors, shareholders and lenders.'],
 ['Essentials of a Good System','A good system should be informative yet simple, accurate, consistent, integrated, flexible and actively used by management.'],
 ['Installation of Costing System','Before installation, the organisation studies its objectives, industry, hierarchy, products and processes, information needs, record-keeping method, statutory requirements and information attributes.'],
 ['Costing with IT & Digital','ERP systems and Industry 4.0 have made costing faster, more integrated and closer to real time. Digital costing links internal functions with suppliers, customers and the market through shared data.'],
 ['Cost Objects','A cost object is anything for which a separate cost measurement is required. Direct or indirect, fixed or variable classification depends on the chosen cost object. Cost units express cost; cost drivers cause cost to change.'],
 ['Responsibility Centres','As organisations grow, authority is delegated to centres measured on costs, revenue, profit or return on investment.'],
 ['Limitations','The commonly noted limitations are that the system can be expensive, results may require reconciliation with financial accounts, and work can be duplicated.'],
 ['Classification of Costs','Costs can be grouped by nature or element, function, behaviour, controllability, normality and usefulness for managerial decisions.'],
 ['Methods of Costing','Industries adopt methods according to the nature of their output: single or output, batch, job, contract, process, operating or multiple costing.'],
 ['Techniques of Costing','Techniques are approaches used for ascertaining and controlling cost. They can be combined with any method and include uniform, marginal, standard, historical and absorption costing.']
];

const GUIDE_PALETTES={
 study:{bg:'#f7f6f2',paper:'#ffffff',ink:'#1c1916',muted:'#5c5752',accent:'#0e6b62',line:'#d9d4cc'},
 vellum:{bg:'#f5f3ed',paper:'#fffefa',ink:'#30332f',muted:'#777970',accent:'#9a7950',line:'#ded8ca'},
 forest:{bg:'#edf1eb',paper:'#fffefa',ink:'#2d3b34',muted:'#758078',accent:'#74866f',line:'#d6dfd4'},
 ink:{bg:'#f2f3f2',paper:'#ffffff',ink:'#252b2e',muted:'#747d80',accent:'#657c85',line:'#d8dddc'},
 plum:{bg:'#f2eeeb',paper:'#fffdfa',ink:'#423740',muted:'#827781',accent:'#927c8a',line:'#dfd6db'}
};
const GUIDE_TYPE_PAIRS={
 inter:{heading:'Inter',body:'Inter'},
 marcellus:{heading:'Marcellus',body:'Cormorant Garamond'},
 playfair:{heading:'Playfair Display',body:'Inter'},
 cinzel:{heading:'Cinzel',body:'Source Sans 3'},
 bodoni:{heading:'Bodoni Moda',body:'Lato'}
};

function safeLocalArray(key){try{const a=JSON.parse(pcStorageGet(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function writeLocalArray(key,value){try{pcStorageSet(key,JSON.stringify(value));void pcFlushStorage().catch(e=>notify(`Could not write this library to local files: ${e.message}`));return true}catch(e){notify('Browser storage is full or blocked. Export or reduce large embedded images.');return false}}
function makeGuidedBlock(type){
 const id=uid();
 if(type==='paragraph')return {id,type,text:''};
 if(type==='image')return {id,type,src:'',alt:'',caption:''};
 if(type==='list')return {id,type,ordered:false,items:['First item','Second item']};
 if(type==='quote')return {id,type,text:'',attribution:''};
 if(type==='mcq')return {id,type,question:'',correctIndex:0,options:[{text:'Option A',feedback:'That is the correct answer.'},{text:'Option B',feedback:'Review the explanation and try again.'},{text:'Option C',feedback:'Consider the concept once more.'}]};
 if(type==='explore')return {id,type,title:'Explore further',blocks:[]};
 return {id,type:'paragraph',text:''};
}
const GUIDE_TEXT_DEFAULTS={pageEyebrow:'CHAPTER WALKTHROUGH',indexHeading:'Chapter Index',mobileIndexLabel:'Chapters',footerText:'END OF WALKTHROUGH',exploreTrigger:'Explore further',exploreEmpty:'Supplementary content will appear here.'};
function ensureGuideText(copy){return {...GUIDE_TEXT_DEFAULTS,...(copy&&typeof copy==='object'?copy:{})}}
function makeChapterWalkthroughTemplate(){
 const now=Date.now();
 return {id:'guided-chapter-walkthrough-v1',name:'Chapter Walkthrough Template',description:'A guided chapter page. Add and arrange your own sections and content blocks, then shape its layout and visual style.',kind:'guided',templateType:'chapter-walkthrough',createdAt:now,updatedAt:now,defaultProjectTitle:'Chapter Walkthrough',subtitle:'',copy:ensureGuideText(),sections:Array.from({length:5},(_,i)=>({id:'seed-section-'+(i+1),title:'Section '+(i+1),blocks:[]})),styles:{layout:'sidebar',palette:'study',...GUIDE_PALETTES.study,bgFinish:'matte',paperFinish:'matte',headingFont:'Inter',bodyFont:'Inter',typePair:'inter',contentWidth:1150,indexWidth:290,sectionSpacing:72,bodySize:16,lineHeight:1.65,sectionTreatment:'editorial',imageTreatment:'soft',imageWidth:'full',imageAlign:'center',paragraphWidth:'full',listStyle:'standard',quoteStyle:'rule',mcqStyle:'line',mcqWidth:'full',modalStyle:'paper',modalWidth:'standard',radius:8}};
}
function getGuidedTemplates(){
 let items=safeLocalArray(GUIDED_TEMPLATES_KEY);
 const starter=makeChapterWalkthroughTemplate();
 const existing=items.findIndex(x=>x.id==='guided-chapter-walkthrough-v1');
 if(existing>=0){
  const prior=items[existing];
  items[existing]={...prior,...starter,createdAt:prior.createdAt||starter.createdAt,updatedAt:Date.now()};
  writeLocalArray(GUIDED_TEMPLATES_KEY,items);
 }else{
  items.unshift(starter);
  writeLocalArray(GUIDED_TEMPLATES_KEY,items);
 }
 return items;
}
function getGuidedProjects(){return safeLocalArray(GUIDED_PROJECTS_KEY)}
function createGuidedProject(template,name){
 const t=clone(template);const project={id:uid(),name:name||t.defaultProjectTitle||t.name,pageTitle:name||t.defaultProjectTitle||t.name,subtitle:t.subtitle||'',copy:ensureGuideText(t.copy),templateId:t.id,templateName:t.name,kind:'guided',templateType:t.templateType||'chapter-walkthrough',sections:clone(t.sections||[]),styles:clone(t.styles||makeChapterWalkthroughTemplate().styles),createdAt:Date.now(),updatedAt:Date.now()};
 return project;
}
function applyBranding(){
 currentBrand='pagecraft';
 const name=$('.brand-name'),sub=$('.brand-sub');
 if(name){name.textContent='Pagecraft';name.classList.remove('mise-name')}
 if(sub){sub.textContent='The Static Webpage Garage';sub.classList.remove('mise-sub')}
 const wn=$('#welcomeBrandName'),wt=$('#welcomeBrandTagline');
 if(wn)wn.textContent='Pagecraft';
 if(wt)wt.textContent='The Static Webpage Garage';
 document.title='Pagecraft Tool · The Static Web Page Garage';
}
function showWelcome(){
 document.body.classList.remove('guided-studio-mode');
 $('#welcomeScreen').classList.add('show');
 $('#welcomeHomePanel').hidden=false;$('#welcomeDetail').hidden=true;
 $('#welcomeDetailContent').innerHTML='';
 applyBranding();
}
function showWelcomeDetail(kind){
 $('#welcomeHomePanel').hidden=true;$('#welcomeDetail').hidden=false;
 const root=$('#welcomeDetailContent');
 if(kind==='new'){
  root.innerHTML=`<span class="welcome-kicker">A CLEAN SLATE</span><h2>Create a new page</h2><p>Name your page first. Pagecraft will save an empty project before opening the canvas, so your starting point is already on the shelf.</p><div class="welcome-name-form"><label for="welcomeProjectName">Page name</label><input id="welcomeProjectName" maxlength="70" value="My webpage" placeholder="e.g. The Art of Costing"><button type="button" class="welcome-primary" id="welcomeCreateBlank">Create and open canvas →</button></div>`;
  $('#welcomeProjectName').focus();
 }else if(kind==='projects'){
  const standard=getProjects().map(p=>({kind:'canvas',id:p.id,name:p.name||'Untitled page',detail:'Pagecraft canvas · '+(p.elements?.length||0)+' elements · '+new Date(p.updatedAt||Date.now()).toLocaleDateString()}));
  const guided=getGuidedProjects().map(p=>({kind:'guided',id:p.id,name:p.pageTitle||p.name||'Untitled walkthrough',detail:'Express Mode · '+(p.sections?.length||0)+' sections · '+new Date(p.updatedAt||Date.now()).toLocaleDateString()}));
  const all=[...guided,...standard].sort((a,b)=>{const da=allDateFor(a),db=allDateFor(b);return db-da});
  root.innerHTML=`<span class="welcome-kicker">YOUR WORK IN PROGRESS</span><h2>Continue editing</h2><p>Open a saved project and pick up where you left off.</p><div class="welcome-list" id="welcomeProjectRows">${all.length?all.map(p=>`<div class="welcome-list-row"><div><strong>${esc(p.name)}</strong><small>${esc(p.detail)}</small></div><button type="button" data-open-kind="${p.kind}" data-open-id="${esc(p.id)}">Open project</button></div>`).join(''):'<div class="welcome-empty">No saved pages yet. Create a new one and it will appear here.</div>'}</div>`;
 }else if(kind==='templates'){
  const templates=getTemplates().sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));
  root.innerHTML=`<span class="welcome-kicker">YOUR DESIGN LIBRARY</span><h2>Saved page templates</h2><p>These are reusable page designs you've saved. Pagecraft will create a separate working copy, leaving the original template untouched.</p><div class="welcome-name-form" style="margin-bottom:14px"><label for="welcomeTemplateName">Name for the new page</label><input id="welcomeTemplateName" maxlength="70" value="${esc((templates[0]?.name||'Page')+' copy')}"></div><div class="welcome-list">${templates.length?templates.map(t=>`<div class="welcome-list-row"><div><strong>${esc(t.name||'Untitled template')}</strong><small>${esc(t.description||'Reusable page design')}</small></div><button type="button" data-use-page-template="${esc(t.id)}">Use template</button></div>`).join(''):'<div class="welcome-empty">No saved page templates yet. Save a design from the canvas to build your library.</div>'}</div>`;
 }else if(kind==='guided'){
  const templates=getGuidedTemplates();
  root.innerHTML=`<span class="welcome-kicker">FORM-LED PAGE CREATION</span><h2>Express Mode</h2><p>The structure and visual system are prepared for you. Fill in the content form, choose a theme, and let the layout do the rest.</p><div class="welcome-template-list">${templates.map(t=>`<article class="welcome-template-card"><span class="guide-overline">EXPRESS TEMPLATE</span><strong>${esc(t.name)}</strong><p>${esc(t.description||'An Express Mode content template.')}</p><label style="font:700 9px Inter,Arial,sans-serif;color:#94866f;letter-spacing:.6px">PAGE TITLE<input type="text" maxlength="120" data-guided-title="${esc(t.id)}" value="${esc(t.defaultProjectTitle||t.name)}"></label><button type="button" data-start-guided-template="${esc(t.id)}">Use this template →</button></article>`).join('')}</div>`;
 }
}
function allDateFor(item){const list=item.kind==='guided'?getGuidedProjects():getProjects();return list.find(x=>x.id===item.id)?.updatedAt||0}
function showLeaveGuard(next){
 const guard=$('#leaveGuard');guard.hidden=false;
 $('#leaveSaveBtn').onclick=async()=>{const ok=await saveActiveProject();if(ok){guard.hidden=true;next()}};
 $('#leaveDiscardBtn').onclick=()=>{saved=true;guard.hidden=true;next()};
 $('#leaveCancelBtn').onclick=()=>{guard.hidden=true};
}
function transitionAway(next){if(!sessionStarted||saved){next();return}showLeaveGuard(next)}
async function startCanvasProject(name,templateData=null){
 const cleanName=(name||'My webpage').trim()||'My webpage';
 state=templateData?clone(templateData):makeBlankState(cleanName);
 visibilityDraft=null;
 state.id=uid();state.name=cleanName;state.fileName=cleanName;state.mode='edit';state.selected=null;state.device=window.matchMedia('(max-width: 600px)').matches?'mobile':'desktop';
 history=[];future=[];scope='shared';action=null;sessionKind='canvas';sessionStarted=true;saved=false;
 $('#projectName').value=cleanName;$('#welcomeScreen').classList.remove('show');document.body.classList.remove('guided-studio-mode');
 renderAll();
 $('#saveStatus').textContent='Saving…';
 const ok=await saveProject(true);
 if(ok)notify(templateData?'A separate page copy has been created and saved':'Your blank page has been named and saved');
}
async function startGuidedSession(template,name){
 visibilityDraft=null;guidedState=createGuidedProject(template,name);
 guideSelectedSectionId=guidedState.sections[0]?.id||null;
 sessionKind='guided';sessionStarted=true;saved=false;
 $('#projectName').value=guidedState.name;
 $('#welcomeScreen').classList.remove('show');
 document.body.classList.add('guided-studio-mode');
 setGuidedView('content');renderGuidedForm();
 const ok=await saveGuidedProject(true);
 if(ok)notify('Express Mode template opened. Your new page has been saved.');
}
async function saveGuidedProject(silent=false){
 if(!guidedState)return false;
 try{
  guidedState.name=($('#projectName')?.value||guidedState.name||guidedState.pageTitle||'Untitled walkthrough').trim();
  guidedState.updatedAt=Date.now();
  const items=getGuidedProjects();const index=items.findIndex(p=>p.id===guidedState.id);
  if(index>=0)items[index]=clone(guidedState);else items.unshift(clone(guidedState));
  pcStorageSet(GUIDED_PROJECTS_KEY,JSON.stringify(items));await pcFlushStorage();saved=true;
  if(!silent)notify(window.PagecraftLocalWorkspace?.getStatus().kind==='connected'?'Express Mode page saved to local files':'Guided page saved in browser storage');
  return true;
 }catch(e){saved=false;if(!silent)notify('Could not save. Browser storage may be full, especially with large embedded images.');return false}
}
async function saveActiveProject(silent=false){if(sessionKind==='guided')return await saveGuidedProject(silent);return await saveProject(silent)}
function openCanvasProject(id){const p=getProjects().find(x=>x.id===id);if(!p)return;visibilityDraft=null;state=clone(p);state.mode='edit';state.selected=null;$('#projectName').value=state.name||'My webpage';history=[];future=[];scope='shared';sessionKind='canvas';sessionStarted=true;saved=true;$('#welcomeScreen').classList.remove('show');document.body.classList.remove('guided-studio-mode');renderAll();$('#saveStatus').textContent='Saved · 0% pending';}
function openGuidedProject(id){const p=getGuidedProjects().find(x=>x.id===id);if(!p)return;visibilityDraft=null;guidedState=clone(p);guidedState.copy=ensureGuideText(guidedState.copy);guideSelectedSectionId=guidedState.sections?.[0]?.id||null;$('#projectName').value=guidedState.name||guidedState.pageTitle||'Walkthrough';sessionKind='guided';sessionStarted=true;saved=true;$('#welcomeScreen').classList.remove('show');document.body.classList.add('guided-studio-mode');setGuidedView('content');renderGuidedForm();}
function openPageTemplate(id,name){const t=getTemplates().find(x=>x.id===id);if(!t?.data)return;startCanvasProject(name||((t.name||'Template')+' copy'),t.data)}
function startGuidedFromLibrary(id,title){const t=getGuidedTemplates().find(x=>x.id===id);if(!t)return;startGuidedSession(t,title||t.defaultProjectTitle||t.name)}
function guideSelectedSection(){return guidedState?.sections?.find(s=>s.id===guideSelectedSectionId)||guidedState?.sections?.[0]||null}
function newGuideSection(title='New chapter section'){return {id:uid(),title,blocks:[]}}
function guideBlockById(blocks,id){for(const b of blocks||[]){if(b.id===id)return b;if(b.type==='explore'){const found=guideBlockById(b.blocks,id);if(found)return found}}return null}
function guideBlockArrayForId(blocks,id){for(const b of blocks||[]){if(b.id===id)return blocks;if(b.type==='explore'){const found=guideBlockArrayForId(b.blocks,id);if(found)return found}}return null}
function guideTypeLabel(type){return ({paragraph:'Paragraph',image:'Image',list:'List',quote:'Quote',mcq:'Multiple-choice question',explore:'Explore Further'})[type]||'Content'}
function guideTypeIcon(type){return ({paragraph:'¶',image:'▧',list:'≡',quote:'❝',mcq:'?',explore:'↗'})[type]||'•'}
function guideBlockAddButtons(parentId=''){
 const types=parentId?['image','list','quote','paragraph','mcq']:['image','list','quote','paragraph','mcq','explore'];
 return `<div class="guide-block-toolbar">${types.map(type=>`<button class="guide-add-block" type="button" data-guide-add-block="${type}" data-guide-parent="${esc(parentId)}"><span>${guideTypeIcon(type)}</span>${guideTypeLabel(type)}</button>`).join('')}</div>`;
}
function renderGuideBlockEditor(block,index,parentId=''){
 const id=esc(block.id),moveControls=`<div class="guide-block-actions"><button type="button" title="Move up" data-guide-move-block="up" data-guide-block-id="${id}" data-guide-parent="${esc(parentId)}">↑</button><button type="button" title="Move down" data-guide-move-block="down" data-guide-block-id="${id}" data-guide-parent="${esc(parentId)}">↓</button><button type="button" title="Remove block" class="guide-block-delete" data-guide-delete-block="${id}" data-guide-parent="${esc(parentId)}">Delete</button></div>`;
 let fields='';
 if(block.type==='paragraph')fields=`<label>Paragraph content<textarea data-guide-block-id="${id}" data-guide-field="text" placeholder="Write the explanation or narrative for this section...">${esc(block.text||'')}</textarea></label>`;
 if(block.type==='image')fields=`<label>Image URL (optional)<input type="url" data-guide-block-id="${id}" data-guide-field="src" value="${esc(block.src||'')}" placeholder="https://..."></label><div class="guide-block-two-col"><label>Upload an image<input type="file" accept="image/*" data-guide-image-file="${id}"></label><label>Alternative text<input type="text" data-guide-block-id="${id}" data-guide-field="alt" value="${esc(block.alt||'')}" placeholder="Describe the image"></label></div><label>Caption<input type="text" data-guide-block-id="${id}" data-guide-field="caption" value="${esc(block.caption||'')}" placeholder="Optional image caption"></label>${block.src?`<div class="guide-image-mini"><img src="${esc(block.src)}" alt="" style="max-width:160px;max-height:90px;object-fit:cover;border-radius:5px"></div>`:''}`;
 if(block.type==='list')fields=`<label>List items <small style="font-weight:400;text-transform:none;letter-spacing:0">One item per line</small><textarea data-guide-block-id="${id}" data-guide-field="items" placeholder="First item&#10;Second item">${esc((block.items||[]).join('\n'))}</textarea></label><label class="guide-check-line"><input type="checkbox" data-guide-block-id="${id}" data-guide-field="ordered" ${block.ordered?'checked':''}> Number this list</label>`;
 if(block.type==='quote')fields=`<label>Quotation<textarea data-guide-block-id="${id}" data-guide-field="text" placeholder="Enter the quotation...">${esc(block.text||'')}</textarea></label><label>Attribution<input type="text" data-guide-block-id="${id}" data-guide-field="attribution" value="${esc(block.attribution||'')}" placeholder="Author or source (optional)"></label>`;
 if(block.type==='mcq'){
  const options=block.options||[];
  fields=`<label>Question<textarea data-guide-block-id="${id}" data-guide-field="question" placeholder="Write the question...">${esc(block.question||'')}</textarea></label><div class="guide-correct-row"><strong>Correct answer</strong><select data-guide-block-id="${id}" data-guide-field="correctIndex">${options.map((o,i)=>`<option value="${i}" ${Number(block.correctIndex)===i?'selected':''}>Option ${String.fromCharCode(65+i)}</option>`).join('')}</select><button type="button" class="guide-add-nested" data-guide-add-option="${id}">＋ Add option</button></div>${options.map((o,i)=>`<div class="guide-option-editor"><div class="guide-option-fields"><label>Option ${String.fromCharCode(65+i)}<input type="text" data-guide-block-id="${id}" data-guide-option-index="${i}" data-guide-option-field="text" value="${esc(o.text||'')}" placeholder="Answer choice"></label><label>Feedback for this choice<textarea data-guide-block-id="${id}" data-guide-option-index="${i}" data-guide-option-field="feedback" placeholder="Explain why this choice was selected...">${esc(o.feedback||'')}</textarea></label></div><button type="button" class="guide-block-delete" data-guide-delete-option="${id}" data-guide-option-index="${i}" style="align-self:start;border:0;background:transparent;color:#9b8071;font-size:9px">Remove</button></div>`).join('')}`;
 }
 if(block.type==='explore')fields=`<label>Pop-up heading<input type="text" data-guide-block-id="${id}" data-guide-field="title" value="${esc(block.title||'Explore further')}" placeholder="Explore further"></label><div class="guide-nested-blocks"><div class="guide-nested-heading"><span>SUPPLEMENTARY CONTENT</span><small>No links inside this window</small></div>${(block.blocks||[]).map((child,i)=>renderGuideBlockEditor(child,i,block.id)).join('')||'<div class="guide-empty-blocks">Add supplementary content to this window. The reader will only have a Close button.</div>'}${guideBlockAddButtons(block.id)}</div>`;
 return `<article class="guide-block-card" data-guide-block-card="${id}"><header class="guide-block-card-head"><div class="guide-block-kind"><i>${guideTypeIcon(block.type)}</i>${guideTypeLabel(block.type)}</div>${moveControls}</header><div class="guide-block-body">${fields}</div></article>`;
}
function renderGuidedForm(){
 if(!guidedState)return;
 const list=$('#guideSectionList'),section=guideSelectedSection();
 $('#projectName').value=guidedState.name||guidedState.pageTitle||'Walkthrough';
 $('#guidePageTitle').value=guidedState.pageTitle||'';$('#guideSubtitle').value=guidedState.subtitle||'';
 guidedState.copy=ensureGuideText(guidedState.copy);
 $$('[data-guide-copy-field]').forEach(el=>{el.value=guidedState.copy[el.dataset.guideCopyField]??''});
 $('#guideSectionCount').textContent=guidedState.sections.length;
 list.innerHTML=guidedState.sections.map((s,i)=>`<div class="guide-section-row ${s.id===section?.id?'active':''}"><button type="button" class="guide-section-pick" data-guide-select-section="${esc(s.id)}"><span class="guide-section-number">${String(i+1).padStart(2,'0')}</span><span class="guide-section-title">${esc(s.title||'Untitled section')}</span></button><button type="button" class="guide-section-mini" title="Move up" data-guide-section-move="up" data-guide-section-id="${esc(s.id)}">↑</button><button type="button" class="guide-section-mini" title="Move down" data-guide-section-move="down" data-guide-section-id="${esc(s.id)}">↓</button><button type="button" class="guide-section-mini guide-section-delete" title="Remove section" aria-label="Remove ${esc(s.title||'section')}" data-guide-section-delete="${esc(s.id)}">×</button></div>`).join('');
 if(!section){$('#guideSectionEditor').innerHTML='<div class="guide-empty-blocks">Add a chapter section to begin.</div>';return}
 const index=guidedState.sections.findIndex(s=>s.id===section.id);
 $('#guideFormProgress').textContent=`SECTION ${String(index+1).padStart(2,'0')} / ${String(guidedState.sections.length).padStart(2,'0')}`;
 $('#guideSectionEditor').innerHTML=`<div class="guide-section-editor-head"><div class="guide-field"><label for="guideSectionTitle">Chapter index title</label><input id="guideSectionTitle" data-guide-section-field="title" type="text" maxlength="100" value="${esc(section.title||'')}"></div><span class="guide-section-meta">CHAPTER ${String(index+1).padStart(2,'0')}</span></div>${guideBlockAddButtons()}${section.blocks?.length?section.blocks.map((b,i)=>renderGuideBlockEditor(b,i)).join(''):'<div class="guide-empty-blocks">This section is ready for content. Add an image, list, quote, paragraph, MCQ or Explore Further window above.</div>'}`;
 $('#guideNextSection').disabled=index===guidedState.sections.length-1;
 $('#guideNextSection').textContent=index===guidedState.sections.length-1?'Last section':'Next section →';
}
function markGuidedChanged(){saved=false;if($('#guideContentHint'))$('#guideContentHint').textContent='Unsaved changes · Save before leaving this workspace.'}
function setGuidedView(view){
 guideCurrentView=view;
 document.body.classList.toggle('guided-studio-mode',sessionKind==='guided');
 $$('.guided-view-btn').forEach(b=>b.classList.toggle('active',b.dataset.guidedView===view));
 $('#guideContentView').classList.toggle('active',view==='content');$('#guideContentView').hidden=view!=='content';
 $('#guideStyleView').classList.toggle('active',view==='style');$('#guideStyleView').hidden=view!=='style';
 $('#guideTesterView').classList.toggle('active',view==='tester');$('#guideTesterView').hidden=view!=='tester';
 if(view==='style')renderGuidedStyleEditor();if(view==='tester')renderGuidedTester();
}
function renderGuidedStyleEditor(){
 if(!guidedState)return;const st=guidedState.styles;
 $$('[data-style-layout]').forEach(b=>b.classList.toggle('active',b.dataset.styleLayout===st.layout));
 $$('[data-style-palette]').forEach(b=>b.classList.toggle('active',b.dataset.stylePalette===st.palette));
 $$('[data-style-type]').forEach(b=>b.classList.toggle('active',b.dataset.styleType===st.typePair));
 $$('[data-style-field]').forEach(el=>{const key=el.dataset.styleField;if(st[key]!==undefined){if(el.type==='checkbox')el.checked=!!st[key];else el.value=st[key];if(el.hasAttribute('data-color-code')){updateColorSwatch(el);syncPCColorSelectors(el)}}});
 $$('[data-style-output]').forEach(el=>{const key=el.dataset.styleOutput;const v=st[key];if(v!==undefined)el.textContent=key==='lineHeight'?Number(v).toFixed(2):v+(key==='contentWidth'||key==='indexWidth'||key==='sectionSpacing'||key==='bodySize'||key==='radius'?' px':'')});
 $$('[data-style-choice]').forEach(b=>{const [k,v]=b.dataset.styleChoice.split(':');b.classList.toggle('active',st[k]===v)});
 $$('[data-layout-only="sidebar"]').forEach(el=>el.style.display=st.layout==='sidebar'?'grid':'none');
}
function applyGuidePalette(key){const pal=GUIDE_PALETTES[key]||GUIDE_PALETTES.vellum;Object.assign(guidedState.styles,pal,{palette:key})}
function styleGuideField(key,value){if(!guidedState)return;guidedState.styles[key]=value;if(key==='contentWidth'||key==='indexWidth'||key==='sectionSpacing'||key==='bodySize'||key==='radius')guidedState.styles[key]=Number(value);markGuidedChanged();if(guideCurrentView==='tester')renderGuidedTester()}
function guideFontCSS(name){return ({'Cormorant Garamond':"'Cormorant Garamond',Georgia,serif",'Marcellus':"'Marcellus',Georgia,serif",'Playfair Display':"'Playfair Display',Georgia,serif",'Inter':"Inter,Arial,sans-serif",'Cinzel':"'Cinzel',Georgia,serif",'Source Sans 3':"'Source Sans 3',Arial,sans-serif",'Bodoni Moda':"'Bodoni Moda',Georgia,serif",'Lato':"Lato,Arial,sans-serif"})[name]||'Georgia,serif'}
function guideSiteCSS(st){
 const bgFinish=surfaceOverlay(st.bgFinish||'matte');
 const sectionTreatment=st.sectionTreatment==='cards'?'treatment-cards':st.sectionTreatment==='ruled'?'treatment-ruled':'';
 const image=st.imageTreatment==='frame'?'image-frame':st.imageTreatment==='square'?'image-square':'';
 return `:root{--g-bg:${st.bg};--g-paper:${st.paper};--g-ink:${st.ink};--g-muted:${st.muted};--g-accent:${st.accent};--g-line:${st.line};--g-body:${guideFontCSS(st.bodyFont)};--g-head:${guideFontCSS(st.headingFont)};--g-width:${st.contentWidth}px;--g-index:${st.indexWidth}px;--g-gap:${st.sectionSpacing}px;--g-font-size:${st.bodySize}px;--g-line-height:${st.lineHeight};--g-radius:${st.radius}px;--g-image-radius:${st.imageTreatment==='square'?0:st.radius}px;--g-image-border:${st.imageTreatment==='frame'?1:0}px}
 .guide-site{background-color:var(--g-bg);${bgFinish?`background-image:${bgFinish};`:''}color:var(--g-ink);font-family:var(--g-body);font-size:var(--g-font-size);line-height:var(--g-line-height);padding:0;min-height:100vh}.guide-site *{box-sizing:border-box}.guide-site-inner{max-width:var(--g-width);margin:0 auto}.guide-site-header{text-align:center;padding:15px 20px 34px;border-bottom:1px solid var(--g-line);margin-bottom:34px}.guide-site-eyebrow{font:700 9px var(--g-head);letter-spacing:2px;text-transform:uppercase;color:var(--g-accent);margin-bottom:13px}.guide-site-header h1{font:500 clamp(31px,4vw,48px)/1.14 var(--g-head);letter-spacing:-.7px;margin:0 auto 12px;max-width:850px}.guide-site-header p{font:400 18px/1.55 var(--g-body);color:var(--g-muted);margin:0 auto;max-width:760px}.guide-layout-body{display:grid;grid-template-columns:var(--g-index) minmax(0,1fr);gap:clamp(28px,4vw,60px);align-items:start}.guide-index{position:sticky;top:18px;background:var(--g-paper);border:1px solid var(--g-line);border-radius:var(--g-radius);padding:17px 15px;max-height:calc(100vh - 50px);overflow:auto}.guide-index h2{font:700 9px var(--g-head);letter-spacing:1.5px;color:var(--g-accent);margin:0 0 12px;text-transform:uppercase}.guide-index a{display:flex;gap:9px;text-decoration:none;color:var(--g-muted);font:500 14px/1.35 var(--g-body);padding:7px 4px;border-bottom:1px solid var(--g-line)}.guide-index a span{font:500 10px Inter,Arial,sans-serif;color:var(--g-accent);padding-top:2px}.guide-chapter{scroll-margin-top:24px;margin:0 0 var(--g-gap);padding:0 0 var(--g-gap);border-bottom:1px solid var(--g-line)}.guide-chapter:last-child{border:0}.guide-chapter-header{display:flex;align-items:baseline;gap:13px;margin-bottom:18px}.guide-chapter-no{font:500 17px var(--g-head);color:var(--g-accent)}.guide-chapter-header h2{font:500 27px/1.2 var(--g-head);margin:0}.guide-paragraph{font:400 var(--g-font-size)/var(--g-line-height) var(--g-body);white-space:pre-line;margin:0}.guide-content-block.guide-paragraph-card{background:var(--g-paper);padding:1.4rem 1.6rem;border-radius:12px;margin:0 0 1.2rem;border-left:4px solid var(--g-accent);box-shadow:0 4px 24px rgba(28,25,22,.06)}.guide-image{margin:18px 0}.guide-image img{display:block;max-width:100%;width:100%;height:auto;max-height:560px;object-fit:cover;border-radius:10px;border:var(--g-image-border) solid var(--g-line)}.guide-image figcaption{font:italic 13px/1.5 var(--g-body);color:var(--g-muted);margin-top:7px}.guide-list{padding-left:23px;margin:12px 0;font:400 var(--g-font-size)/1.75 var(--g-body)}.guide-list li{padding:2px 0 2px 4px}.guide-quote{margin:22px 0;padding:12px 20px 12px 22px;border-left:2px solid var(--g-accent);font:italic 22px/1.45 var(--g-body);color:var(--g-ink)}.guide-quote.quote-panel{background:var(--g-paper);border:1px solid var(--g-line);border-left:3px solid var(--g-accent);border-radius:var(--g-radius);padding:20px 22px}.guide-quote.quote-minimal{border:0;padding:9px 4px;text-align:center;font-size:25px}.guide-quote cite{display:block;color:var(--g-muted);font:600 10px Inter,Arial,sans-serif;letter-spacing:.5px;margin-top:9px;font-style:normal}.guide-mcq{padding:17px;background:var(--g-paper);border:1px solid var(--g-line);border-radius:var(--g-radius);margin:20px 0}.guide-mcq-question{font:600 17px/1.45 var(--g-head);margin-bottom:12px}.guide-mcq-choices{display:grid;gap:7px}.guide-mcq-choice{border:1px solid var(--g-line);background:transparent;text-align:left;border-radius:5px;padding:9px 12px;color:var(--g-ink);font:400 15px var(--g-body);cursor:pointer}.guide-mcq.mcq-cards .guide-mcq-choices{grid-template-columns:repeat(2,minmax(0,1fr))}.guide-mcq.mcq-cards .guide-mcq-choice{background:var(--g-bg);border-radius:var(--g-radius);padding:12px}.guide-mcq-choice:hover{border-color:var(--g-accent)}.guide-mcq-feedback{margin-top:12px;padding:9px 11px;background:var(--g-bg);border-left:2px solid var(--g-accent);color:var(--g-muted);font:400 13px/1.5 Inter,Arial,sans-serif;border-radius:0 5px 5px 0}.guide-explore-trigger{border:1px solid var(--g-accent);background:transparent;color:var(--g-accent);padding:9px 14px;border-radius:var(--g-radius);font:700 10px var(--g-body);cursor:pointer}.guide-explore-trigger:hover{background:var(--g-accent);color:white}.guide-explore-overlay{position:fixed;inset:0;background:#1c1e1b99;display:flex;align-items:center;justify-content:center;padding:20px;z-index:9999}.guide-explore-overlay[hidden]{display:none}.guide-explore-window{width:min(720px,100%);max-height:85vh;overflow:auto;background:var(--g-paper);border:1px solid var(--g-line);border-radius:16px;padding:2rem 2.2rem;box-shadow:0 20px 60px rgba(0,0,0,.18)}.guide-explore-head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;border-bottom:1px solid var(--g-line);padding-bottom:14px;margin-bottom:18px}.guide-explore-head h3{font:500 25px var(--g-head);margin:0}.guide-explore-close{border:1px solid var(--g-line);background:transparent;color:var(--g-muted);border-radius:50%;width:30px;height:30px;font-size:17px;line-height:1;cursor:pointer}.guide-layout-top .guide-layout-body,.guide-layout-cards .guide-layout-body{display:flex;flex-direction:column;gap:22px}.guide-layout-top .guide-index{position:static;max-height:none;display:flex;flex-wrap:wrap;align-items:center;gap:3px 10px}.guide-layout-top .guide-index h2{width:100%;margin-bottom:3px}.guide-layout-top .guide-index a{border:0;padding:6px 8px}.guide-layout-cards .guide-index{position:static;max-height:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.guide-layout-cards .guide-index h2{grid-column:1/-1}.guide-layout-cards .guide-index a{background:var(--g-bg);border:1px solid var(--g-line);border-radius:5px;padding:9px}.guide-layout-cards .guide-chapters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.guide-layout-cards .guide-chapter{background:var(--g-paper);border:1px solid var(--g-line);border-radius:var(--g-radius);padding:18px;margin:0}.guide-layout-cards .guide-chapter-header h2{font-size:22px}.guide-site.treatment-cards .guide-chapter{background:var(--g-paper);border:1px solid var(--g-line);border-radius:var(--g-radius);padding:22px}.guide-site.image-frame .guide-image img{border:1px solid var(--g-line);padding:5px;background:var(--g-paper)}.guide-site.image-square .guide-image img{border-radius:0}.guide-site-footer{text-align:center;color:var(--g-muted);font:700 9px var(--g-body);letter-spacing:1.4px;padding:35px 0 4px}
 @media(max-width:760px){.guide-site{padding:22px 16px}.guide-layout-body{display:flex;flex-direction:column}.guide-index{position:static;width:100%;max-height:none}.guide-layout-cards .guide-index{grid-template-columns:repeat(2,minmax(0,1fr))}.guide-layout-cards .guide-chapters{grid-template-columns:1fr}.guide-mcq.mcq-cards .guide-mcq-choices{grid-template-columns:1fr}.guide-chapter-header h2{font-size:22px}}
 .guide-site{background-color:var(--g-bg);background-image:var(--g-bg-finish,none),linear-gradient(var(--g-bg),var(--g-bg));padding:0;min-height:100vh}.guide-site .guide-index,.guide-site .guide-content-block.guide-paragraph-card,.guide-site .guide-quote.quote-panel,.guide-site .guide-mcq,.guide-site .guide-explore-window,.guide-site .guide-image{background-color:var(--g-paper);background-image:var(--g-paper-finish,none),linear-gradient(var(--g-paper),var(--g-paper))}.guide-site-inner{max-width:var(--g-width);margin:0}.guide-layout-body{display:grid;grid-template-columns:var(--g-index) minmax(0,1fr);gap:0;min-height:100vh;align-items:start}.guide-index{position:sticky;top:0;height:100vh;background:var(--g-paper);border:0;border-right:1px solid var(--g-line);border-radius:0;padding:2.2rem 1.4rem;max-height:100vh}.guide-index h2{font:600 12px var(--g-head);letter-spacing:1.4px;color:var(--g-muted);margin:0 0 1.4rem;text-transform:uppercase}.guide-index a{display:flex;gap:9px;text-decoration:none;color:var(--g-ink);font:400 14px/1.4 var(--g-body);padding:9px 13px;border:0;border-radius:8px;margin:0 0 4px}.guide-index a:hover{background:color-mix(in srgb,var(--g-accent) 10%,var(--g-paper));color:var(--g-accent)}.guide-chapters{width:100%;max-width:860px;padding:3.5rem 3rem 6rem}.guide-site-header{text-align:left;padding:0;border:0;margin:0 0 2.8rem}.guide-site-eyebrow{display:block;font:700 9px var(--g-head);letter-spacing:2px;text-transform:uppercase;color:var(--g-accent);margin:0 0 10px}.guide-site-header h1{font:700 clamp(30px,3vw,34px)/1.2 var(--g-head);letter-spacing:-1px;margin:0 0 8px;max-width:850px}.guide-site-header p{font:400 17px/1.55 var(--g-body);color:var(--g-muted);margin:0 0 2.8rem;max-width:760px}.guide-chapter-grid{display:block}.guide-chapter{scroll-margin-top:2rem;margin:0 0 4.5rem;padding:0;border:0}.guide-chapter-header{display:block;margin:0 0 1.4rem}.guide-chapter-no{font:600 1.55rem/1.25 var(--g-head);color:var(--g-ink);margin-right:7px}.guide-chapter-header h2{display:inline-block;font:600 1.55rem/1.25 var(--g-head);margin:0;padding-bottom:.6rem;border-bottom:2px solid var(--g-accent)}.guide-content-block.guide-paragraph-card{background:var(--g-paper);padding:1.4rem 1.6rem;border-radius:12px;margin:0 0 1.2rem;border-left:4px solid var(--g-accent);box-shadow:0 4px 24px rgba(28,25,22,.06)}.guide-image{background:var(--g-paper);border:1px solid var(--g-line);border-radius:14px;padding:1.2rem;margin:0 0 1.6rem;text-align:center;box-shadow:0 4px 24px rgba(28,25,22,.06)}.guide-image img{border-radius:10px}.guide-image.img-width-inset{max-width:82%}.guide-image.img-width-compact{max-width:60%}.guide-image.img-align-left{margin-left:0;margin-right:auto}.guide-image.img-align-center{margin-left:auto;margin-right:auto}.guide-image.img-align-right{margin-left:auto;margin-right:0}.guide-paragraph.measure-reading{max-width:68ch}.guide-list.list-minimal,.guide-list.list-ruled{list-style:none;padding-left:0}.guide-list.list-ruled li{border-bottom:1px solid var(--g-line);padding:8px 2px}.guide-mcq.mcq-width-reading{max-width:720px}.guide-explore-window.window-narrow{width:min(540px,100%)}.guide-explore-window.window-standard{width:min(760px,100%)}.guide-explore-window.window-wide{width:min(980px,100%)}.guide-layout-top .guide-layout-body,.guide-layout-cards .guide-layout-body{display:flex;flex-direction:column;gap:0}.guide-layout-top .guide-index{position:static;top:auto;height:auto;width:100%;max-height:none;border:0;border-bottom:1px solid var(--g-line);display:flex;flex-wrap:wrap;align-items:center;gap:3px 10px;padding:1.5rem}.guide-layout-top .guide-index h2{width:100%;margin-bottom:3px}.guide-layout-top .guide-index a{border:0;padding:6px 8px}.guide-layout-cards .guide-index{position:static;top:auto;height:auto;width:100%;max-height:none;border:0;border-bottom:1px solid var(--g-line);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:1.5rem}.guide-layout-cards .guide-index h2{grid-column:1/-1}.guide-layout-cards .guide-index a{background:var(--g-bg);border:1px solid var(--g-line);border-radius:5px;padding:9px}.guide-layout-cards .guide-chapter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.guide-layout-cards .guide-chapter{background:var(--g-paper);border:1px solid var(--g-line);border-radius:var(--g-radius);padding:18px;margin:0}.guide-layout-cards .guide-chapter-header h2{font-size:22px}.guide-site.treatment-cards .guide-chapter{background:var(--g-paper);border:1px solid var(--g-line);border-radius:var(--g-radius);padding:22px}.guide-site.image-frame .guide-image img{border:1px solid var(--g-line);padding:5px;background:var(--g-paper)}.guide-site.image-square .guide-image img{border-radius:0}.guide-site-footer{text-align:center;color:var(--g-muted);font:700 9px var(--g-body);letter-spacing:1.4px;padding:35px 0 24px}@media(max-width:900px){.guide-layout-body{display:flex;flex-direction:column}.guide-index{position:relative;top:auto;height:auto;width:100%;max-height:none;border-right:0;border-bottom:1px solid var(--g-line);padding:1.5rem}.guide-chapters{max-width:none;padding:2rem 1.25rem 4rem}.guide-layout-cards .guide-index{height:auto}.guide-layout-cards .guide-chapter-grid{grid-template-columns:1fr}}
 .guide-site .guide-explore-window.clean{box-shadow:0 18px 60px #0002}
 .guide-site .guide-quote.quote-${st.quoteStyle}{}
 .guide-site .guide-mcq.mcq-${st.mcqStyle}{}
 .guide-site.${sectionTreatment} .guide-chapter{}
 .guide-site.${image} .guide-image{}
 .guide-site.modal-${st.modalStyle}{}
 .guide-mobile-index-bar{display:none}.guide-mobile-index-toggle{display:none}.guide-mobile-index-backdrop{display:none}.guide-index-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.guide-index-close{display:none}
 @media(max-width:760px){
  .guide-site{padding:0;position:relative}.guide-mobile-index-bar{display:block;position:sticky;top:0;z-index:10004;height:0;overflow:visible}.guide-mobile-index-toggle{display:inline-flex;position:relative;top:10px;left:12px;align-items:center;gap:8px;min-height:36px;padding:8px 12px;border:1px solid var(--g-line);border-radius:999px;background:var(--g-paper);color:var(--g-ink);box-shadow:0 5px 18px rgba(0,0,0,.12);font:700 10px var(--g-head);letter-spacing:.2px;cursor:pointer}
  .guide-mobile-index-backdrop{display:none;position:fixed;inset:0;z-index:10001;border:0;padding:0;background:rgba(18,22,19,.42);cursor:pointer}.guide-site.guide-index-open .guide-mobile-index-backdrop{display:block}.guide-site.guide-index-open .guide-mobile-index-toggle{visibility:hidden}
  .guide-site .guide-layout-body{display:block;min-height:0}.guide-site .guide-index{position:fixed!important;top:0!important;right:auto!important;bottom:0!important;left:0!important;width:min(84vw,310px)!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:22px 17px 28px!important;overflow-y:auto!important;overflow-x:hidden!important;background:var(--g-paper)!important;border:0!important;border-right:1px solid var(--g-line)!important;border-radius:0 14px 14px 0!important;box-shadow:14px 0 38px rgba(0,0,0,.18)!important;z-index:10002!important;transform:translateX(-105%);visibility:hidden;transition:transform .22s ease,visibility .22s ease;display:block!important}
  .guide-site.guide-index-open .guide-index{transform:translateX(0);visibility:visible}.guide-index-head{padding-bottom:14px;margin-bottom:12px;border-bottom:1px solid var(--g-line)}.guide-site .guide-index h2{margin:0;font-size:11px}.guide-index-close{display:grid;place-items:center;flex:0 0 30px;width:30px;height:30px;border:1px solid var(--g-line);border-radius:50%;background:transparent;color:var(--g-ink);font-size:19px;line-height:1;cursor:pointer}.guide-site .guide-index a{padding:11px 7px;margin:0;border-bottom:1px solid var(--g-line);font-size:14px}.guide-site .guide-chapters{width:100%;max-width:none;padding:3.1rem 1.2rem 4rem}.guide-site .guide-site-header{margin-bottom:2rem}.guide-site .guide-site-header h1{font-size:clamp(27px,8vw,35px)}.guide-site.guide-layout-cards .guide-chapter-grid{display:block}.guide-site.guide-layout-cards .guide-chapter{margin-bottom:18px}
  .guide-site .guide-chapter{scroll-margin-top:58px}.guide-site .guide-explore-overlay{padding:12px;align-items:center}.guide-site .guide-explore-window,.guide-site .guide-explore-window.window-narrow,.guide-site .guide-explore-window.window-standard,.guide-site .guide-explore-window.window-wide{width:min(90vw,420px)!important;height:auto;aspect-ratio:3/4;max-height:82dvh;min-height:0;overflow:auto;padding:clamp(15px,4.5vw,22px);border-radius:12px}.guide-site .guide-explore-head h3{font-size:clamp(19px,5vw,24px)}
 }
 `;
}
function renderGuideBlock(block,inModal=false){
 const id=esc(block.id);
 if(block.type==='paragraph')return `<div class="guide-content-block guide-paragraph-card"><p class="guide-paragraph measure-${esc(guidedState.styles.paragraphWidth||'full')}">${esc(block.text||'')}</p></div>`;
 if(block.type==='image')return `<figure class="guide-content-block guide-image img-width-${esc(guidedState.styles.imageWidth||'full')} img-align-${esc(guidedState.styles.imageAlign||'center')}">${block.src?`<img src="${esc(block.src)}" alt="${esc(block.alt||'')}">`:'<div style="padding:38px;border:1px dashed var(--g-line);color:var(--g-muted);text-align:center;font:11px Inter,Arial,sans-serif">Image placeholder</div>'}${block.caption?`<figcaption>${esc(block.caption)}</figcaption>`:''}</figure>`;
 if(block.type==='list'){const tag=block.ordered?'ol':'ul';return `<div class="guide-content-block"><${tag} class="guide-list list-${esc(guidedState.styles.listStyle||'standard')}">${(block.items||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</${tag}></div>`}
 if(block.type==='quote')return `<blockquote class="guide-content-block guide-quote quote-${esc(guidedState.styles.quoteStyle)}">“${esc(block.text||'')}”${block.attribution?`<cite>${esc(block.attribution)}</cite>`:''}</blockquote>`;
 if(block.type==='mcq')return `<div class="guide-content-block guide-mcq mcq-${esc(guidedState.styles.mcqStyle)} mcq-width-${esc(guidedState.styles.mcqWidth||'full')}" data-mcq-id="${id}"><div class="guide-mcq-question">${esc(block.question||'Question')}</div><div class="guide-mcq-choices">${(block.options||[]).map((o,i)=>`<button type="button" class="guide-mcq-choice" data-mcq-answer data-option-index="${i}" data-feedback="${esc(o.feedback||'Review the concept and try again.')}" data-correct="${Number(block.correctIndex)===i?'true':'false'}">${esc(o.text||'Option '+String.fromCharCode(65+i))}</button>`).join('')}</div><div class="guide-mcq-feedback" role="status" hidden></div></div>`;
 if(block.type==='explore'&&!inModal){const children=(block.blocks||[]).map(b=>renderGuideBlock(b,true)).join('');const copy=ensureGuideText(guidedState.copy);return `<div class="guide-content-block"><button type="button" class="guide-explore-trigger" data-explore-open="${id}">${esc(copy.exploreTrigger)} ↗</button><div class="guide-explore-overlay" id="guide-explore-${id}" data-explore-overlay hidden><div class="guide-explore-window ${guidedState.styles.modalStyle==='plain'?'clean':'paper'} window-${esc(guidedState.styles.modalWidth||'standard')}"><div class="guide-explore-head"><h3>${esc(block.title||'Explore further')}</h3><button type="button" class="guide-explore-close" data-explore-close aria-label="Close">×</button></div><div>${children||`<p class="guide-paragraph">${esc(copy.exploreEmpty)}</p>`}</div></div></div></div>`}
 return '';
}
function renderGuideSite(){
 if(!guidedState)return '';
 const st=guidedState.styles;const copy=ensureGuideText(guidedState.copy);
 const chapters=guidedState.sections.map((section,i)=>`<section class="guide-chapter" id="guide-section-${esc(section.id)}"><header class="guide-chapter-header"><span class="guide-chapter-no">${String(i+1).padStart(2,'0')}</span><h2>${esc(section.title||'Untitled section')}</h2></header>${(section.blocks||[]).map(b=>renderGuideBlock(b,false)).join('')}</section>`).join('');
 const nav=guidedState.sections.map((section,i)=>`<a href="#guide-section-${esc(section.id)}" data-guide-nav="guide-section-${esc(section.id)}"><span>${String(i+1).padStart(2,'0')}</span>${esc(section.title||'Untitled section')}</a>`).join('');
 return `<div class="guide-site guide-layout-${esc(st.layout)} treatment-${esc(st.sectionTreatment)} image-${esc(st.imageTreatment)}" style="--g-bg:${st.bg};--g-paper:${st.paper};--g-bg-finish:${surfaceOverlay(st.bgFinish||'matte')||'none'};--g-paper-finish:${surfaceOverlay(st.paperFinish||'matte')||'none'};--g-ink:${st.ink};--g-muted:${st.muted};--g-accent:${st.accent};--g-line:${st.line};--g-body:${guideFontCSS(st.bodyFont)};--g-head:${guideFontCSS(st.headingFont)};--g-width:${st.contentWidth}px;--g-index:${st.indexWidth}px;--g-gap:${st.sectionSpacing}px;--g-font-size:${st.bodySize}px;--g-line-height:${st.lineHeight};--g-radius:${st.radius}px"><div class="guide-site-inner"><div class="guide-mobile-index-bar"><button class="guide-mobile-index-toggle" type="button" data-guide-index-toggle aria-expanded="false" aria-controls="guide-chapter-index">☷ <span>${esc(copy.mobileIndexLabel)}</span></button></div><button class="guide-mobile-index-backdrop" type="button" data-guide-index-close aria-label="Close chapter index"></button><div class="guide-layout-body"><nav class="guide-index" id="guide-chapter-index" aria-label="${esc(copy.indexHeading)}"><div class="guide-index-head"><h2>${esc(copy.indexHeading)}</h2><button class="guide-index-close" type="button" data-guide-index-close aria-label="Close chapter index">×</button></div>${nav}</nav><main class="guide-chapters"><header class="guide-site-header"><div class="guide-site-eyebrow">${esc(copy.pageEyebrow)}</div><h1>${esc(guidedState.pageTitle||'Untitled walkthrough')}</h1><p>${esc(guidedState.subtitle||'')}</p></header><div class="guide-chapter-grid">${chapters}</div></main></div><footer class="guide-site-footer">${esc(copy.footerText)}</footer></div></div>`;
}
function renderGuidedTester(){
 if(!guidedState)return;
 const frame=$('#guideTesterFrame');frame.classList.toggle('mobile-frame',guideTesterDevice==='mobile');frame.style.width=guideTesterDevice==='mobile'?'390px':'100%';frame.style.maxWidth=guideTesterDevice==='mobile'?'390px':'1440px';
 $('#guidePreview').innerHTML=renderGuideSite();
 $$('[data-guide-device]').forEach(b=>b.classList.toggle('active',b.dataset.guideDevice===guideTesterDevice));
}
function addGuideBlock(type,parentId=''){
 const section=guideSelectedSection();if(!section)return;
 const target=parentId?guideBlockById(section.blocks,parentId):section;
 if(parentId){const parent=guideBlockById(section.blocks,parentId);if(!parent||parent.type!=='explore')return;parent.blocks=parent.blocks||[];parent.blocks.push(makeGuidedBlock(type))}
 else{section.blocks=section.blocks||[];section.blocks.push(makeGuidedBlock(type))}
 markGuidedChanged();renderGuidedForm();
}
function removeGuideBlock(id,parentId=''){
 const section=guideSelectedSection();if(!section)return;const arr=parentId?(guideBlockById(section.blocks,parentId)?.blocks||[]):section.blocks;const i=arr.findIndex(b=>b.id===id);if(i>=0){arr.splice(i,1);markGuidedChanged();renderGuidedForm()}
}
function moveGuideBlock(id,parentId,dir){
 const section=guideSelectedSection();if(!section)return;const arr=parentId?(guideBlockById(section.blocks,parentId)?.blocks||[]):section.blocks;const i=arr.findIndex(b=>b.id===id),n=i+(dir==='up'?-1:1);if(i<0||n<0||n>=arr.length)return;[arr[i],arr[n]]=[arr[n],arr[i]];markGuidedChanged();renderGuidedForm();
}
function removeGuideSection(id){
 if(!guidedState||guidedState.sections.length<=1){notify('A guided page needs at least one chapter section');return}
 const section=guidedState.sections.find(s=>s.id===id);if(!section)return;
 if(!window.confirm(`Remove “${section.title||'Untitled section'}” and all its content?`))return;
 const index=guidedState.sections.findIndex(s=>s.id===id);guidedState.sections.splice(index,1);
 if(guideSelectedSectionId===id)guideSelectedSectionId=guidedState.sections[Math.min(index,guidedState.sections.length-1)].id;
 markGuidedChanged();renderGuidedForm();
}
function changeGuideSection(id,dir){const i=guidedState.sections.findIndex(s=>s.id===id),n=i+(dir==='up'?-1:1);if(i<0||n<0||n>=guidedState.sections.length)return;[guidedState.sections[i],guidedState.sections[n]]=[guidedState.sections[n],guidedState.sections[i]];markGuidedChanged();renderGuidedForm()}
function bindGuidedStudio(){
 $('#guidedTopControls').addEventListener('click',e=>{const view=e.target.closest('[data-guided-view]');if(view){setGuidedView(view.dataset.guidedView);return}});
 $('#guidedSaveBtn').onclick=()=>saveGuidedProject();
 $('#guidedExitBtn').onclick=()=>transitionAway(showWelcome);
 $('#guidedExportBtn').onclick=exportGuidedHTML;
 $('#guidedSaveTemplateBtn').onclick=()=>{$('#guidedTemplateSaveName').value=(guidedState?.templateName||'Chapter Walkthrough')+' · Custom';$('#guidedTemplateSaveDialog').hidden=false;$('#guidedTemplateSaveName').focus()};
 $('#guidedTemplateSaveCancel').onclick=()=>$('#guidedTemplateSaveDialog').hidden=true;
 $('#guidedTemplateSaveConfirm').onclick=saveCurrentAsGuidedTemplate;
 $('#guidedTemplateSaveName').addEventListener('keydown',e=>{if(e.key==='Enter')saveCurrentAsGuidedTemplate();if(e.key==='Escape')$('#guidedTemplateSaveDialog').hidden=true});
 $('#guideAddSection').onclick=()=>{const section=newGuideSection('New chapter section');guidedState.sections.push(section);guideSelectedSectionId=section.id;markGuidedChanged();renderGuidedForm()};
 $('#guideNextSection').onclick=()=>{const i=guidedState.sections.findIndex(s=>s.id===guideSelectedSectionId);if(i>=0&&i<guidedState.sections.length-1){guideSelectedSectionId=guidedState.sections[i+1].id;renderGuidedForm()}};
 $('#guidePageTitle').addEventListener('input',e=>{guidedState.pageTitle=e.target.value;$('#projectName').value=e.target.value;markGuidedChanged()});
 $('#guideSubtitle').addEventListener('input',e=>{guidedState.subtitle=e.target.value;markGuidedChanged()});
 $('#projectName').addEventListener('input',e=>{if(sessionKind==='guided'&&guidedState){guidedState.name=e.target.value;markGuidedChanged()}});
 $('#guidedStudio').addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.guideSectionField==='title'){
   const section=guideSelectedSection();if(section){section.title=el.value;const active=$('#guideSectionList .guide-section-row.active .guide-section-title');if(active)active.textContent=el.value;markGuidedChanged()}
  }
  if(el.dataset.guideBlockId&&el.dataset.guideField){const block=guideBlockById(guideSelectedSection()?.blocks,el.dataset.guideBlockId);if(!block)return;const key=el.dataset.guideField;let value=el.value;if(key==='ordered')value=el.checked;if(key==='items')value=value.split('\n');if(key==='correctIndex')value=Number(value);block[key]=value;markGuidedChanged()}
  if(el.dataset.guideBlockId&&el.dataset.guideOptionIndex!==undefined){const block=guideBlockById(guideSelectedSection()?.blocks,el.dataset.guideBlockId);const oi=Number(el.dataset.guideOptionIndex),key=el.dataset.guideOptionField;if(block?.options?.[oi]&&key){block.options[oi][key]=el.value;markGuidedChanged()}}
  if(el.dataset.guidePageField==='pageTitle'){guidedState.pageTitle=el.value;markGuidedChanged()}
  if(el.dataset.guidePageField==='subtitle'){guidedState.subtitle=el.value;markGuidedChanged()}
  if(el.dataset.guideCopyField){guidedState.copy=ensureGuideText(guidedState.copy);guidedState.copy[el.dataset.guideCopyField]=el.value;markGuidedChanged()}
  if(el.dataset.styleField){const value=el.hasAttribute('data-color-code')?normaliseHexColor(el.value):el.value;if(el.hasAttribute('data-color-code')&&!value){updateColorSwatch(el);return;}styleGuideField(el.dataset.styleField,value);const out=$(`[data-style-output="${el.dataset.styleField}"]`);if(out)out.textContent=el.dataset.styleField==='lineHeight'?Number(value).toFixed(2):value+(['contentWidth','indexWidth','sectionSpacing','bodySize','radius'].includes(el.dataset.styleField)?' px':'')}
 });
 $('#guidedStudio').addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.guideImageFile){const block=guideBlockById(guideSelectedSection()?.blocks,el.dataset.guideImageFile),file=el.files?.[0];if(!block||!file)return;if(!file.type.startsWith('image/')||file.size>9*1024*1024){notify('Choose an image smaller than 9 MB');el.value='';return}const reader=new FileReader();reader.onload=()=>{block.src=reader.result;markGuidedChanged();renderGuidedForm()};reader.readAsDataURL(file)}
  if(el.dataset.styleField){const value=el.hasAttribute('data-color-code')?normaliseHexColor(el.value):el.value;if(el.hasAttribute('data-color-code')&&!value){updateColorSwatch(el);return;}if(el.hasAttribute('data-color-code'))el.value=value;styleGuideField(el.dataset.styleField,value)}
 });
 $('#guidedStudio').addEventListener('click',e=>{
  const pick=e.target.closest('[data-guide-select-section]');if(pick){guideSelectedSectionId=pick.dataset.guideSelectSection;renderGuidedForm();return}
  const deleteSection=e.target.closest('[data-guide-section-delete]');if(deleteSection){removeGuideSection(deleteSection.dataset.guideSectionDelete);return}
  const sm=e.target.closest('[data-guide-section-move]');if(sm){changeGuideSection(sm.dataset.guideSectionId,sm.dataset.guideSectionMove);return}
  const add=e.target.closest('[data-guide-add-block]');if(add){addGuideBlock(add.dataset.guideAddBlock,add.dataset.guideParent||'');return}
  const del=e.target.closest('[data-guide-delete-block]');if(del){removeGuideBlock(del.dataset.guideDeleteBlock,del.dataset.guideParent||'');return}
  const move=e.target.closest('[data-guide-move-block]');if(move){moveGuideBlock(move.dataset.guideBlockId,move.dataset.guideParent||'',move.dataset.guideMoveBlock);return}
  const addOption=e.target.closest('[data-guide-add-option]');if(addOption){const block=guideBlockById(guideSelectedSection()?.blocks,addOption.dataset.guideAddOption);if(block&&block.options.length<6){block.options.push({text:'New choice',feedback:'Add feedback for this choice.'});markGuidedChanged();renderGuidedForm()}return}
  const removeOption=e.target.closest('[data-guide-delete-option]');if(removeOption){const block=guideBlockById(guideSelectedSection()?.blocks,removeOption.dataset.guideDeleteOption),i=Number(removeOption.dataset.guideOptionIndex);if(block&&block.options.length>2){block.options.splice(i,1);if(block.correctIndex>=block.options.length)block.correctIndex=0;markGuidedChanged();renderGuidedForm()}return}
  const styleTab=e.target.closest('[data-style-tab]');if(styleTab){$$('[data-style-tab]').forEach(b=>b.classList.toggle('active',b===styleTab));$$('[data-style-panel]').forEach(p=>p.hidden=p.dataset.stylePanel!==styleTab.dataset.styleTab);return}
  const layout=e.target.closest('[data-style-layout]');if(layout){guidedState.styles.layout=layout.dataset.styleLayout;markGuidedChanged();renderGuidedStyleEditor();return}
  const palette=e.target.closest('[data-style-palette]');if(palette){applyGuidePalette(palette.dataset.stylePalette);markGuidedChanged();renderGuidedStyleEditor();return}
  const type=e.target.closest('[data-style-type]');if(type){const pair=GUIDE_TYPE_PAIRS[type.dataset.styleType];guidedState.styles.typePair=type.dataset.styleType;guidedState.styles.headingFont=pair.heading;guidedState.styles.bodyFont=pair.body;markGuidedChanged();renderGuidedStyleEditor();return}
  const choice=e.target.closest('[data-style-choice]');if(choice){const [key,value]=choice.dataset.styleChoice.split(':');guidedState.styles[key]=value;markGuidedChanged();renderGuidedStyleEditor();return}
 });
 $('#guideTesterStage').addEventListener('click',e=>{
  const site=e.target.closest('.guide-site');
  const indexToggle=e.target.closest('[data-guide-index-toggle]');if(indexToggle&&site){const open=!site.classList.contains('guide-index-open');site.classList.toggle('guide-index-open',open);indexToggle.setAttribute('aria-expanded',String(open));return}
  const indexClose=e.target.closest('[data-guide-index-close]');if(indexClose&&site){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false');return}
  const nav=e.target.closest('[data-guide-nav]');if(nav){if(site){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false')}const target=document.getElementById(nav.dataset.guideNav);if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'})}return}
  if(site?.classList.contains('guide-index-open')&&!e.target.closest('.guide-index')&&!e.target.closest('[data-guide-index-toggle]')){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false')}
  const open=e.target.closest('[data-explore-open]');if(open){const modal=document.getElementById('guide-explore-'+open.dataset.exploreOpen);if(modal)modal.hidden=false;return}
  const close=e.target.closest('[data-explore-close]');if(close){const modal=close.closest('[data-explore-overlay]');if(modal)modal.hidden=true;return}
  const answer=e.target.closest('[data-mcq-answer]');if(answer){const block=answer.closest('[data-mcq-id]'),feedback=block?.querySelector('.guide-mcq-feedback');if(feedback){feedback.hidden=false;feedback.textContent=answer.dataset.feedback||'Consider the explanation and try again.';block.querySelectorAll('[data-mcq-answer]').forEach(b=>b.style.outline='none');answer.style.outline='2px solid var(--g-accent)';}return}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const site=$('#guidePreview .guide-site.guide-index-open');if(site){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false')}}});
 $$('[data-guide-device]').forEach(b=>b.onclick=()=>{guideTesterDevice=b.dataset.guideDevice;renderGuidedTester()});
}
function exportGuidedHTML(){
 if(!guidedState)return;
 const html=renderGuideSite();const css=guideSiteCSS(guidedState.styles);
 const script=`document.addEventListener('click',e=>{const site=e.target.closest('.guide-site');const toggle=e.target.closest('[data-guide-index-toggle]');if(toggle&&site){const open=!site.classList.contains('guide-index-open');site.classList.toggle('guide-index-open',open);toggle.setAttribute('aria-expanded',String(open));return}const closeIndex=e.target.closest('[data-guide-index-close]');if(closeIndex&&site){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false');return}const o=e.target.closest('[data-explore-open]');if(o){const m=document.getElementById('guide-explore-'+o.dataset.exploreOpen);if(m)m.hidden=false}const c=e.target.closest('[data-explore-close]');if(c){const m=c.closest('[data-explore-overlay]');if(m)m.hidden=true}const n=e.target.closest('[data-guide-nav]');if(n){if(site){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false')}const t=document.getElementById(n.dataset.guideNav);if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'})}}if(site?.classList.contains('guide-index-open')&&!e.target.closest('.guide-index')&&!e.target.closest('[data-guide-index-toggle]')){site.classList.remove('guide-index-open');site.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false')}const a=e.target.closest('[data-mcq-answer]');if(a){const p=a.closest('[data-mcq-id]'),f=p&&p.querySelector('.guide-mcq-feedback');if(f){f.hidden=false;f.textContent=a.dataset.feedback||'Review the concept and try again.';p.querySelectorAll('[data-mcq-answer]').forEach(b=>b.style.outline='none');a.style.outline='2px solid var(--g-accent)'}}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.guide-site.guide-index-open').forEach(s=>{s.classList.remove('guide-index-open');s.querySelector('[data-guide-index-toggle]')?.setAttribute('aria-expanded','false')});document.querySelectorAll('.guide-explore-overlay:not([hidden])').forEach(m=>m.hidden=true)}});`;
 const full=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(guidedState.pageTitle||'Chapter Walkthrough')}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500;600&family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=EB+Garamond:wght@400;500;600;700&family=Fraunces:wght@400;500;600;700&family=Forum&family=Inter:wght@400;500;600;700&family=Lato:wght@400;700&family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&family=Marcellus&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Prata&family=Source+Sans+3:wght@400;600;700&family=Vollkorn:wght@400;500;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0}${css}

/* Pagecraft visual refinement: legible controls, warm editorial light mode, expressive display typography. */
:root{
  --pc-font-ui:Inter,"Playfair Display",Arial,sans-serif;
  --pc-font-display:'Playfair Display','Playfair Display',Georgia,serif;
  --pc-font-signature:'Cormorant Garamond','Cormorant Garamond','Playfair Display',serif;
  --pc-font-blackletter:'Cinzel','Playfair Display',serif;
  font-family:var(--pc-font-ui);
}
/* The light theme is intentionally warm, layered and high-contrast rather than flat white. */
html[data-theme="light"]{
  --pc-light-bg:#e9e5dc;
  --pc-light-panel:#fffdf8;
  --pc-light-rail:#f1eee6;
  --pc-light-line:#d6cfc1;
  --pc-light-text:#293630;
  --pc-light-muted:#65746c;
  --ink:#293630;
  --muted:#65746c;
  --line:#d6cfc1;
  --panel:#fffdf8;
  --soft:#f2eee5;
  --accent:#116466;
  --accent-soft:#e2eeea;
  --shadow:0 14px 36px rgba(48,55,47,.12);
}
body:not(.dark-theme){
  background:linear-gradient(135deg,#e9e5dc 0%,#f3f0e8 48%,#e5ece7 100%)!important;
  color:#293630!important;
  font-size:14px;
}
body:not(.dark-theme) .topbar,
body:not(.dark-theme) .side,
body:not(.dark-theme) .bottom-status,
body:not(.dark-theme) .panel,
body:not(.dark-theme) .modal-card,
body:not(.dark-theme) .dialog{
  background:#fffdf8!important;
  color:#293630!important;
  border-color:#d6cfc1!important;
}
body:not(.dark-theme) .left,
body:not(.dark-theme) .right{background:linear-gradient(180deg,#f5f2eb,#eeece4)!important}
body:not(.dark-theme) .canvas-area{background:linear-gradient(145deg,#e5e2d9,#e8eee9)!important}
body:not(.dark-theme) .canvas-toolbar{color:#65746c!important}
body:not(.dark-theme) .canvas-toolbar strong,
body:not(.dark-theme) .right-head h2,
body:not(.dark-theme) .group-head{color:#293630!important}
body:not(.dark-theme) .element-card,
body:not(.dark-theme) .field input,
body:not(.dark-theme) .field textarea,
body:not(.dark-theme) .field select,
body:not(.dark-theme) .scope-box,
body:not(.dark-theme) .hint{
  background:#fffdf8!important;color:#293630!important;border-color:#d6cfc1!important;
}
body:not(.dark-theme) .element-card:hover{background:#edf4ef!important;border-color:#8eb7a9!important}
body:not(.dark-theme) .element-card small,
body:not(.dark-theme) .field label,
body:not(.dark-theme) .right-head p,
body:not(.dark-theme) .panel-kicker{color:#65746c!important}
body:not(.dark-theme) .tool-btn,
body:not(.dark-theme) .device-btn{color:#3c6258!important}
body:not(.dark-theme) .tool-btn:hover,
body:not(.dark-theme) .device-btn:hover{background:#e8f0eb!important}
body:not(.dark-theme) .tool-btn.primary{background:#116466!important;color:#fff!important}
body:not(.dark-theme) .top-middle{background:#e8eee9!important;border-color:#d2ded7!important}
body:not(.dark-theme) .device-btn.active{background:#fffdf8!important;color:#116466!important}
body:not(.dark-theme) .bottom-status{background:#f5f2eb!important;color:#65746c!important}
body:not(.dark-theme) .wizard-choice,
body:not(.dark-theme) .save-option,
body:not(.dark-theme) .choice-template,
body:not(.dark-theme) .data-choice-grid button{box-shadow:0 5px 16px rgba(48,55,47,.06)!important}

/* Increase small interface typography while keeping metadata visually secondary. */
body{font-size:14px}
.panel-kicker{font-size:11px!important;letter-spacing:1.2px}
.section-title,.right-head h2{font-size:14px!important}
.element-card strong{font-size:13px!important}
.element-card small{font-size:11px!important;line-height:1.4}
.tool-btn,.device-btn{font-size:12px!important}
.field label,.scope-box label{font-size:11px!important}
.field input[type=text],.field input[type=url],.field input[type=number],.field input[type=password],.field textarea,.field select,.scope-box select{font-size:12px!important}
.group-head{font-size:12px!important}
.layer-select{font-size:12px!important}
.layer-mini{font-size:11px!important}
.hint{font-size:11px!important;line-height:1.6}
.bottom-status{font-size:10px!important}
.canvas-toolbar{font-size:11px!important}
.status-left,.status-right{font-size:10px!important}
/* Three-font character: signature for the wordmark, Playfair Display for editorial headings,
   Cinzel only for restrained ornamental markers. Body and controls stay highly legible. */
.brand-name{font-family:var(--pc-font-signature)!important;font-size:24px!important;font-weight:400!important;letter-spacing:.01em!important}
.brand-sub{font-size:10px!important;letter-spacing:1.5px!important}
.brand-mark{font-family:var(--pc-font-blackletter)!important;font-size:20px!important}
.welcome-title,.wizard-title,.guide-studio-title,.guide-form-title,.guide-tester-toolbar h1,
.modal-title,.template-heading,.library-heading{font-family:var(--pc-font-display)!important;font-weight:500!important;letter-spacing:0!important}
.guide-section-number,.guide-index-number,.chapter-number,.section-number,.step-number{font-family:var(--pc-font-blackletter)!important}
.guide-section-title,.guide-form-heading,.guide-tester-toolbar h1{font-family:var(--pc-font-display)!important}
/* Preserve readable text in content areas and all form controls. */
input,select,textarea,button{font-family:var(--pc-font-ui)}

</style></head><body>${html}<script>${script}<\/script></body></html>`;
 download((guidedState.pageTitle||'chapter-walkthrough').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html',full,'text/html');
}
function saveCurrentAsGuidedTemplate(){
 if(!guidedState)return;
 const input=$('#guidedTemplateSaveName');const name=(input?.value||'').trim();
 if(!name){input?.focus();return}
 const now=Date.now();
 const template={id:uid(),name,description:'A reusable chapter walkthrough with a curated layout and editable visual system.',kind:'guided',templateType:'chapter-walkthrough-custom',defaultProjectTitle:guidedState.pageTitle||name,subtitle:guidedState.subtitle||'',copy:clone(ensureGuideText(guidedState.copy)),sections:guidedState.sections.map(s=>({id:uid(),title:s.title||'Untitled section',blocks:[] })),styles:clone(guidedState.styles),createdAt:now,updatedAt:now};
 const templates=getGuidedTemplates();templates.unshift(template);
 if(writeLocalArray(GUIDED_TEMPLATES_KEY,templates)){$('#guidedTemplateSaveDialog').hidden=true;notify('Express Mode template saved to your library')}
}

function bootEnhancedWorkspace(){
 currentBrand='pagecraft';
 try{localStorage.setItem(BRAND_KEY,'pagecraft')}catch{}
 applyBranding();getGuidedTemplates();bindGuidedStudio();
 $('#guidedThemeBtn').onclick=()=>applyTheme(currentTheme==='dark'?'light':'dark',true);
 $('#welcomeThemeBtn').onclick=()=>applyTheme(currentTheme==='dark'?'light':'dark',true);
 $('#welcomeBackBtn').onclick=()=>{$('#welcomeDetail').hidden=true;$('#welcomeHomePanel').hidden=false};
 $('#welcomeScreen').addEventListener('click',e=>{
  const action=e.target.closest('[data-welcome-action]');if(action){showWelcomeDetail(action.dataset.welcomeAction);return}
  if(e.target.id==='welcomeCreateBlank'){const input=$('#welcomeProjectName');void startCanvasProject(input.value);return}
  const project=e.target.closest('[data-open-kind]');if(project){const k=project.dataset.openKind,id=project.dataset.openId;transitionAway(()=>k==='guided'?openGuidedProject(id):openCanvasProject(id));return}
  const template=e.target.closest('[data-use-page-template]');if(template){const name=$('#welcomeTemplateName')?.value||'';transitionAway(()=>openPageTemplate(template.dataset.usePageTemplate,name));return}
  const guided=e.target.closest('[data-start-guided-template]');if(guided){const title=$(`[data-guided-title="${guided.dataset.startGuidedTemplate}"]`)?.value||'';transitionAway(()=>startGuidedFromLibrary(guided.dataset.startGuidedTemplate,title));return}
 });
 $('#welcomeScreen').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='welcomeProjectName')$('#welcomeCreateBlank')?.click()});
 $('#openBtn').onclick=()=>transitionAway(showWelcome);
 $('#saveBtn').onclick=()=>{if(sessionKind==='guided')saveGuidedProject();else openSaveOptions()};
 $('#newProjectBtn').onclick=()=>transitionAway(()=>showWelcomeDetail('new'));
 $('#openSavedProjects').onclick=()=>{$('#openOptionsModal').classList.remove('show');showWelcomeDetail('projects');$('#welcomeScreen').classList.add('show')};
 $('#openSavedTemplates').onclick=()=>{$('#openOptionsModal').classList.remove('show');showWelcomeDetail('templates');$('#welcomeScreen').classList.add('show')};
 $('#saveTemplateOption').onclick=()=>{$('#saveOptionsModal').classList.remove('show');openTemplates()};
 window.addEventListener('beforeunload',()=>{if(sessionStarted&&!saved)void saveActiveProject(true)});
 document.body.classList.remove('guided-studio-mode');showWelcome();
}


/* Layer system is intentionally kept inside the application closure so it can
   access the editor state and existing rendering/action functions. */
/* Pagecraft Tool · Layer architecture and guided workbench prototype */
function pcLayerFor(el){
  if(el?.layer) return el.layer;
  if(el?.type==='decoration') return 'decorative';
  if(el?.type==='plate') return 'plates';
  return 'content';
}
function pcLayerRank(el){return ({decorative:10,plates:20,content:30})[pcLayerFor(el)]||30;}
function pcEnsureLayerModel(){
  if(!state.layers)state.layers={background:{visible:true},decorative:{visible:true},plates:{visible:true},content:{visible:true}};
  ['background','decorative','plates','content'].forEach(k=>{state.layers[k]=state.layers[k]||{visible:true};if(typeof state.layers[k].visible!=='boolean')state.layers[k].visible=true});
  (state.elements||[]).forEach(el=>{el.layer=pcLayerFor(el);el.hidden=el.hidden||{desktop:false,mobile:false}});
}
function renderDecorationSVG(el){
  const d=el.decoration||{},variant=d.variant||'fine-weave',color=d.color||el.style?.color||'#b18b58',opacity=Math.max(0,Math.min(1,Number(d.opacity??el.style?.opacity??.28))),id='pcdec-'+String(el.id||'ornament').replace(/[^a-z0-9_-]/gi,'');
  if(variant==='ink-strokes')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-linecap="round" opacity="${opacity}"><path d="M-20 180 C85 20 190 260 300 110 S510 20 630 110" stroke-width="${Number(d.lineWidth)||3}"/><path d="M-30 220 C90 80 190 300 330 150 S500 70 640 180" stroke-width="${Math.max(1,(Number(d.lineWidth)||3)*.65)}"/><path d="M-10 130 C90 15 190 190 280 75 S500 0 630 70" stroke-width="1.2"/></g></svg>`;
  if(variant==='corner-lines')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${Number(d.lineWidth)||2}" opacity="${opacity}" stroke-linecap="round"><path d="M8 110 V8 H150 M8 72 V38 H110 M8 34 V8 H50 M450 8 H592 V110 M490 8 V70 H592 M550 8 H592 V50"/><path d="M8 210 V252 H150 M8 230 H90 M450 252 H592 V210"/></g></svg>`;
  if(variant==='botanical-corners')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${Number(d.lineWidth)||1.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"><path d="M10 250 C18 190 60 150 102 123 C135 102 157 70 170 12 M16 222 C55 217 78 193 90 164 M48 181 C34 152 39 129 67 112 M79 152 C110 154 132 137 138 109 M119 105 C112 75 126 52 153 45 M590 250 C582 190 540 150 498 123 C465 102 443 70 430 12 M584 222 C545 217 522 193 510 164 M552 181 C566 152 561 129 533 112 M521 152 C490 154 468 137 462 109 M481 105 C488 75 474 52 447 45"/><g fill="${color}" stroke="none"><ellipse cx="67" cy="112" rx="6" ry="14" transform="rotate(-38 67 112)"/><ellipse cx="90" cy="164" rx="6" ry="14" transform="rotate(38 90 164)"/><ellipse cx="138" cy="109" rx="6" ry="14" transform="rotate(42 138 109)"/><ellipse cx="533" cy="112" rx="6" ry="14" transform="rotate(38 533 112)"/><ellipse cx="510" cy="164" rx="6" ry="14" transform="rotate(-38 510 164)"/><ellipse cx="462" cy="109" rx="6" ry="14" transform="rotate(-42 462 109)"/></g></g></svg>`;
  if(variant==='sunburst')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${Number(d.lineWidth)||1.5}" opacity="${opacity}" stroke-linecap="round"><circle cx="300" cy="-3" r="54"/><circle cx="300" cy="-3" r="76"/><path d="M300 -3V92 M260 8L231 67 M340 8L369 67 M225 29L190 81 M375 29L410 81 M190 65L151 101 M410 65L449 101"/></g></svg>`;
  if(variant==='geometric-grid')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${Number(d.lineWidth)||1.2}" opacity="${opacity}"><path d="M0 40H600 M0 88H600 M0 136H600 M0 184H600 M0 232H600 M60 0V260 M120 0V260 M180 0V260 M240 0V260 M300 0V260 M360 0V260 M420 0V260 M480 0V260 M540 0V260"/><circle cx="300" cy="136" r="60"/><circle cx="300" cy="136" r="32"/></g></svg>`;
  if(variant==='constellation')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${Math.max(.7,Number(d.lineWidth)||1.2)}" opacity="${opacity}"><path d="M42 190L120 82L204 144L290 48L372 112L478 55L555 166 M120 82L132 225L204 144L270 220L372 112L432 214L555 166"/><g fill="${color}" stroke="none"><circle cx="42" cy="190" r="4"/><circle cx="120" cy="82" r="5"/><circle cx="204" cy="144" r="4"/><circle cx="290" cy="48" r="5"/><circle cx="372" cy="112" r="4"/><circle cx="478" cy="55" r="5"/><circle cx="555" cy="166" r="4"/><circle cx="132" cy="225" r="3"/><circle cx="270" cy="220" r="3"/><circle cx="432" cy="214" r="3"/></g></g></svg>`;
  if(variant==='art-nouveau')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${Number(d.lineWidth)||1.5}" opacity="${opacity}" stroke-linecap="round"><path d="M15 248 C15 120 105 130 90 42 C80 -6 155 0 162 52 C166 88 134 99 122 74 C115 58 128 45 140 55 M585 248 C585 120 495 130 510 42 C520 -6 445 0 438 52 C434 88 466 99 478 74 C485 58 472 45 460 55 M90 42 C180 58 218 18 300 20 C382 18 420 58 510 42"/><path d="M165 180 C205 140 245 150 300 198 C355 150 395 140 435 180 M245 198 C262 176 280 170 300 170 C320 170 338 176 355 198"/></g></svg>`;
  if(variant==='stipple')return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="${color}"/><circle cx="12" cy="12" r=".8" fill="${color}"/></pattern></defs><rect width="600" height="260" fill="url(#${id})" opacity="${opacity}"/></svg>`;
  return `<svg viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="${id}" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 0L32 32M-8 8L8 -8M24 40L40 24M0 32L32 0" stroke="${color}" stroke-width="${Math.max(.6,Number(d.lineWidth)||1.2)}" fill="none"/></pattern></defs><rect width="600" height="260" fill="url(#${id})" opacity="${opacity}"/></svg>`;
}
function renderLayers(){
  const list=document.getElementById('pageLayerList');if(!list)return;
  pcEnsureLayerModel();
  const defs=[
    {key:'background',label:'Background',symbol:'◒',elements:[]},
    {key:'decorative',label:'Decorative',symbol:'⌁',elements:state.elements.filter(e=>pcLayerFor(e)==='decorative')},
    {key:'plates',label:'Plates',symbol:'▱',elements:state.elements.filter(e=>pcLayerFor(e)==='plates')},
    {key:'content',label:'Content',symbol:'T',elements:state.elements.filter(e=>pcLayerFor(e)==='content')}
  ].filter(group=>group.key!=='decorative'||group.elements.length>0);
  const selected=state.selected;
  list.innerHTML=defs.map(g=>{
    const visible=state.layers[g.key].visible!==false;
    const children=g.key==='background'?`<button class="pc-layer-row ${selected===null?'selected':''}" type="button" data-layer-select="background"><span class="pc-layer-row-symbol">◒</span><span class="pc-layer-row-name">Page background</span><span class="pc-layer-row-meta">Base</span></button>`:
      g.elements.map(el=>`<button class="pc-layer-row ${selected===el.id?'selected':''} ${el.hidden?.[state.device]?'is-hidden':''}" type="button" data-layer-select="${String(el.id).replace(/"/g,'&quot;')}"><span class="pc-layer-row-symbol">${el.type==='decoration'?'⌁':el.type==='plate'?'▱':el.type==='media'?'▧':el.type==='button'?'↗':el.type==='collection'?'◉':'T'}</span><span class="pc-layer-row-name">${pcEscape(el.name||el.content||typeNames[el.type]||el.type).slice(0,28)}</span><span class="pc-layer-row-meta">${typeNames[el.type]||el.type}</span></button>`).join('') || `<div class="pc-layer-empty">No ${g.label.toLowerCase()} yet</div>`;
    return `<section class="pc-layer-group ${visible?'':'is-muted'}"><div class="pc-layer-group-head"><span class="pc-layer-group-title"><span>${g.symbol}</span>${g.label}<small>${g.key==='background'?1:g.elements.length}</small></span><button type="button" class="pc-layer-eye" data-layer-visibility="${g.key}" aria-label="${visible?'Hide':'Show'} ${g.label}" title="${visible?'Hide':'Show'} ${g.label}">${visible?'◉':'○'}</button></div><div class="pc-layer-group-items">${children}</div></section>`;
  }).join('');
  const count=document.getElementById('pageLayerCount');if(count)count.textContent=String(state.elements.length+1);
  list.querySelectorAll('[data-layer-select]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.layerSelect;state.selected=key==='background'?null:key;scope='shared';renderAll()}));
  list.querySelectorAll('[data-layer-visibility]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.layerVisibility;snapshot();state.layers[key].visible=!state.layers[key].visible;renderAll();markChanged()}));
}
function pcEscape(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function addDecoration(variant='fine-weave'){
  addElement('decoration');
  const el=activeElement();if(!el)return;
  el.layer='decorative';el.decoration={variant,color:'#b18b58',opacity:.28,lineWidth:1.5};
  el.content='';
  renderAll();markChanged();notify('Decorative element added');
}
function pcFormPresetButtons(el){
  if(!el)return '';
  if(el.type==='text')return `<button type="button" data-form-preset="editorial">Editorial</button><button type="button" data-form-preset="quiet">Quiet</button><button type="button" data-form-preset="display">Display</button>`;
  if(el.type==='button'||el.type==='collection')return `<button type="button" data-form-preset="olive">Olive & brass</button><button type="button" data-form-preset="ink">Ink & pearl</button><button type="button" data-form-preset="clay">Clay & sand</button>`;
  if(el.type==='plate')return Object.entries(PLATE_PRESETS).map(([id,preset])=>`<button type="button" data-form-preset="${esc(id)}">${esc(preset.name||id)}</button>`).join('');
  if(el.type==='decoration')return `<button type="button" data-form-preset="fine-weave">Fine weave</button><button type="button" data-form-preset="ink-strokes">Ink strokes</button><button type="button" data-form-preset="corner-lines">Corner lines</button>`;
  return `<button type="button" data-form-preset="soft">Soft</button><button type="button" data-form-preset="framed">Framed</button><button type="button" data-form-preset="minimal">Minimal</button>`;
}
function pcApplyFormPreset(el,key){
  if(!el)return;snapshot();
  if(el.type==='text'){
    const p={editorial:{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:32,color:'#2c3531',lineHeight:1.35},quiet:{fontFamily:'Inter,Arial,sans-serif',fontSize:18,color:'#58645e',lineHeight:1.5},display:{fontFamily:'Playfair Display,Georgia,serif',fontSize:42,color:'#116466',lineHeight:1.15}}[key];Object.assign(el.style,p||{});
  }else if(el.type==='button')applyButtonPalette(el,key);
  else if(el.type==='collection')applyCollectionPalette(el,key);
  else if(el.type==='plate'&&PLATE_PRESETS[key]){el.plate=el.plate||{};el.plate.preset=key;if(Number.isFinite(Number(PLATE_PRESETS[key].defaultRadius)))el.plate.radius=Number(PLATE_PRESETS[key].defaultRadius);}
  else if(el.type==='decoration'){el.decoration=el.decoration||{};el.decoration.variant=key;}
  else if(el.type==='media'){el.style.borderRadius=key==='framed'?18:key==='minimal'?0:10;el.style.fit='cover';}
  renderAll();markChanged();
}
function pcApplyPositionPreset(el,key){
  if(!el)return;snapshot();const l=layoutFor(el),pad=32;
  if(key==='centre'){l.x=Math.max(0,Math.round((pageWidth()-l.w)/2));l.y=Math.max(0,Math.round((pageHeight()-l.h)/2));}
  if(key==='top-left'){l.x=pad;l.y=pad;}
  if(key==='full-width'){l.x=pad;l.w=Math.max(80,pageWidth()-pad*2);}
  if(key==='bottom-right'){l.x=Math.max(0,pageWidth()-l.w-pad);l.y=Math.max(0,pageHeight()-l.h-pad);}
  renderAll();markChanged();
}
function pcDepthPreset(el,key){
  if(!el)return;snapshot();const presets={flat:{depth:0,opacity:0},subtle:{depth:5,opacity:.12},elevated:{depth:10,opacity:.18},floating:{depth:17,opacity:.25},prominent:{depth:24,opacity:.32}};const p=presets[key]||presets.flat;el.effects=el.effects||{};Object.assign(el.effects,{preset:key==='flat'?'none':key==='subtle'?'soft':key==='elevated'?'card':key==='floating'?'floating':'dramatic',depth:p.depth,opacity:p.opacity});renderAll();markChanged();
}
const pcBaseQuickInspector=renderQuickInspector;
function pcComposeWorkbench(){
  const body=document.getElementById('quickPanelBody');if(!body)return;
  const el=activeElement();
  const nodes=[...body.childNodes];
  const selected=body.querySelector('.quick-selected-card');
  const geometry=body.querySelector('.quick-geometry');
  const frame=body.querySelector('.quick-frame-note');
  const backgroundChoice=body.querySelector('.quick-background-choice');
  const keep=[];
  nodes.forEach(n=>{if(n!==selected&&n!==geometry&&n!==frame)keep.push(n)});
  let customHTML='';
  if(el?.type==='decoration'){
    const d=el.decoration||{};
    const extra=document.createElement('div');extra.className='quick-section pc-decoration-custom';
    extra.innerHTML=`<h3>Decorative element</h3><label class="quick-field"><span>Pattern</span><select id="pcDecorationVariant">${DECORATION_VARIANTS.map(([value,label])=>`<option value="${value}" ${d.variant===value?'selected':''}>${label}</option>`).join('')}</select></label><label class="quick-field"><span>Stroke colour · HEX code</span>${colorCodeInput('pcDecorationColor',d.color||'#b18b58','Stroke colour')}</label><label class="quick-field"><span>Opacity</span><input id="pcDecorationOpacity" type="range" min="0" max="1" step=".02" value="${d.opacity??.28}"></label><label class="quick-field"><span>Line thickness</span><input id="pcDecorationWidth" type="range" min=".5" max="8" step=".5" value="${d.lineWidth||1.5}"></label>`;
    keep.push(extra);
  }
  body.innerHTML='';
  if(selected)body.append(selected);
  const pos=document.createElement('details');pos.className='pc-workbench-group pc-workbench-position';pos.open=false;
  pos.innerHTML=`<summary><span>Position</span><small>Placement & dimensions</small></summary><div class="pc-workbench-group-content"><details class="pc-workbench-subgroup" open><summary>Recommended presets</summary><div class="pc-preset-buttons"><button type="button" data-position-preset="centre">Centre</button><button type="button" data-position-preset="top-left">Top left</button><button type="button" data-position-preset="full-width">Full width</button><button type="button" data-position-preset="bottom-right">Bottom right</button></div></details><details class="pc-workbench-subgroup"><summary>Custom selection</summary><div class="pc-workbench-custom" id="pcPositionCustom"></div></details></div></details>`;
  const form=document.createElement('details');form.className='pc-workbench-group';form.open=true;
  form.innerHTML=`<summary><span>Form</span><small>Appearance & treatment</small></summary><div class="pc-workbench-group-content"><details class="pc-workbench-subgroup" open><summary>Recommended presets</summary><div class="pc-preset-buttons pc-form-presets">${el?pcFormPresetButtons(el):(DESIGN_LIBRARY?.backgrounds||[{id:'warm-paper',name:'Warm paper',type:'solid',color:'#f1e8d9'},{id:'soft-sage',name:'Soft sage',type:'solid',color:'#dce7df'},{id:'midnight',name:'Midnight',type:'solid',color:'#263630'}]).map(item=>`<button type="button" data-bg-preset="${item.id}">${item.name}</button>`).join('')}</div></details><details class="pc-workbench-subgroup" open><summary>Custom selection</summary><div class="pc-workbench-custom" id="pcFormCustom"></div></details></div></details>`;
  const depth=document.createElement('details');depth.className='pc-workbench-group';depth.open=false;
  depth.innerHTML=`<summary><span>Depth</span><small>Relationship to the layer behind</small></summary><div class="pc-workbench-group-content"><details class="pc-workbench-subgroup" open><summary>Recommended presets</summary><div class="pc-preset-buttons"><button type="button" data-depth-preset="flat">Flat</button><button type="button" data-depth-preset="subtle">Subtle</button><button type="button" data-depth-preset="elevated">Elevated</button><button type="button" data-depth-preset="floating">Floating</button><button type="button" data-depth-preset="prominent">Prominent</button></div></details><details class="pc-workbench-subgroup"><summary>Custom selection</summary><div class="pc-workbench-custom"><label class="quick-field"><span>Depth / shadow strength</span><input id="pcDepthRange" type="range" min="0" max="30" value="${el?effectSettings(el).depth:0}"></label><label class="quick-field"><span>Shadow opacity</span><input id="pcDepthOpacity" type="range" min="0" max=".5" step=".01" value="${el?effectSettings(el).opacity:0}"></label></div></details></div></details>`;
  body.append(form,depth,pos);
  const posCustom=pos.querySelector('#pcPositionCustom');if(geometry)posCustom.append(geometry);else posCustom.innerHTML='<p class="pc-workbench-note">Position controls are not applicable to the page background.</p>';
  const formCustom=form.querySelector('#pcFormCustom');
  if(keep.length){keep.forEach(n=>formCustom.append(n));}
  else if(backgroundChoice){formCustom.append(backgroundChoice);}
  if(!el){
    const openBackground=document.createElement('button');
    openBackground.type='button';
    openBackground.className='pc-open-expanded';
    openBackground.id='pcOpenBackgroundEditor';
    openBackground.textContent='Open background controls ↗';
    openBackground.addEventListener('click',()=>openInspectorWindow());
    formCustom.append(openBackground);
    pos.querySelector('#pcPositionCustom').innerHTML='<p class="pc-workbench-note">The background fills the page frame.</p>';
    depth.querySelector('.pc-workbench-group-content').innerHTML='<p class="pc-workbench-note">The background is the base layer. It has no layer behind it.</p>';
  }
  if(frame)body.append(frame);
  body.querySelectorAll('[data-position-preset]').forEach(b=>b.addEventListener('click',()=>pcApplyPositionPreset(el,b.dataset.positionPreset)));
  body.querySelectorAll('[data-form-preset]').forEach(b=>b.addEventListener('click',()=>pcApplyFormPreset(el,b.dataset.formPreset)));
  body.querySelectorAll('[data-bg-preset]').forEach(b=>b.addEventListener('click',()=>{const preset=DESIGN_LIBRARY?.backgrounds?.find(item=>item.id===b.dataset.bgPreset);if(!preset)return;snapshot();const bg=clone(bgFor());bg.type=preset.type||'solid';bg.color=preset.color||preset.from||'#f1e8d9';bg.color2=preset.to||bg.color2||'#e5dccb';bg.angle=Number(preset.angle)||135;bg.surfaceFinish=preset.finish||'matte';bg.image=preset.image||'';bg.fit=preset.fit||'cover';bg.position=preset.position||'center center';bg.effect=preset.effect||'';bg.effectOptions=clone(preset.effectOptions||{});if(scope==='shared')state.page.background=bg;else{state.page.overrides[state.device]=state.page.overrides[state.device]||{};state.page.overrides[state.device].background=bg}renderAll();markChanged()}));
  body.querySelectorAll('[data-depth-preset]').forEach(b=>b.addEventListener('click',()=>pcDepthPreset(el,b.dataset.depthPreset)));
  const depthRange=body.querySelector('#pcDepthRange'),depthOpacity=body.querySelector('#pcDepthOpacity');
  if(depthRange)depthRange.onchange=()=>{snapshot();el.effects=el.effects||{};el.effects.depth=Number(depthRange.value);el.effects.preset=el.effects.depth?'soft':'none';renderAll();markChanged()};
  if(depthOpacity)depthOpacity.onchange=()=>{snapshot();el.effects=el.effects||{};el.effects.opacity=Number(depthOpacity.value);renderAll();markChanged()};
  const dv=body.querySelector('#pcDecorationVariant'),dc=body.querySelector('#pcDecorationColor'),doo=body.querySelector('#pcDecorationOpacity'),dw=body.querySelector('#pcDecorationWidth');
  const updateDec=(key,value)=>{el.decoration=el.decoration||{};el.decoration[key]=value;renderCanvas();markChanged()};
  if(dv)dv.onchange=()=>{snapshot();updateDec('variant',dv.value)};
  if(dc)dc.onchange=()=>{const hex=normaliseHexColor(dc.value);if(!hex){updateColorSwatch(dc);return;}snapshot();dc.value=hex;updateDec('color',hex)};
  if(doo)doo.onchange=()=>{snapshot();updateDec('opacity',Number(doo.value))};
  if(dw)dw.onchange=()=>{snapshot();updateDec('lineWidth',Number(dw.value))};
}
renderQuickInspector=function(){pcBaseQuickInspector();pcComposeWorkbench();};

// Page background selection and shared colour palette controls.
document.getElementById('selectBackgroundLayerBtn')?.addEventListener('click',()=>{visibilityDraft=null;state.selected=null;scope='shared';renderAll()});
document.addEventListener('input',event=>{if(event.target?.matches?.('[data-color-code]'))updateColorSwatch(event.target)});
document.addEventListener('change',event=>{
 const target=event.target;
 if(target?.matches?.('[data-color-family-for]')){
  const entry=target.closest('.pc-color-entry');
  const input=entry?.querySelector('[data-color-code]');
  const shade=entry?.querySelector('[data-color-shade-for]');
  if(!input||!shade)return;
  const family=target.value;
  if(family==='custom'){shade.innerHTML='<option value="custom">Manual HEX</option>';shade.disabled=true;return;}
  shade.disabled=false;shade.innerHTML=pcColorShadeOptions(family,'500');
  const hex=PC_COLOR_FAMILIES[family]?.shades?.['500'];if(hex)commitPCColorFromDropdown(input,hex);
  return;
 }
 if(target?.matches?.('[data-color-shade-for]')){
  const entry=target.closest('.pc-color-entry');
  const input=entry?.querySelector('[data-color-code]');
  const family=entry?.querySelector('[data-color-family-for]');
  const hex=PC_COLOR_FAMILIES[family?.value]?.shades?.[target.value];if(hex)commitPCColorFromDropdown(input,hex);
  return;
 }
 if(target?.matches?.('[data-color-code]'))syncPCColorSelectors(target);
});
// Initialize only after the layer system and all workbench overrides are ready.
(async()=>{
  await loadDesignLibrary();
  upgradeExistingColorControls(document);
  try{await window.PagecraftLocalWorkspace?.init()}catch(error){console.warn('Pagecraft local workspace could not initialise:',error)}
  init();
  bootEnhancedWorkspace();
  const workspaceStatus=window.PagecraftLocalWorkspace?.getStatus();
  if(['permission','missing','error'].includes(workspaceStatus?.kind))window.PagecraftLocalWorkspace.openDialog();
})();
})();
