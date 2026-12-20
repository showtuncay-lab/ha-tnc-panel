# Ev Paneli

Home Assistant için **kendi kendini kuran** tam ekran gösterge paneli. Kurduktan sonra hiçbir YAML yazmanıza gerek yok: alanlarınızı, cihazlarınızı, otomasyonlarınızı ve sistem durumunu otomatik bulur ve kenar çubuğuna **Ev Paneli** olarak ekler.

[![Marketplace'te aç](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=showtuncay-lab&repository=ha-tnc-panel&category=integration)

## Neler yapar?

- **Ana sayfa:** saat, selamlama, hava durumu, evdeki kişiler, durum çipleri (açık ışıklar, açık kapı/pencere, oynatılan medya, çalışan süpürge, erişilemeyen cihazlar, güncellemeler), favoriler, oda kartları (alan fotoğrafı, sıcaklık/nem, tek dokunuşla odanın ışıkları), şu an oynatılan medya ve hızlı eylemler.
- **Oda sekmeleri:** her alan için ışıklar, iklim, medya, perde, fan, süpürge, priz, güvenlik, kamera, sahne/betik ve sensörler otomatik gruplanır. Alanı olmayan cihazlar **Diğer** sekmesine gider.
- **Medya:** tüm medya oynatıcılar (kapak resmiyle) ve kameralar (10 saniyede bir yenilenen görüntü).
- **Otomasyonlar:** arama, Açık/Kapalı/Hatalı filtresi, aç/kapa anahtarı, elle çalıştırma ve son çalışma zamanı. Betikler de burada.
- **Sistem (yöneticiler):** kurulum türü (**Docker konteyneri** algılanır), sürüm, işletim sistemi, sorunlu ve yüklenmemiş entegrasyonlar, onarımlar, bekleyen güncellemeler, entegrasyona göre gruplanmış erişilemeyen varlıklar (sahipsiz kalanlar ayrıca), özel entegrasyonlar. `monitor_docker` veya `portainer` kuruluysa Docker konteynerleri de listelenir.
- **Düzenleme modu:** ★ ile favori, 👁 ile gizle; odaları gizle; hava durumu kaynağını seç; erişilemeyen cihazları gizle. Ayarlar sunucuda saklanır, tüm cihazlarda aynıdır.
- Dokun: aç/kapat, sahne/betik çalıştır. Basılı tut veya sağ tıkla: Home Assistant'ın kendi ayrıntı penceresi (parlaklık, renk vb.).
- Home Assistant temasına uyar (açık/koyu), telefon ve tablet düzeni, Türkçe ve İngilizce.

## Kurulum

### Marketplace (Home Assistant 2026.11+) veya HACS

1. Yukarıdaki **Marketplace'te aç** düğmesine basın ya da Marketplace/HACS → sağ üst menü → **Özel depolar** → bu deponun adresini **Integration** türüyle ekleyin.
2. **Ev Paneli**'ni indirin ve Home Assistant'ı yeniden başlatın.
3. **Ayarlar → Cihazlar ve hizmetler → Entegrasyon ekle → Ev Paneli**.
4. Sayfayı yenileyin; kenar çubuğunda **Ev Paneli** görünür.

### Elle

`custom_components/ev_paneli` klasörünü Home Assistant'ın `config/custom_components/` klasörüne kopyalayın, yeniden başlatın ve 3. adımdan devam edin. Docker kurulumlarında bu, `/config` olarak bağladığınız klasördür.

## Seçenekler

Ayarlar → Cihazlar ve hizmetler → Ev Paneli → **Yapılandır**: kenar çubuğu başlığı, simge ve "yalnızca yöneticiler görsün".

## Nasıl bulur?

Panel, Home Assistant'ın kendi kayıtlarını (alanlar, katlar, cihazlar, varlıklar) okur. Bir varlığın alanı yoksa cihazının alanını kullanır. Gizli, devre dışı ve yapılandırma/teşhis varlıkları gösterilmez. Sensörlerden yalnızca sıcaklık, nem, güç, CO₂, PM2.5 gibi anlamlı olanlar alınır. Alan ekleyip cihaz taşıdığınızda panel kendini anında günceller.

## Gereksinimler

Home Assistant 2024.12 veya üstü. Ek Python paketi yok; panel tek bir JavaScript dosyasıdır.

## Lisans

MIT
