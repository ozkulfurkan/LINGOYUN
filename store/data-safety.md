# Google Play — Veri güvenliği formu

Play Console → Uygulama içeriği → **Veri güvenliği**.

- **Uygulamanız kullanıcı verisi topluyor veya paylaşıyor mu?** → Evet
- **Toplanan verilerin tümü aktarım sırasında şifreleniyor mu?** → Evet (Sentry, RevenueCat ve AdMob HTTPS kullanır)
- **Kullanıcılar verilerinin silinmesini isteyebilir mi?** → Evet (e-posta ile; cihazdakiler uygulamadan silinir)

| Veri türü                                                 | Toplanıyor        | Paylaşılıyor | İsteğe bağlı | Amaç                  |
| --------------------------------------------------------- | ----------------- | ------------ | ------------ | --------------------- |
| Uygulama etkinliği → Uygulama etkileşimleri (AdMob)       | Evet              | Evet         | Hayır        | Reklamcılık           |
| Uygulama bilgileri ve performansı → Kilitlenme günlükleri | Evet              | Hayır        | Hayır        | Uygulama işlevselliği |
| Uygulama bilgileri ve performansı → Teşhis                | Evet              | Hayır        | Hayır        | Uygulama işlevselliği |
| Konum → Yaklaşık konum (AdMob, IP adresinden)             | Evet              | Evet         | Hayır        | Reklamcılık           |
| Uygulama bilgileri ve performansı → Teşhis (AdMob)        | Evet              | Evet         | Hayır        | Reklamcılık           |
| Finansal bilgiler → Satın alma geçmişi                    | Evet (LNG-25 ile) | Hayır        | Hayır        | Uygulama işlevselliği |

AdMob satırları göndermeden önce Google'ın güncel listesiyle karşılaştırılmalı: <https://developers.google.com/admob/android/privacy/play-data-disclosure>. Reklam kimliği (AD_ID) izni `app.config.ts` içinde kapalı; Play Console'daki "Reklam kimliği" sorusuna **Hayır**.

Diğer bütün türler (kesin konum, kişisel bilgiler, fotoğraf, ses, kişiler, mesajlar…) → **toplanmıyor**.

## Aileler politikası (hedef kitlede çocuk var)

- **Hedef yaş grupları:** 5 yaş ve altı, 6–8, 9–12, 13 ve üstü (uygulama ailece kullanılır).
- **Reklam:** var (LNG-68) — yalnızca deneme ya da abonelik yokken, 7–12 yaş ve yetişkin profillerinde, oyun bittikten sonra; 2–7 yaşta hiç yok. Kişiselleştirilmez; çocuk profilinde çocuk etiketi ve en fazla "G" derecesi. Play Console → Uygulama içeriği → **Reklamlar: Evet**.
- **Kullanılan SDK'lar:** AdMob, Sentry, RevenueCat, Expo — Play'in "Families Self-Certified SDK" listesinde olduklarını göndermeden önce kontrol et.
- Çocuklardan kişisel bilgi toplanmaz; takma ad cihazda kalır; satın alma ebeveyn kapısının arkasında.
