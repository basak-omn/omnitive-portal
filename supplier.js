const supplierModules = (() => {
  const field=(name,label,options={})=>({name,label,...options});
  const active=['Aktif','Pasif'];
  const suppliers=['Demo Moda','Demo Ayakkabı','Demo Tekstil','Demo Aksesuar'];
  const categories=['Üst Giyim','Alt Giyim','Ayakkabı','Aksesuar'];
  const products=['Klasik Gömlek','Deri Çanta','Basic Tişört','Klasik Ayakkabı','Yün Ceket','Kumaş Pantolon','Triko Kazak','Kemer'];
  const orderStatuses=['Hazırlanıyor','Yolda','Teslim Edildi','İptal Edildi'];
  const returnStatuses=['Onay Bekliyor','Tedarikçi Tarafından İnceleniyor','Platform Tarafından İnceleniyor','Onaylandı','Reddedildi','Tamamlandı'];
  function makeList(icon,columns,rows,extra={}) {
    return {icon,columns,rows,compact:true,...extra};
  }
  function directory(icon,columns,rows,create,fields) {
    return makeList(icon,columns,rows,{create,fields,unit:'kayıt'});
  }
  const orders=()=>Array.from({length:18},(_,i)=>({
    id:'ORD-'+(1001+i), reference:String(100931466+i), supplier:suppliers[i%4], customer:'Demo Alıcı '+(i+1),
    date:'15.09.2025', amount:'₺'+(1299+i*180)+',90', status:orderStatuses[i%4],
    product:products[i%8], quantity:String(i%3+1), email:'alici@example.com', phone:'0555 000 0000',
    address:'Örnek Mahallesi, Demo Sokak No '+(i+1), payment:'Kredi Kartı', carrier:'Yurtiçi Kargo',
    tracking:'YK-2026-'+(20001+i),history:['Sipariş oluşturuldu',orderStatuses[i%4]]
  }));
  const catalog=()=>Array.from({length:24},(_,i)=>({
    id:String(1001+i),name:products[i%8]+(i>=8?' '+(Math.floor(i/8)+1):''),sku:'SKU-'+(6211+i),
    barcode:'BAR000000'+(6211+i),category:categories[i%4],supplier:suppliers[i%4],brand:'Demo Marka',
    price:(499+i*130)+'.90',stock:String((i*3)%74),status:i<15?'Aktif':i<18?'Onay bekliyor':i<21?'Revize':'Reddedildi',
    requestType:i<18?'Yeni Ürün Talepleri':i<21?'Güncelleme Talepleri':'Fiyat Talepleri',
    requestNote:i>=18?'Ürün bilgileri inceleniyor':'—',
    description:'Demo ürün açıklaması',color:['Siyah','Mavi','Kırmızı','Beyaz'][i%4],size:['S','M','L','XL'][i%4],date:'29.04.2026'
  }));
  const productFields=[
    ['Genel Bilgiler',[field('name','Ürün Adı',{required:true}),field('category','Kategori',{required:true,options:categories}),field('brand','Marka',{required:true}),field('supplier','Tedarikçi',{options:suppliers}),field('sku','SKU',{required:true}),field('barcode','Barkod'),field('description','Ürün Açıklaması',{type:'textarea'})]],
    ['Özellikler',[field('color','Renk',{options:['Siyah','Mavi','Kırmızı','Beyaz']}),field('size','Beden',{options:['S','M','L','XL']})]],
    ['Stok ve Fiyat',[field('stock','Stok',{type:'number',required:true}),field('price','Satış Fiyatı',{type:'number',required:true}),field('status','Durum',{options:['Aktif','Onay bekliyor','Revize','Reddedildi','Onaylandı']})]]
  ];
  return {
    Panel:{icon:'chart',title:'Dashboard',subtitle:'Bu sayfada platformun genel durumu, performansı ve temel operasyonel verileri özetlenir.',dashboard:[['Ürünler','Toplam Ürün'],['Siparişler','Toplam Sipariş'],['İade İşlemleri','Toplam İade']]},
    Ürünler:makeList('card',[['name','Ürün Adı'],['supplier','Tedarikçi'],['category','Kategori'],['price','Fiyat'],['stock','Stok']],catalog,{
      subtitle:'Ürün kataloğunuzu ve ürün taleplerini yönetin.',
      tabs:['Ürünler','Ürün Talepleri'], catalog:true, compact:false, selectable:true, tableStyle:'hub-catalog-table',
      requestColumns:[['name','Ürün Adı'],['supplier','Tedarikçi'],['category','Kategori'],['status','Durum'],['requestNote','Durum Açıklaması'],['date','Tarih']],
      search:[['name','Ürün Adı'],['sku','SKU'],['barcode','Barkod']],
      filters:[field('status','Durum',{options:['Aktif','Onay bekliyor','Revize','Reddedildi','Onaylandı']}),field('category','Kategori',{options:categories}),field('supplier','Tedarikçi',{options:suppliers})],
      create:'Ürün Ekle',createPrimary:true,formTitle:'Yeni Ürün Ekle',fields:productFields,
      sections:[['Genel Bilgiler & Özellikler','Ürün adı, katalog ve tedarikçi bilgileri','box',['name','brand','category','sku','barcode','supplier','description','color','size','status']],['Stok ve Fiyat','Stok ve satış fiyatı','card',['stock','price']],['Varyantlar','Renk ve beden seçenekleri','grid',['sku','color','size']],['İşlem Geçmişi','Son kayıt bilgileri','clock',['date','status']]]
    }),
    'Toplu İşlemler':makeList('grid',[['name','Dosya Adı'],['type','İşlem Türü'],['date','Tarih'],['status','Durum']],()=>[
      {id:'1',name:'demo-urunler.csv',type:'Ürün Ekleme',date:'29.04.2026',status:'Tamamlandı'}
    ],{tabs:['Tümü','Ürün Ekleme','Ürün Güncelleme','Stok Güncelleme','Fiyat Güncelleme','Arşivleme/Arşivden Çıkarma','Katalog Ekleme'],tabKey:'type',create:'Yeni Toplu İşlem',upload:true}),
    Kategoriler:directory('tree',[['name','Kategori'],['parent','Üst Kategori'],['status','Durum']],()=>categories.map((name,i)=>({id:String(i+1),name,parent:'Giyim ve Aksesuar',status:'Aktif'})),'Kategori Ekle',[
      ['Kategori Bilgileri',[field('name','Kategori Adı',{required:true}),field('parent','Üst Kategori',{options:['Giyim ve Aksesuar',...categories]}),field('status','Durum',{options:active})]]
    ]),
    Özellikler:directory('tag',[['name','Etiket'],['code','Kod'],['type','Tip'],['status','Durum']],()=>[
      {id:'1',name:'Renk',code:'color',type:'Seçim',status:'Aktif',options:'Siyah, Mavi, Kırmızı, Kahverengi'},
      {id:'2',name:'Beden',code:'size',type:'Seçim',status:'Aktif',options:'S, M, L, XL'}
    ],'Özellik Ekle',[
      ['Özellik Detayları',[field('code','Kod',{required:true}),field('name','Etiket',{required:true}),field('type','Tip',{options:['Seçim','Metin','Sayı']}),field('status','Durum',{options:active})]],
      ['Seçenekler',[field('options','Seçenekler',{type:'textarea',placeholder:'Siyah, Mavi, Kırmızı'})]]
    ]),
    'Yasaklı Kelimeler':directory('prohibit',[['name','Kelime'],['status','Durum']],()=>[],'Kelime Ekle',[
      ['Kelime Bilgileri',[field('name','Kelime',{required:true}),field('status','Durum',{options:active})]]
    ]),
    Siparişler:makeList('basket',[['id','Sipariş Numarası'],['date','Sipariş Tarihi'],['supplier','Tedarikçi'],['customer','Müşteri'],['amount','Toplam Tutar'],['status','Statü']],orders,{
      statuses:orderStatuses,barcode:true,download:true,
      search:[['id','Sipariş Numarası'],['customer','Müşteri'],['supplier','Tedarikçi']],
      filters:[field('status','Statü',{options:orderStatuses}),field('supplier','Tedarikçi',{options:suppliers})],
      detailTitle:'Sipariş',sections:[
        ['Müşteri Bilgileri','Bu siparişe ait müşteri bilgileri','user',['customer','email','phone']],
        ['Sipariş İstatistikleri','Siparişlere ait temel istatistikler','chart',['id','date','quantity']],
        ['Sipariş Ürünleri','Sipariş kapsamındaki ürünler','bag',['product','quantity','supplier']],
        ['Adres Bilgileri','Teslimat ve fatura adresi bilgileri','pin',['address']],
        ['Ödeme Bilgileri','Ödeme yöntemi ve tutar bilgileri','card',['payment','amount']],
        ['Kargo Bilgileri','Kargo ve teslimat süreci bilgileri','truck',['carrier','tracking']],
        ['Sipariş Geçmişi','Sipariş geçmişi ve durumları','clock',['history','status']]
      ],labels:{history:'Sipariş Geçmişi',product:'Ürün',tracking:'Takip Numarası',payment:'Ödeme Yöntemi',address:'Adres',quantity:'Adet',email:'E-posta',phone:'Telefon',carrier:'Kargo Firması'}
    }),
    'İade İşlemleri':makeList('return',[['id','İade Numarası'],['order','Sipariş Numarası'],['supplier','Tedarikçi'],['date','Talep Tarihi'],['amount','Toplam İade Tutarı'],['status','Statü']],()=>orders().slice(0,12).map((row,i)=>({
      ...row,id:'RET-'+(1001+i),order:row.id,status:returnStatuses[i%returnStatuses.length],reason:['Hasarlı Ürün','Yanlış Ürün','Cayma Hakkı'][i%3],
      history:['Talep Oluşturuldu',returnStatuses[i%returnStatuses.length]]
    })),{
      statuses:returnStatuses,detailTitle:'İade Detayları',detailOpen:true,
      sections:[['İade Bilgileri','Bu siparişe ait iade bilgileri','file',['supplier','order','amount','tracking','reason']],['Ürünler','Sipariş kapsamındaki ürünler','bag',['product','quantity','reason']],['İade Geçmişi','İade geçmişi ve durumları','clock',['history','status']]],
      labels:{product:'Ürün',reason:'İade Sebebi',history:'İade Geçmişi',quantity:'Adet',tracking:'İade Gönderi Numarası'},download:true
    }),
    'Finans Özet':makeList('chart',[['name','Tedarikçi'],['orders','Toplam Sipariş'],['amount','Toplam Satış'],['rate','Gelir Oranı'],['earned','Kazanılan Gelir'],['status','Durum']],()=>suppliers.flatMap((name,i)=>['Tedarikçi Gelirleri','Hakedişler'].map((type,j)=>({
      id:String(i*2+j+1),name,type,orders:String(228-40*i),amount:'₺'+(66000-i*12000).toLocaleString('tr-TR')+',00',rate:(15-i)+'%',earned:'₺'+(9900-i*1700).toLocaleString('tr-TR')+',00',status:j?'Bekliyor':'Ödendi'
    }))),{
      title:'Finans',subtitle:'Finansal İşlemler',tabs:['Tedarikçi Gelirleri','Hakedişler'],tabKey:'type',filterFirstTab:true,download:true,downloadLabel:'Rapor İndir'
    }),
    'Komisyon Yönetimi':directory('percent',[['name','Komisyon Adı'],['supplier','Tedarikçi'],['category','Kategori'],['rate','Gelir Oranı'],['status','Durum']],()=>[
      {id:'1',name:'Standart Komisyon',supplier:suppliers[0],category:categories[0],rate:'15',status:'Aktif'}
    ],'Yeni Komisyon',[
      ['Gelir Yönetimi',[field('name','Komisyon Adı',{required:true}),field('supplier','Tedarikçi',{options:suppliers}),field('category','Kategori',{options:categories}),field('rate','Gelir Oranı (%)',{type:'number',required:true}),field('status','Durum',{options:active})]]
    ]),
    'Tedarikçi Listesi':directory('truck',[['name','Tedarikçi Adı'],['code','Tedarikçi Kodu'],['email','E-posta'],['phone','Telefon'],['status','Durum']],()=>suppliers.map((name,i)=>({
      id:String(i+1),name,code:'TDR-'+(i+1),email:'tedarikci'+(i+1)+'@example.com',phone:'0555 000 0000',status:'Aktif'
    })),'Tedarikçi Ekle',[
      ['Tedarikçi Bilgileri',[field('name','Tedarikçi Adı',{required:true}),field('code','Tedarikçi Kodu',{required:true}),field('email','E-posta',{type:'email',required:true}),field('phone','Telefon',{type:'tel'}),field('status','Durum',{options:active})]]
    ]),
    'Tedarik Kısıtlama':directory('shield',[['supplier','Tedarikçi'],['category','Kategori'],['note','Kısıtlama Nedeni'],['status','Durum']],()=>[],'Kısıtlama Ekle',[
      ['Kısıtlama Bilgileri',[field('supplier','Tedarikçi',{options:suppliers,required:true}),field('category','Kategori',{options:categories,required:true}),field('note','Kısıtlama Nedeni',{type:'textarea',required:true}),field('status','Durum',{options:active})]]
    ]),
    Entegrasyon:makeList('truck',[['name','Kargo Firması'],['type','Kargo Tanımı'],['contract','Sözleşme Tipi'],['status','Durum']],()=>[],{
      title:'Kargo Ayarları',subtitle:'Sipariş ve iade gönderileriniz için kargo firmalarını tanımlayın ve yönetin.',
      tabs:['Kargo Ayarları','Sipariş Kargo Tanımları','İade Kargo Tanımları'],tabKey:'type',
      create:'Kargo Ekle',emptyAction:true,fields:[['Kargo Bilgileri',[
        field('name','Kargo Firması',{required:true,options:['Yurtiçi Kargo','MNG Kargo','Aras Kargo','HepsiJet']}),
        field('type','Kargo Tanımı',{required:true,options:['Sipariş Kargo Tanımları','İade Kargo Tanımları']}),
        field('contract','Sözleşme Tipi',{options:['Omnitive Sözleşmeli','Tedarikçi Sözleşmeli']}),field('status','Durum',{options:active})
      ]]]
    }),
    'Hesap Ayarları':{icon:'settings',profile:true},
    'Kullanıcı Yönetimi':{icon:'user',portalPage:'Kullanıcı Yönetimi'}
  };
})();
