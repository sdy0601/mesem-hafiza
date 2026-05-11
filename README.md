# MESEM Hafıza

Bu paket, `https://mesem-hafiza.vercel.app/` sitesinin v6 sürümüdür.

## v6 değişiklikleri

- v5’teki sayfalı yapı korundu: her sayfada 8 kayıt gösterilir.
- Siteye iki ayrı sekme eklendi:
  - **MESEM Kayıtları**
  - **Çocuk İşçi Kayıtları**
- `cases.json` içindeki kayıtlar artık `category` alanıyla ayrılır:
  - `mesem`
  - `child_worker`
- Mehmet Daniş kaydı, MESEM bağlantısı kamuya açık kaynaklarda doğrulanmadığı için `child_worker` kategorisine eklendi.

## Dosyalar

- `index.html`: Ana sayfa
- `styles.css`: Tasarım
- `app.js`: Filtreleme, sekmeler, sayfalama, detay penceresi
- `cases.json`: Veri dosyası
- `data-template.csv`: Yeni kayıt ekleme şablonu
- `vercel.json`: Vercel ayarı

## Güncelleme akışı

1. `cases.json` içinde yeni kayıt ekle veya mevcut kaydı düzenle.
2. GitHub reposuna dosyaları yükle.
3. `Commit changes` yap.
4. Vercel otomatik olarak siteyi yeniden yayınlar.

## Kategori kullanımı

MESEM bağlantısı açık veya güçlü olan kayıtlar:

```json
"category": "mesem"
```

MESEM dışı ya da MESEM bağlantısı doğrulanmamış 18 yaş altı çocuk işçi kayıtları:

```json
"category": "child_worker"
```

## Not

Bu site resmi veri tabanı değildir. Kayıtlar kamuya açık kaynaklara dayanır. Her yeni kayıt kaynak kontrolü ve hukuki dil açısından değerlendirilmelidir.


## v7 notu

Bu sürümde v6'daki iki sekmeli ve sayfalı yapı korunmuştur. Çocuk İşçi Kayıtları bölümü, İSİG Meclisi'nin 2025 çocuk iş cinayetleri değerlendirmesinde adı geçen meslek lisesi/staj ve moto kurye çocuk kayıtlarıyla genişletilmiştir. Bu kayıtların bir kısmında tekil olay ayrıntıları ayrıca kaynaklandırılmayı beklediği için not alanlarında kontrollü dil kullanılmıştır.
