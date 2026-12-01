const Hub = (() => {
  const paths = {
    brand:'<ellipse cx="8" cy="12" rx="5" ry="7"/><ellipse cx="12" cy="12" rx="6" ry="8"/><ellipse cx="15" cy="12" rx="7" ry="9"/>',
    dashboard:'<circle cx="12" cy="12" r="9"/><path d="m9 15 6-6m-7 3H6m6-4V6"/>',
    box:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9"/>',
    return:'<path d="M9 6 4 11l5 5m-5-5h10a5 5 0 0 1 0 10H7"/>',
    truck:'<path d="M3 5h12v12H3zM15 9h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    archive:'<path d="M3 5h18v4H3zM5 9v11h14V9M10 13h4"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-6 6h3"/>',
    route:'<path d="M5 18V8a3 3 0 0 1 6 0v8a3 3 0 0 0 6 0V6m-3 3 3-3 3 3"/><circle cx="5" cy="19" r="2"/>',
    chart:'<path d="M4 4v16h16M7 15l5-5 4 2 5-6"/>',
    bag:'<path d="M4 7h16l1 14H3L4 7Zm4 3V6a4 4 0 0 1 8 0v4"/>',
    file:'<path d="M6 3h9l4 4v14H6zM9 11h7m-7 4h7m-7 3h4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    filter:'<path d="M3 6h18M6 12h12m-9 6h6"/>',
    back:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',
    download:'<path d="M12 4v14m-5-5 5 5 5-5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
    barcode:'<path d="M4 5v14M7 5v14m3-14v14m2-14v14m4-14v14m2-14v14m2-14v14"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
  };
  const icon = (key) => `<svg class="hub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]||paths.grid}</svg>`;
  const data = new Map();
  let view;
  const reset = () => {
    view={query:'',searchKey:'',filters:{},tab:0,day:1,size:7,selected:new Set(),id:null,form:false,step:0,draft:{},notice:''};
  };
  reset();

  function config(name=page) {
    return (app==='shipment'?shipmentModules:supplierModules)[name];
  }
  function records(name=page) {
    const module=config(name);
    if(module.sources) return module.sources.flatMap(records);
    const key=[brand,app,module.source||name].join('|');
    if(!data.has(key)) data.set(key,(config(module.source||name).rows||(()=>[]))());
    return data.get(key);
  }
  function current() {
    return records().find(row=>row.id===view.id);
  }
  function setList() {
    view.id=null;
    view.form=false;
    render();
  }
  function show(id) {
    view.id=id;
    view.form=false;
    view.notice='';
    render();
    window.scrollTo(0,0);
  }
  function form(id=null) {
    view.id=id;
    view.form=true;
    view.step=0;
    view.draft=id?{...current()}:{};
    view.notice='';
    render();
    window.scrollTo(0,0);
  }
  function title() {
    const module=config();
    const row=view.id?current():null;
    if(view.form) return e(view.id?module.edit||'Düzenle':module.formTitle||module.create);
    if(!row) return e(module.title||page);
    const title=module.detailTitle||row.name||page;
    return e(title)+(module.statuses?` · ${e(row.id)} ${badge(row.status)}`:'');
  }
  function subtitle() {
    const module=config();
    if(view.form) return e(module.formHint||'Kayıt bilgilerini girin.');
    if(view.id) return e([current()?.date,current()?.id].filter(Boolean).join(' · '));
    if(module.subtitle) return e(module.subtitle);
    if(module.columns) return `<span id="hub-count">${filtered().length}</span> ${module.unit||'kayıt'} listeleniyor`;
    return e(brand);
  }
  const headingIcon = () => view.id||view.form
    ? `<button class="circle hub-head-icon" aria-label="${view.form&&view.id?'Detaya dön':'Listeye dön'}" onclick="Hub.back()">${icon('back')}</button>`
    : `<span class="circle hub-head-icon">${icon(config().icon)}</span>`;
  function back() {
    if(view.form&&view.id) return show(view.id);
    setList();
  }
  const button = (label, handler, glyph='', cls='', disabled=false) => `<button type="button" class="btn ${cls}" onclick="${handler}" ${disabled?'disabled':''}>${e(label)} ${glyph?icon(glyph):''}</button>`;

  function actions() {
    const module=config();
    if(view.form||module.portalPage) return '';
    if(view.id) {
      const options=[
        module.statuses?button('Statü Güncelleme','Hub.changeStatus()'): '',
        module.fields?button('Düzenle','Hub.edit()'): '',
        module.fields?button(module.barcode?'İptal Et':'Sil','Hub.remove()'): ''
      ].join('');
      return `<div class="hub-actions">${module.barcode?button(page==='İade Gönderileri'?'İade Barkodu Oluştur':'Kargo Etiketi Oluştur','Hub.barcode()'):''}
        ${options?`<details class="hub-dropdown"><summary class="btn">Diğer İşlemler ${icon('down')}</summary><div>${options}</div></details>`:''}</div>`;
    }
    return `<div class="hub-actions">
      ${module.create?button(module.create,module.upload?'Hub.upload()':'Hub.form()','plus'):''}
      ${module.download?button(module.downloadLabel||'CSV Olarak İndir','Hub.csv()','download',module.downloadLabel?'primary':''):''}
      ${module.barcode?`<button class="btn" id="hub-print" onclick="Hub.barcode()" ${!view.selected.size?'disabled':''}>Barkod Al</button>`:''}
    </div>`;
  }
  const navIcon = (name) => icon(config(name)?.icon);
  const lower = (text) => String(text??'').toLocaleLowerCase('tr');
  const statusClass = (text) => {
    if(/teslim edildi|aktif|tamamlandı|eşleşti|onaylandı|ödendi/i.test(text)&&!/pasif/i.test(text)) return 'green';
    if(/iptal|edilemedi|reddedildi|hatalı/i.test(text)) return 'red';
    if(/yolda|dağıtım|işleniyor/i.test(text)) return 'blue';
    if(/hazırlan|bekli|talep/i.test(text)) return 'amber';
    return 'gray';
  };
  const badge = (text) => `<span class="hub-badge ${statusClass(text)}">${e(text)}</span>`;
  function filtered() {
    const module=config();
    const term=lower(view.query.trim());
    const searchKeys=view.searchKey?[view.searchKey]:module.search?[module.search[0][0]]:module.columns.map(([key])=>key);
    return records().filter(row=>
      (!module.tabKey||(!view.tab&&!module.filterFirstTab)||row[module.tabKey]===module.tabs[view.tab])
      && (!term||searchKeys.some(key=>lower(row[key]).includes(term)))
      && Object.entries(view.filters).every(([key,val])=>!val||row[key]===val)
    );
  }
  function tabs() {
    return config().tabs?`<div class="hub-tabs" role="tablist">${config().tabs.map((tab,i)=>
      `<button role="tab" aria-selected="${view.tab===i}" onclick="Hub.tab(${i})">${e(tab)}</button>`).join('')}</div>`:'';
  }
  function tab(index) {
    view.tab=index;
    view.day=1;
    view.selected.clear();
    view.notice='';
    render();
  }
  function query(input) {
    view.query=input;
    view.day=1;
    results();
  }
  function searchKey(value) {
    view.searchKey=value;
    view.day=1;
    results();
  }
  function results() {
    const host=document.getElementById('hub-results');
    if(!host) return;
    host.innerHTML=listing();
    const count=document.getElementById('hub-count');
    if(count) count.textContent=filtered().length;
    syncSelection();
  }
  function filterBar() {
    const module=config();
    return `<div class="hub-filter">
      ${module.search?`<select aria-label="Arama alanı" onchange="Hub.searchKey(this.value)">${module.search.map(([key,label])=>`<option value="${key}" ${key===view.searchKey?'selected':''}>${e(label)}</option>`).join('')}</select>`:''}
      <label class="hub-search grow">${icon('search')}<input aria-label="Ara" type="search" value="${e(view.query)}" placeholder="Search..." oninput="Hub.query(this.value)"></label>
      ${module.filters||module.columns.some(([key])=>key==='status')?button('Filtre','Hub.filters()','filter'):''}
    </div>`;
  }
  function visibleRows() {
    const rows=filtered();
    const total=Math.max(1,Math.ceil(rows.length/view.size));
    view.day=Math.min(view.day,total);
    return rows.slice((view.day-1)*view.size,view.day*view.size);
  }
  function listing() {
    const module=config();
    const rows=visibleRows();
    const keyIndex=module.columns[0][0];
    if(!rows.length) {
      if(module.emptyAction&&!view.query) return `<div class="hub-empty hub-empty-action">${icon(module.icon)}<h2>${module.create}</h2><p>${module.subtitle}</p>${button(module.create,'Hub.form()','plus','primary')}</div>`;
      return '<div class="hub-empty">Kayıt bulunamadı.</div>';
    }
    if(module.layout==='cards') {
      return `<div class="hub-card-list">${rows.map(row=>`<details class="hub-panel">
        <summary><span class="circle">${icon(module.icon)}</span><span class="grow"><strong>${e(row[keyIndex])}</strong><small>${e(row.location)}</small></span>${badge(row.status)}<span class="hub-chevron">${icon('down')}</span></summary>
        <div class="hub-panel-content">${values(row,Object.keys(row))}<p style="margin-top:16px">${button('Düzenle',`Hub.form('${e(row.id)}')`)}</p></div>
      </details>`).join('')}</div>${pagination()}`;
    }
    return `<div class="hub-table ${module.compact?'compact':''}"><table>
      <thead><tr>${module.selectable?'<th class="hub-check"><input type="checkbox" id="hub-check-all" aria-label="Sayfadaki kayıtları seç" onchange="Hub.selectAll(this.checked)"></th>':''}
      ${module.columns.map(([,label])=>`<th scope="col">${e(label)}</th>`).join('')}<th scope="col"><span class="hub-visually-hidden">İşlemler</span></th></tr></thead>
      <tbody>${rows.map(row=>`<tr>
        ${module.selectable?`<td class="hub-check"><input type="checkbox" data-hub-row="${e(row.id)}" aria-label="${e(row.id)} seç" onchange="Hub.select(this.dataset.hubRow,this.checked)" ${view.selected.has(row.id)?'checked':''}></td>`:''}
        ${module.columns.map(([key],i)=>`<td>${i===0?`<button class="hub-link" onclick="Hub.show('${e(row.id)}')">${e(row[key])}</button>`:key==='status'?badge(row[key]):e(row[key]||'—')}</td>`).join('')}
        <td class="hub-row-actions">${module.barcode?`<button class="hub-action-icon" aria-label="Barkod ${e(row.id)}" onclick="Hub.barcode('${e(row.id)}')">${icon('barcode')}</button>`:''}
          <button class="hub-action-icon" aria-label="Detay ${e(row[keyIndex])}" onclick="Hub.show('${e(row.id)}')">${icon('next')}</button></td>
      </tr>`).join('')}</tbody></table></div>${pagination()}`;
  }
  function pagination() {
    const total=Math.max(1,Math.ceil(filtered().length/view.size));
    const start=Math.max(1,Math.min(view.day-2,total-4));
    const pages=Array.from({length:Math.min(5,total)},(_,i)=>start+i);
    return `<div class="hub-pagination"><p>Sayfa ${view.day} / ${total}</p>
      <div class="hub-page-buttons">${button('«','Hub.paginate(1)','', '',view.day===1)}${button('‹',`Hub.paginate(${view.day-1})`,'','',view.day===1)}
        ${pages.map(n=>`<button class="btn" ${n===view.day?'aria-current="page"':''} onclick="Hub.paginate(${n})">${n}</button>`).join('')}
        ${button('›',`Hub.paginate(${view.day+1})`,'','',view.day===total)}${button('»',`Hub.paginate(${total})`,'','',view.day===total)}
      </div><select aria-label="Sayfa başına kayıt" onchange="Hub.paginate(1,Number(this.value))">${[7,14,28].map(n=>`<option ${n===view.size?'selected':''} value="${n}">${n} / sayfa</option>`).join('')}</select></div>`;
  }
  function paginate(day,size=view.size) {
    view.day=day;
    view.size=size;
    results();
  }
  function select(id,checked) {
    if(checked) view.selected.add(id);
    else view.selected.delete(id);
    syncSelection();
  }
  function selectAll(checked) {
    for(const row of visibleRows()) select(row.id,checked);
    results();
  }
  function syncSelection() {
    const print=document.getElementById('hub-print');
    if(print) print.disabled=!view.selected.size;
    const all=document.getElementById('hub-check-all');
    if(!all) return;
    const rows=visibleRows();
    const count=rows.filter(row=>view.selected.has(row.id)).length;
    all.checked=count===rows.length;
    all.indeterminate=count>0&&count<rows.length;
  }

  function fieldsOf(module=config()) {
    return (module.fields||[]).flatMap(([,fields])=>fields);
  }
  function fieldLabel(key) {
    const module=config();
    return module.labels?.[key]||module.columns?.find(([k])=>k===key)?.[1]||fieldsOf().find(f=>f.name===key)?.label||key;
  }
  function values(row,keys) {
    return `<dl class="hub-values">${keys.map(key=>`<div><dt>${e(fieldLabel(key))}</dt><dd>${key==='status'?badge(row[key]||'—'):e(Array.isArray(row[key])?row[key].join(' → '):row[key]||'—')}</dd></div>`).join('')}</dl>`;
  }
  function detailView(row) {
    const module=config();
    const sections=module.sections||[['Genel Bilgiler','Kayıt bilgileri',module.icon,[...new Set([...module.columns.map(([key])=>key),...fieldsOf().map(f=>f.name)])]]];
    return `<div class="hub-panels">${sections.map(([title,desc,glyph,keys],i)=>`<details class="hub-panel" ${sections.length===1||module.detailOpen?'open':''}>
      <summary><span class="circle">${icon(glyph)}</span><span class="grow"><strong>${e(title)}</strong>${i===1&&row.status?' '+badge(row.status):''}<small>${e(desc)}</small></span><span class="btn hub-chevron">${icon('down')}</span></summary>
      <div class="hub-panel-content">${values(row,keys)}</div></details>`).join('')}</div>`;
  }
  function field(field,value='',optional=false) {
    const {name,label,type='text',placeholder='',options}=field;
    const required=field.required&&!optional;
    const attrs=`name="${name}" aria-label="${e(label)}" ${required?'required':''}`;
    const control=options?`<select ${attrs}><option value="">${e(placeholder||'Seçin…')}</option>${options.map(o=>`<option ${o===value?'selected':''}>${e(o)}</option>`).join('')}</select>`
      :type==='textarea'?`<textarea ${attrs} placeholder="${e(placeholder||label+' girin…')}" maxlength="500">${e(value)}</textarea>`
      :`<input ${attrs} type="${type}" ${type==='number'?'min="0" step="any"':''} value="${e(value)}" placeholder="${e(placeholder||label+' girin…')}">`;
    return `<label class="${type==='textarea'?'wide':''}"><span>${e(label)}${required?' <span class="hub-required" aria-hidden="true">*</span>':''}</span>${control}</label>`;
  }
  function formView() {
    const module=config();
    const groups=module.wizard?[module.fields[view.step]]:module.fields;
    const more=module.wizard&&view.step<module.fields.length-1;
    return `<form class="hub-form" onsubmit="Hub.save(event)">
      ${groups.map(([label,fields])=>`<fieldset><legend>${e(label)}</legend><div class="fields">${fields.map(f=>field(f,view.draft[f.name])).join('')}</div></fieldset>`).join('')}
      <div class="hub-controls">${button(module.wizard?'Geri':'Vazgeç','Hub.formBack(this.form)')}
      ${!view.id&&!module.wizard?'<button class="btn" type="reset">Temizle</button>':''}
      <button class="btn primary" type="submit">${e(more?'İleri':view.id?'Kaydet':module.create)}</button></div>
    </form>`;
  }
  function formBack(form) {
    if(!view.step) return back();
    Object.assign(view.draft,Object.fromEntries(new FormData(form)));
    view.step--;
    render();
  }
  function save(ev) {
    ev.preventDefault();
    const module=config();
    Object.assign(view.draft,Object.fromEntries(new FormData(ev.currentTarget)));
    if(module.wizard&&view.step<module.fields.length-1) {
      view.step++;
      render();
      return;
    }
    const rows=records();
    const id=view.id||String(Math.max((module.firstId||1)-1,...rows.map(row=>Number(row.id)||0))+1);
    const draft={...view.draft,id,status:view.draft.status||module.statuses?.[0]||'Aktif'};
    if(module.barcode&&!view.id) draft.status='Hazırlanıyor';
    const row=module.prepare?module.prepare(draft):draft;
    if(view.id) rows.splice(rows.indexOf(current()),1,row);
    else rows.unshift(row);
    view.id=id;
    view.form=false;
    view.notice='Kayıt kaydedildi.';
    render();
    window.scrollTo(0,0);
  }

  function dialog(title,body,submit,callback,{drawer=false}={}) {
    document.querySelector('.hub-dialog')?.remove();
    const modal=document.createElement('dialog');
    modal.className='hub-dialog'+(drawer?' hub-drawer':'');
    modal.setAttribute('aria-labelledby','hub-dialog-title');
    modal.innerHTML=`<div class="hub-dialog-header"><h2 id="hub-dialog-title">${e(title)}</h2><button class="hub-action-icon" aria-label="Kapat">${icon('close')}</button></div>
      <form class="hub-form">${body}<div class="hub-controls"><button type="button" class="btn">Vazgeç</button><button class="btn primary" type="submit">${e(submit)}</button></div></form>`;
    modal.querySelectorAll('button:not([type="submit"])').forEach(el=>el.addEventListener('click',()=>modal.close()));
    modal.addEventListener('close',()=>modal.remove());
    modal.querySelector('form').addEventListener('submit',ev=>{
      ev.preventDefault();
      callback(new FormData(ev.currentTarget));
      if(modal.open) modal.close();
    });
    document.body.append(modal);
    modal.showModal();
  }
  function filters() {
    const module=config();
    const fields=module.filters||[{name:'status',label:'Durum',options:[...new Set(records().map(row=>row.status).filter(Boolean))]}];
    dialog('Filtre',`<div class="fields">${fields.map(f=>field(f,view.filters[f.name],true)).join('')}</div>`,'Uygula',data=>{
      view.filters=Object.fromEntries(data);
      view.day=1;
      results();
    },{drawer:true});
  }
  function changeStatus() {
    const row=current();
    dialog('Statü Güncelleme',`<div class="fields">${field({name:'status',label:'Statü',required:true,options:config().statuses},row.status)}</div>`,'Güncelle',fields=>{
      const status=fields.get('status');
      if(status!==row.status) row.history=[...(row.history||[row.status]),status];
      row.status=status;
      view.notice='Statü güncellendi.';
      render();
    });
  }
  function remove() {
    const row=current();
    const isShipment=config().barcode;
    dialog(isShipment?'Gönderiyi iptal et':'Kaydı sil','<p>Bu işlemi onaylıyor musunuz?</p>',isShipment?'İptal Et':'Sil',()=>{
      if(isShipment) {
        row.status='İptal Edildi';
        row.history=[...(row.history||[]),row.status];
      } else {
        records().splice(records().indexOf(row),1);
        view.id=null;
      }
      view.selected.delete(row.id);
      view.notice=isShipment?'Gönderi iptal edildi.':'Kayıt silindi.';
      render();
    });
  }
  function download(text,name,type='text/plain') {
    const url=URL.createObjectURL(new Blob([text],{type}));
    const link=document.createElement('a');
    link.href=url;
    link.download=name;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function csv() {
    const columns=config().columns;
    const cell=value=>'"'+String(value??'').replace(/^[=+@\-\t\r\n]/,"'$&").replaceAll('"','""')+'"';
    const text=[columns.map(([,label])=>label),...filtered().map(row=>columns.map(([key])=>row[key]))].map(row=>row.map(cell).join(',')).join('\r\n');
    download('\uFEFF'+text,'omnitive-'+page.toLocaleLowerCase('tr').replaceAll(' ','-')+'.csv','text/csv;charset=utf-8');
  }
  function barcode(id=view.id) {
    const ids=id?[id]:[...view.selected];
    const rows=records().filter(row=>ids.includes(row.id));
    if(!rows.length) return;
    const labels=rows.map(row=>{
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      const code=row.tracking||row.id;
      JsBarcode(svg,code,{format:'CODE128',width:1.4,height:44,margin:10,fontSize:12});
      return `<article class="hub-barcode-label"><strong>${e(row.id)}</strong><p>${e(row.carrier||'')} · ${e(row.destination||'')}</p>${svg.outerHTML}</article>`;
    }).join('');
    dialog('Barkod Al',labels,'Etiketleri İndir',()=>{
      const sheet=`<!doctype html><html lang="tr"><meta charset="utf-8"><title>Omnitive · Kargo Etiketleri</title><style>body{font:14px system-ui;margin:24px}.hub-barcode-label{border:1px solid #ddd;padding:12px;break-inside:avoid;margin-bottom:12px}p{margin:4px 0}</style><main>${labels}</main></html>`;
      download(sheet,'omnitive-kargo-etiketleri.html','text/html;charset=utf-8');
    });
  }
  function upload() {
    const module=config();
    dialog('Yeni Toplu İşlem',`<div class="fields">${field({name:'type',label:'İşlem Türü',required:true,options:module.tabs.slice(1)})}<label class="hub-upload">CSV dosyası<input name="file" type="file" accept=".csv" required></label></div>`,'İşlem Oluştur',fields=>{
      const rows=records();
      rows.unshift({id:String(Date.now()),name:fields.get('file').name,type:fields.get('type'),date:new Date().toLocaleDateString('tr-TR'),status:'Bekliyor'});
      view.notice='Demo işlem kaydı oluşturuldu.';
      view.day=1;
      view.tab=0;
      render();
    });
  }
  const profiles=new Map();
  function profileView() {
    const profile=profiles.get(brand)||{name:'Demo Kullanıcı',email:'demo@omnitive.com',language:'Türkçe'};
    return `<form class="hub-form" onsubmit="Hub.saveProfile(event)">
      <fieldset><legend>Profil Ayarları</legend><div class="fields">
        ${field({name:'name',label:'Ad Soyad',required:true},profile.name)}
        ${field({name:'email',label:'E-posta',type:'email',required:true},profile.email)}
        ${field({name:'language',label:'Arayüz Dili',options:['Türkçe','English']},profile.language)}
      </div></fieldset><div class="hub-controls"><button class="btn primary">Kaydet</button></div>
      ${view.notice?`<p role="status">${e(view.notice)}</p>`:''}</form>`;
  }
  function saveProfile(ev) {
    ev.preventDefault();
    profiles.set(brand,Object.fromEntries(new FormData(ev.currentTarget)));
    view.notice='Profil bilgileri kaydedildi.';
    render();
  }
  function dashboard(module) {
    if(app==='supplier') {
      const summary=[['Zamanlı Teslimat','%94.2','check'],['Ortalama Teslim Süresi','2.3 Gün','clock'],['İade Oranı','%3.8','return'],['Bekleyen İadeler',records('İade İşlemleri').filter(row=>row.status==='Onay Bekliyor').length+' Adet','box']];
      return `<div class="hub-kpis">${summary.map(([label,value,glyph])=>`<article>${icon(glyph)}<p>${label}</p><h2>${value}</h2></article>`).join('')}</div>
        <h2 class="hub-section-heading">Finans</h2>
        <section class="card hub-chart-card"><div class="hub-chart-head"><div class="grow"><p>Toplam Gelir</p><h2>₺12.774</h2></div>
          ${button("Finans’a Git","go('supplier','Finans Özet')",'next')}</div>
          <p>Gelir Trendi · Son 8 gün</p>
          <div class="hub-trend"><svg viewBox="0 0 700 110" preserveAspectRatio="none" role="img" aria-label="Son 8 günlük demo gelir trendi"><polyline points="0,91 20,91 75,28 125,28 165,60 205,60 250,82 280,82 325,60 395,60 440,28 495,28 546,60 576,60 660,28 700,28"/></svg></div>
          <div class="hub-chart-days">${['Çar','Per','Cum','Cmt','Paz','Pzt','Sal','Çar'].map(day=>`<span>${day}</span>`).join('')}</div></section>
        <div class="hub-dashboard-grid">${module.dashboard.slice(1).map(([name,label],i)=>`<section class="card hub-chart-card"><div class="hub-chart-head"><div class="grow"><p>${label}</p><h2>${records(name).length}</h2></div>
        ${button('Görüntüle',`go('supplier','${name}')`,'next')}</div><div class="hub-arc ${i?'returns':''}" aria-hidden="true"></div>
        <div class="hub-chart-days">${[...new Set(records(name).map(row=>row.status))].map(status=>badge(status)).join('')}</div></section>`).join('')}</div>
        <h2 class="hub-section-heading">Ürünler</h2>
        <section class="card hub-chart-card"><div class="hub-chart-head"><div class="grow"><p>Toplam Ürün</p><h2>${records('Ürünler').length}</h2></div>${button('Ürünlere Git',"go('supplier','Ürünler')",'next')}</div></section>`;
    }
    return `<div class="hub-overview">${module.dashboard.map(([name,label])=>`<section class="card"><p>${e(label)}</p><h2>${records(name).length}</h2>${button('Görüntüle',`go('${app}','${name}')`,'next')}</section>`).join('')}</div>`;
  }
  function content() {
    const module=config();
    if(module.portalPage) return management();
    if(module.profile) return profileView();
    const notice=view.notice?`<p class="hub-notice" role="status">${e(view.notice)}</p>`:'';
    if(view.form) return formView();
    if(view.id) return notice+detailView(current());
    if(module.dashboard) return dashboard(module);
    return tabs()+notice+filterBar()+`<div id="hub-results">${listing()}</div>`;
  }

  return {reset,icon,navIcon,title,subtitle,headingIcon,actions,content,query,searchKey,tab,paginate,select,selectAll,show,form,save,back,formBack,edit:()=>form(view.id),filters,changeStatus,remove,csv,barcode,upload,saveProfile};
})();
