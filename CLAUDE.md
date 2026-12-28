# Project: Dijital Kartvizit (sedoli666-sys.github.io)

GitHub Pages'te yayınlanan, tek dosyalık statik kişisel kartvizit sayfası. Derleme adımı ve bağımlılık yoktur; `main` dalına giren her şey doğrudan yayına çıkar.

## Kalıcı Geliştirme Kuralları

Her geliştirmede uygulanır; kullanıcıya yeniden sorulmaz.

1. **SEO:** Her yeni sayfa SEO uyumlu hazırlanır: `lang`, tek `<h1>`, anlamlı başlık sırası, görsellerde `alt`, canonical, Open Graph.
2. **Yapılandırılmış veri:** Uygun sayfalarda JSON-LD ile Schema.org verisi kullanılır. Veri, sayfada görünen gerçek içerikle birebir örtüşür.
3. **Başlık, açıklama, URL:** Sayfaya özgü `<title>` (yaklaşık 60 karaktere kadar) ve açıklama (yaklaşık 70-160 karakter); URL'ler kısa, küçük harfli, tireli ve Türkçe karaktersiz.
4. **llms.txt:** Site kökünde bulunur. Sayfa veya özellik eklendiğinde, değiştiğinde ya da kaldırıldığında aynı commit'te güncellenir.
5. **Mobil ve hız:** Sayfalar 360 px genişlikte yatay kaymadan çalışır; görseller sıkıştırılır, boyutları belirtilir, ekran dışındakiler `loading="lazy"` alır.
6. **Mevcut özellikler:** Çalışan özellikler korunur. Davranışı değiştirecek veya kaldıracak işler için önce izin alınır.
7. **Mimari:** Yeni özellikler mevcut klasör yapısı, kütüphaneler ve kod stiliyle geliştirilir.
8. **Uyumluluk kontrolü:** Her geliştirmeden sonra aşağıdaki kontroller çalıştırılır; sonuç, başarısız olanlar dahil, kullanıcıya bildirilir.

## Yapı

- `index.html`: tüm sayfa; CSS ve JS satır içidir, bu düzen korunur.
- `serdar-ozan-karabiber.vcf`: "Rehbere Kaydet" dosyası. Android'de düğme bunun yerine `intent:` bağlantısı açar.
- `yat-r-mc-topla/index.html`: eski adresi ana sayfaya yönlendirir; adresi korunur.
- Unvan veya telefon değişirse `index.html` (görünen metin, JSON-LD, Android notları), `.vcf` ve `llms.txt` birlikte güncellenir.
- Yeni sayfa `sitemap.xml` ve `llms.txt` dosyalarına eklenir.

## Kontrol

- `node scripts/seo-check.mjs` hatasız geçmeli.
- Rehbere Kaydet (Android ve diğer cihazlar), Ara ve WhatsApp düğmelerini 360 px genişlikte dene.
