# Mağaza dosyaları

- `listings.json` — App Store ve Play metinleri (TR, EN). Karakter sınırlarını `listings.test.ts` denetler.
- `privacy-labels.md` — App Store "App Privacy" cevapları.
- `data-safety.md` — Play "Veri güvenliği" ve Aileler politikası cevapları.
- Gizlilik politikası: `docs/privacy/index.html` (EN), `docs/privacy/tr.html` (TR). Geliştirici Furkan Özkul, iletişim ozkulfurkann@gmail.com, yürürlük 11 Kasım 2026. Adres: `https://ozkulfurkan.github.io/LINGOYUN/privacy/` (Türkçe: `…/privacy/tr.html`); uygulamadaki bağlantı `src/lib/links.ts`.

GitHub Pages (Furkan): repo → Settings → Pages → Source: `main` dalı, `/docs` klasörü. Politika değişirse yürürlük tarihini de güncelle.

Destek sayfası (App Store "Support URL", Play "Web sitesi"): `https://ozkulfurkan.github.io/LINGOYUN/support/` (`docs/support/index.html`, TR + EN: iletişim e-postası, deneme, iptal, geri yükleme, veriler, ebeveyn sorusu). Uygulamadaki menü adları değişirse bu sayfayı da güncelle.

## İkon

Kaynak: `assets/source/glyph.svg` (haritadaki nehir L harfi oluyor, taş da oynat düğmesi; Furkan seçti, 2026-12-27) ve tek renkli Android ikonu için `glyph-monochrome.svg`. Düzenledikten sonra bütün boyutları üret:

```bash
node scripts/generate-icons.mjs
```

Çıktılar: `assets/icon.png` (iOS, 1024), Android uyarlanabilir ikon (`android-icon-foreground/background/monochrome.png`), `assets/splash-icon.png` (açılış ekranı), `assets/favicon.png`, `store/graphics/play-icon-512.png` (Play listesi). Yerelde: `NODE_PATH=$(npm root -g) node scripts/generate-icons.mjs` (Playwright + Chromium gerekir).

## Ekran görüntüleri

> Karar (Furkan, 2026-11-13): yalnızca **Türkçe** görüntüler yüklenir (`store/screenshots/tr-TR/`). İngilizce mağaza sayfasına ayrı görüntü yüklenmez; App Store ana dilin (Türkçe) görüntülerini kullanır. `listings.json`'daki İngilizce başlıklar ileride gerekirse diye duruyor.

1. Görüntüler iOS simülatöründe, örnek profillerle alınır (2026-12-27): `store-screenshots` dalına push edilince GitHub Actions uygulamayı derler, `scripts/capture/scenes.txt` içindeki ekranları çeker ve `shots` çıktısına koyar. Telefondan (dil Türkçe) alınan görüntüler de olur. Sıra `listings.json` → `screenshotCaptions` ile aynı:

   | No  | Ekran                                          | Sahne               |
   | --- | ---------------------------------------------- | ------------------- |
   | 01  | Tema haritası (7–12), birkaç tema geçilmiş     | `01-kid-map`        |
   | 02  | 2–7 yaş, resmi bul: Nehir üstte, 4 resim       | `06-mini-game-b`    |
   | 03  | Hikâye okunurken, okunan cümle işaretli (7–12) | `09-kid-story`      |
   | 04  | Balık tut oyunu (7–12)                         | `13-fishing`        |
   | 05  | Yetişkin haritası, koyu mod                    | `03-adult-map-dark` |
   | 06  | Çıkartma albümü                                | `08-album`          |

2. Dosyaları koy: `store/screenshots/raw/tr-TR/01.png … 06.png` (`.jpg` de olur; repoya girmez).
3. Çalıştır:

   ```bash
   node scripts/frame-screenshots.mjs
   ```

4. Çıktı: `store/screenshots/<dil>/app-store/*.png` (1290×2796) ve `store/screenshots/<dil>/play/*.png` (1080×1920). Başlık DynaPuff fontuyla, hamur temasında.

> App Store için ekranlar iPhone'dan alınmalı (Apple ekranların iOS görünümünü yansıtmasını ister).

Satın alma ürünlerinin inceleme görüntüsü (paket ekranı, müşteri görmez): `node scripts/asc-review-screenshot.mjs <dosya.png>`.
