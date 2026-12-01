const shipmentModules = (() => {
  const carriers = ['MNG Kargo', 'Yurtiçi Kargo', 'Aras Kargo', 'PTT Kargo', 'HepsiJet', 'Sürat Kargo'];
  const origins = ['Ankara Merkez', 'İstanbul Anadolu', 'İzmir Depo', 'Bursa Depo', 'İstanbul Ana Depo'];
  const destinations = ['Konyaaltı / Antalya', 'Nilüfer / Bursa', 'Yüreğir / Adana', 'Keçiören / Ankara', 'Maltepe / İstanbul', 'Ortahisar / Trabzon'];
  const statuses = ['Teslim Edildi', 'Yolda', 'Hazırlanıyor', 'Dağıtımda', 'Teslim Edilemedi', 'İptal Edildi'];
  const channels = ['Trendyol', 'Web Mağaza', 'Hepsiburada', 'Mağaza'];
  const input = (name, label, options = {}) => ({name, label, ...options});
  const shipmentFields = [
    ['Sipariş Bilgileri', [input('order','Sipariş Numarası',{required:true, placeholder:'Örn. 61234599'}),input('reference','Referans ID'),input('customer','Müşteri Adı',{required:true}),input('channel','Kanal',{options:channels})]],
    ['Kargo Bilgileri', [input('origin','Stok Merkezi',{required:true, options:origins}),input('desi','Desi',{type:'number'}),input('amount','Sipariş tutarı',{type:'number'}),input('package','Paket No')]],
    ['Teslimat Adresi', [input('city','İl',{required:true,options:['İstanbul','Ankara','İzmir','Bursa','Antalya']}),input('district','İlçe',{required:true}),input('address','Adres',{required:true,type:'textarea'}),input('phone','Alıcı Telefon',{type:'tel',required:true}),input('email','Alıcı E-posta',{type:'email',required:true})]],
    ['Kargo Firması Seçimi', [input('routing','Yönlendirme',{options:['Akıllı Yönlendirme','Manuel Seç']}),input('carrier','Kargo Firması',{options:carriers})]],
    ['Notlar', [input('note','Gönderi Notu',{type:'textarea'})]]
  ];

  function shipments(isReturn) {
    return Array.from({length:isReturn?42:56}, (_,i) => ({
      id:String((isReturn?8200001:7200001)+i), order:String(61200001+i),
      status:statuses[i%statuses.length], carrier:carriers[i%carriers.length],
      tracking:['MNG','YK','ARAS','PTT','HJ','SUR'][i%6]+'-2026-'+String(100037+37*i).padStart(7,'0'),
      origin:origins[i%origins.length], destination:destinations[i%destinations.length],
      channel:channels[i%channels.length], customer:'Demo Alıcı '+(i+1), date:'10.04.2026',
      package:String(i%3+1), desi:String(i%5+1), amount:'1499.90',
      city:destinations[i%destinations.length].split(' / ')[1],
      district:destinations[i%destinations.length].split(' / ')[0],
      address:'Demo Mahallesi, Örnek Sokak No '+(i+1), phone:'0555 000 0000',
      email:'alici@example.com', note:'', history:[statuses[i%statuses.length]]
    }));
  }

  const shipmentColumns = [
    ['id','Sipariş Gönderi #'],['order','Sipariş #'],['carrier','Kargo'],
    ['tracking','Takip No'],['origin','Sevk Yeri'],['destination','Varış Noktası']
  ];
  const sections = [
    ['Sipariş','Sipariş numarası, kanal ve sipariş tarihine ait temel bilgiler','check',['order','channel','date','amount']],
    ['Gönderi Detay','Gönderi numarası, durum, kargo firması ve takip bilgileri','file',['id','status','carrier','tracking']],
    ['Müşteri Bilgileri','Alıcı adı, iletişim bilgileri ve teslimat adresi','user',['customer','email','phone','address']],
    ['Paket','Paket adedi, ağırlık, desi ve ölçü bilgileri','box',['package','desi']],
    ['Gönderi Geçmişi','Çıkış noktası, teslimat tipi ve sevkiyat operasyonu bilgileri','truck',['origin','destination','history']],
    ['Teslimat Süresi','Tahmini teslimat aralığı ve gerçekleşen teslimat süreleri','clock',['date','status']],
    ['Rotalama','Kaynak, hedef bölge ve yönlendirme kuralı bilgileri','pin',['origin','destination','carrier']],
    ['Finans','Kargo ücreti, ek maliyetler ve faturalama bilgileri','card',['amount']]
  ];
  const labels = {id:'Gönderi Numarası',tracking:'Takip Numarası',status:'Statü',date:'Sipariş Tarihi',destination:'Varış Noktası',history:'Statü Geçmişi'};
  const base = {
    icon:'box', columns:shipmentColumns, rows:()=>shipments(false), statuses, sections, fields:shipmentFields,
    search:[['id','Gönderi Numarası'],['order','Sipariş Numarası'],['tracking','Takip Numarası']],
    filters:[input('status','Statü',{options:statuses}),input('carrier','Kargo Firması',{options:carriers}),input('origin','Sevk Yeri',{options:origins})],
    detailTitle:'Gönderi Detay', labels, create:'Gönderi Oluştur', download:true, barcode:true,
    unit:'gönderi', selectable:true, tableStyle:'hub-shipment-table', cancelRow:true,
    prepare:(row)=>({...row,destination:[row.district,row.city].filter(Boolean).join(' / '),status:row.status||'Hazırlanıyor',carrier:row.carrier||carriers[0],date:row.date||new Date().toLocaleDateString('tr-TR'),history:row.history||['Hazırlanıyor']}),
    firstId:7200057
  };
  return {
    Panel:{icon:'dashboard',dashboard:[['Sipariş Gönderileri','Toplam gönderi'],['İade Gönderileri','İade talepleri'],['Kargo Firmaları','Kargo firmaları']]},
    'Sipariş Gönderileri':base,
    'İade Gönderileri':{
      ...base, icon:'return', rows:()=>shipments(true), unit:'iade talebi', detailTitle:'İade Gönderi Detay',
      create:'Yeni İade Talebi', firstId:8200043, labels:{...labels,id:'İade Gönderi Numarası'},
      search:[['id','İade Numarası'],...base.search.slice(1)],
      columns:[['id','İade Gönderi #'],...shipmentColumns.slice(1).filter(([key])=>key!=='status')],
      fields:[...shipmentFields.slice(0,3),['İade Bilgileri',[input('reason','İade Sebebi',{required:true,options:['Hasarlı Ürün','Yanlış Ürün','Cayma Hakkı']}),input('product','Ürün')] ],...shipmentFields.slice(3)],
      sections:[...sections.slice(0,4),['İade Bilgileri','İade sebebi ve ürün bilgileri','return',['reason','product']],...sections.slice(4)]
    },
    'Kargo Firmaları':{
      icon:'truck', columns:[['name','Firma'],['contract','Sözleşme Adı'],['services','Gönderim'],['desi','Desi'],['date','Tarih'],['status','Durum']],
      rows:()=>[
        ['Yurtiçi Kargo','Yurtiçi- Ana Depo','1–50','10.01.2026','Aktif','Sipariş,İade'],
        ['Aras Kargo','Aras - İstanbul','1–50','15.02.2026','Aktif','Sipariş'],
        ['MNG Kargo','MNG - Eski Sözleşme','0–100','20.11.2025','Pasif','Sipariş,İade'],
        ['PTT Kargo','PTT - Uzak Bölgeler','5–200','05.03.2026','Aktif','İade'],
        ['DHL eCommerce','DHL Genel Sözleşme','1–150','01.03.2026','Aktif','Sipariş,İade'],
        ['Horoz Lojistik','Horoz Ağır Taşıma','30–500','05.03.2026','Aktif','Sipariş,İade'],
        ['HepsiJet','HepsiJet Standart','0–100','10.03.2026','Aktif','Sipariş,İade']
      ].map(([name,contract,desi,date,status,services],i)=>({id:String(i+1),name,contract,desi,date,status,services,region:'Türkiye',integration:'Demo Entegrasyonu'})),
      subtitle:'Kargo firması sözleşmelerini yönetin', create:'Yeni Sözleşme',formTitle:'Yeni Sözleşme Tanımla',
      createPrimary:true,download:true,tableStyle:'hub-carrier-table',inlineStatus:true,carrierActions:true, hidePagination:true,
      fields:[['Firma Bilgileri',[input('name','Kargo Firması',{required:true}),input('contract','Sözleşme Adı',{required:true}),input('desi','Desi Aralığı',{placeholder:'Örn. 1–50'}),input('services','Gönderim',{options:['Sipariş,İade','Sipariş','İade']})]],['Hizmet Bölgesi',[input('region','Hizmet Bölgesi',{required:true}),input('service','Servis Tipi',{options:['Standart','Ekspres']})]],['Entegrasyon Bilgileri',[input('integration','Entegrasyon Adı',{required:true}),input('status','Durum',{options:['Aktif','Pasif']})]]],
      formHint:'Firma, hizmet bölgesi ve entegrasyon bilgilerini tamamlayarak yeni sözleşmenizi oluşturun.', wizard:true
    },
    'Stok Merkezleri':{
      icon:'archive', layout:'cards', columns:[['name','Stok Merkezi'],['location','Adres'],['status','Durum']],
      rows:()=>origins.map((name,i)=>({id:String(i+1),name,location:name.split(' ')[0],status:'Aktif',code:'DEPO-'+(i+1),address:'Demo Mahallesi, Depo Sokak No '+(i+1)})),
      create:'Yeni Stok Merkezi', fields:[['Stok Merkezi Bilgileri',[input('name','Stok Merkezi Adı',{required:true}),input('code','Stok Merkezi Kodu',{required:true}),input('location','İl',{required:true}),input('status','Durum',{options:['Aktif','Pasif']}),input('address','Adres',{type:'textarea',required:true})]]]
    },
    'Akıllı Yönlendirme':{
      icon:'route',columns:[['name','Kural Adı'],['region','Hizmet Bölgesi'],['carrier','Kargo Firması'],['status','Durum']],
      rows:()=>[{id:'1',name:'Marmara standart gönderi',region:'Marmara',carrier:carriers[1],status:'Aktif'}],
      create:'Yeni Kural',fields:[['Yönlendirme Kuralı',[input('name','Kural Adı',{required:true}),input('region','Hizmet Bölgesi',{required:true}),input('carrier','Kargo Firması',{options:carriers}),input('status','Durum',{options:['Aktif','Pasif']})]]]
    },
    Finans:{icon:'card',columns:[['name','Dönem'],['carrier','Kargo Firması'],['amount','Kargo Ücreti'],['status','Statü']],rows:()=>carriers.map((carrier,i)=>({id:String(i+1),name:'Nisan 2026',carrier,amount:'₺'+(i+1)*450,status:i%2?'Bekliyor':'Eşleşti'})),download:true},
    'Kargo Gönderi Raporu':{...base,icon:'chart',create:null,selectable:false,barcode:false,source:'Sipariş Gönderileri',cancelRow:false},
    'Tüm Gönderiler':{...base,icon:'bag',create:null,selectable:false,barcode:false,sources:['Sipariş Gönderileri','İade Gönderileri'],cancelRow:false},
    'Kullanıcı Yönetimi':{icon:'user',portalPage:'Kullanıcı Yönetimi'}
  };
})();
