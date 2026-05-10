# MESEM Hafıza

Bu paket statik bir web sitesi prototipidir. Vaka verisi `cases.json` dosyasından okunur.

## Yerelde çalıştırma

Klasör içinde terminal açın:

```bash
py -m http.server 8000
```

Tarayıcıda açın:

```text
http://localhost:8000
```

## Veri güncelleme

Yeni vaka eklemek için `cases.json` içine yeni bir obje eklenir. Her kayıtta şu alanlar olmalıdır:

- id
- name
- age
- city
- date
- sector
- status: `Kesin / güçlü`, `Kontrol gerekli` veya `Aday kayıt`
- shortSummary
- note
- detail
- sources

## Yayın notu

Bu site resmi veri tabanı değildir. Yayın öncesinde her kaydın ikinci kaynak, hukuki dil ve aile/resmi açıklama açısından kontrol edilmesi önerilir.
