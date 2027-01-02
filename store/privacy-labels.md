# App Store — App Privacy ("gizlilik etiketleri")

App Store Connect → Uygulama → **App Privacy** → Get Started. Cevaplar gizlilik politikasıyla (`docs/privacy/`) aynı olmalı.

**Privacy Policy URL:** `https://ozkulfurkan.github.io/LINGOYUN/privacy/` (GitHub Pages açılınca; Settings → Pages → `main` / `docs`).

## "Do you or your third-party partners collect data from this app?" → **Yes**

Sentry çökme raporları, RevenueCat abonelik doğrulaması ve (yalnızca reklam gören ailelerde) Google AdMob istekleri cihazdan çıkar. Profiller, takma adlar ve ilerleme cihazda kalır; toplanmış sayılmaz.

## Seçilecek veri türleri

| Kategori    | Veri türü             | Neden                            |
| ----------- | --------------------- | -------------------------------- |
| Diagnostics | Crash Data            | Sentry                           |
| Diagnostics | Performance Data      | Sentry (izleme örneklemesi)      |
| Diagnostics | Other Diagnostic Data | Sentry                           |
| Location    | Coarse Location       | AdMob (IP adresinden)            |
| Usage Data  | Product Interaction   | AdMob                            |
| Usage Data  | Advertising Data      | AdMob                            |
| Identifiers | Device ID             | AdMob (reklam kimliği değil)     |
| Purchases   | Purchase History      | RevenueCat (LNG-25 ile birlikte) |

Diğer bütün kategoriler (Contact Info, Health, Financial, Sensitive Info, Contacts, User Content, Browsing/Search History, Other Data) → **seçme**.

## Her veri türü için aynı cevaplar

- **Purposes:** App Functionality; AdMob satırları için **Third-Party Advertising**
- AdMob satırlarını göndermeden önce Google'ın güncel listesiyle karşılaştır: <https://developers.google.com/admob/ios/privacy/data-disclosure>
- **Linked to the user's identity?** → **No** (RevenueCat anonim kimlik kullanır)
- **Used for tracking?** → **No** (reklamlar kişiselleştirilmez, IDFA istenmez)

## Ek ayarlar

- Sentry → lingoyun → Settings → Security & Privacy → **"Prevent Storing of IP Addresses" açık** (politika bunu söylüyor).
- Yaş derecelendirmesi anketinde **Advertising → Yes** (LNG-68).
- Kategori: **Education** (Kids kategorisi değil); yaş derecelendirmesi 12+ (yetişkin örneklerinde sigara ve alkol geçiyor; 2026-12-27).
