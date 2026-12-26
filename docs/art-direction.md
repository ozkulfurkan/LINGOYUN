# Sanat yönü

**Durum:**

- Çocuk profilleri (2–7, 7–12): **C — Oyun Hamuru**, görsel öncelikli ✅ (Furkan, LNG-4)
- Yetişkin profili: **Sırlı Çini** (açık + koyu) — LNG-48 önerisi, kodda uygulandı; Furkan'ın onayını bekliyor. Önceki onaylı tema: **1 — Sözlük** + Gece Nehri koyu mod (LNG-39).

## Yetişkin teması v2 (LNG-48)

Furkan: "Yetişkin modundaki tasarım çok kasvetli, daha tekil tasarımlar oluştur." Sözlük teması siyah mürekkep + tek vurgu + düz yüzeyle fazla ciddi ve soğuk kalıyordu: haritada bitmiş ve şu anki taş aynı renkteydi, kartların gölgesi ve köşesi yoktu. Üç yön aynı iki ekranla (ana sayfa + soru) hazırlandı; her yönün açık ve koyu modu var. Yalnızca token değişir, düzen aynı kalır.

|        | 1 — Sırlı Çini ✅ önerilen                                         | 2 — Akşam Vapuru                                                  | 3 — Fosforlu Defter                                             |
| ------ | ------------------------------------------------------------------ | ----------------------------------------------------------------- | --------------------------------------------------------------- |
| Görsel | ![1](art-direction/adult-direction-1.png)                          | ![2](art-direction/adult-direction-2.png)                         | ![3](art-direction/adult-direction-3.png)                       |
| Fikir  | Çocukların hamuru fırınlanıp sırlanmış: aynı malzeme, olgun hâli   | Boğaz'da gün batımı, vapurda çay                                  | Öğrenci defteri, fosforlu kalem, çıkartma                       |
| Açık   | Bisküvi zemin, kiremit vurgu, İznik turkuazı doğru, kobalt, safran | Şeftali ışıması, gün batımı mercanı, Boğaz petrolü, erik mürekkep | Kâğıt beyazı, kobalt mavi, fosforlu limon, pembe                |
| Koyu   | Kobalt sır gecesi, mercan buton, parlayan turkuaz                  | Mor saat (erik), kayısı buton, nane                               | Gece indigosu, limon buton, nane                                |
| Font   | Bricolage Grotesque + Fraunces italik + Inter Tight                | DM Serif Display + Manrope                                        | Space Grotesk + Instrument Serif italik                         |
| Şekil  | Çini köşesi 12/18/24; alt kenarda ince "sır dudağı"                | Yumuşak 14/22/32; uzun, renkli gün batımı gölgesi                 | Keskin 6/12/16; mürekkep çerçeve, sert kayık gölge              |
| Risk   | —                                                                  | Serif başlık + pembe-mor tonlar bazı kullanıcıya fazla "romantik" | En enerjik ama çocuk temasından en uzak, uzun kullanımda yorucu |

**Seçilen: 1 — Sırlı Çini.** Nedeni: (1) çocuk temasının kardeşi — aynı kil dili (alt kenar + üst parlama), ama daha ince, daha sert, daha az yuvarlak; uygulama tek marka gibi görünür. (2) Türk kültürüne doğal bağ (İznik çinisi, kiremit, safran) klişeye düşmeden yalnızca renk ve malzeme olarak. (3) Renk anlamı kurallara uyar: doğru = turkuaz, yanlış = yumuşak pembe-şeftali, ödül = safran; harita taşlarında bitmiş (turkuaz) ve şu anki (kiremit) artık ayrışıyor. (4) Koyu mod kasvetli lacivert değil, ışıyan kobalt sır.

Token'lar (`src/theme/themes.ts`, `adultBase` / `adultLightTheme` / `adultDarkTheme`):

- Açık: zemin `#F7EBDD` (ışıma `#F6D3B8`), yüzey `#FFF8EF`, metin `#2B1C15`, vurgu kiremit `#BE4A24`, doğru turkuaz `#16786E`, bilgi kobalt `#2C55B0`, ödül safran `#E3A21F`, alt panel kobalt `#1E2A55`.
- Koyu: zemin `#111A38` (ışıma `#233468`), yüzey `#1A2550`, metin `#FBF0E4`, vurgu mercan `#FF8A5B`, doğru turkuaz `#4FD3C2`, bilgi `#86A8FF`, ödül `#F6C14B`.
- Başlık ve kelime **Bricolage Grotesque** ExtraBold, buton Bold (19 px, büyük metin sayılır); örnek cümle **Fraunces** italik (sözlük mirası); arayüz **Inter Tight**. Bricolage'ın Türkçe harfleri doğrulandı (`fonts.test.ts`).
- İmza: "sır dudağı" — her yükseltilmiş yüzeyin altında 3–4 px koyu kenar + 1–2 px üst parlama (`elevation`).
- Henüz yok: doku katmanı (ince sır çatlağı/grain) — bileşen işi gerektirir, ayrı madde olarak önerildi.

Önizleme kaynağı: HTML mock'lar, gerçek bileşenlerin düzeni ve token'larıyla birebir.

## Önceki yetişkin teması (LNG-39, yerini v2 aldı)

![Sözlük açık ve koyu](art-direction/adult-sozluk-modlar.png)

- Düzen ve fontlar iki modda aynı: **Fraunces** (başlık, örnek cümle, italik) + **Inter Tight** (arayüz). Yalnızca renk token'ları değişir.
- Açık mod: kâğıt `#F4EFE4`, mürekkep `#16130F`, vurgu vermilyon `#D9481F`, fosforlu kalem `#F7C9A8`.
- Koyu mod: gece `#0B121C` (üstte `#14263A` ışıması), metin `#E6EDF3`, vurgu nehir turkuazı `#3DD6C6` (hafif parlama), seri amber `#F2B33D`.
- Koyu modda ilerleme çubuğu **akan nehir çizgisi**; açık modda bölümlü çizgi.
- Koddaki vurgu `#C2401A`, silik metin `#6A6255` (WCAG AA için örneklerden biraz koyu).
- Mod seçimi: sistem ayarını izler, ayarlardan elle değiştirilebilir. Çocuk teması tek mod (açık).

## Onaylı çocuk teması

| 2–7 yaş                              | 7–12 yaş                              |
| ------------------------------------ | ------------------------------------- |
| ![2–7](art-direction/c-mini-2-7.png) | ![7–12](art-direction/c-kid-7-12.png) |

- Görsel öncelik: 2–7'de seçenekler resim kartı, soru Zeynep'in sesinden; 7–12'de soru kartının en büyük öğesi resim.
- Fontlar: **DynaPuff** (başlık) + **Baloo 2** (gövde). İlk örnekteki Lilita One ve Fredoka'da `ğ ş İ` olmadığı için değiştirildi.
- Kaynak HTML/SVG: `art-direction/src/`.
- Koddaki renkler (`src/theme/themes.ts`) okunabilirlik için örneklerden biraz koyu: buton `#E64570`, doğru cevap yazısı koyu yeşil `#174536`, silik metin `#765850`.

## Yetişkin teması adayları (LNG-39)

Aynı ekran: B1 kelime, örnek cümle, doğru cevap, aralıklı tekrar bilgisi.

![Yetişkin adayları](art-direction/adult-karsilastirma.png)

|            | 1 — Sözlük                                           | 2 — Gece Nehri                                          | 3 — Ebru Sade                                  |
| ---------- | ---------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------- |
| His        | Güzel basılmış bir sözlük / dergi                    | Odaklanma, gece çalışması                               | Çocuk temasıyla aynı aileden, olgun            |
| Zemin      | Açık kâğıt, siyah mürekkep                           | Koyu lacivert                                           | Fildişi + beyaz kart                           |
| Fontlar    | Fraunces (serif) + Inter Tight                       | Space Grotesk + JetBrains Mono                          | DM Serif Display + Manrope                     |
| Vurgu      | Tek renk: vermilyon + fosforlu kalem altı çizgi      | Parlayan nehir turkuazı; ilerleme çubuğu akan bir nehir | Kartın üstünde ebru şeridi, doğru cevapta ebru |
| Güçlü yanı | En kendine has ve "ciddi"; yetişkinin güveni         | Gece kullanımı rahat; modern                            | Marka bütünlüğü (Nehir ↔ ebru)                 |
| Riski      | Açık zemin gece göz yorabilir (koyu varyant gerekir) | Koyu tema çocuk temasından en uzak                      | Ebru performansı cihazda test edilmeli         |

Kaynak HTML: `art-direction/src/ad*.html` (`FONTS` = `@fontsource` paket klasörü).

## İlk karşılaştırma (üç yön)

Üç yön de aynı ekranla gösterildi: 7–12 yaş, çoktan seçmeli soru, doğru cevap anı, Nehir karakteri.

![Karşılaştırma](art-direction/karsilastirma.png)

|              | A — Kâğıt Nehir                                             | B — Ebru                                               | C — Oyun Hamuru                                 |
| ------------ | ----------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| Doku         | Kâğıt grain, düzensiz kesik kenarlar                        | Ebru akışları (Skia shader)                            | Kil: iç gölge + üst parlama                     |
| Palet        | Krem, nehir turkuazı, zerdeçal, kiremit, mürekkep laciverti | Çivit, turkuaz, mercan, safran, altın                  | Şeftali zemin, nane, ahududu, limon, gök mavisi |
| Başlık fontu | Bricolage Grotesque                                         | Baloo 2                                                | Lilita One + Fredoka                            |
| Ödül birimi  | Kâğıt taş                                                   | Ebru damlası                                           | Hamur boncuğu                                   |
| Güçlü yanı   | El yapımı, sıcak, yetişkine de yakışır                      | En özgün; Türk kültürü + "nehir" adıyla anlam bağı     | En oyuncaklı; 2–7 yaşa en çekici                |
| Riski        | Animasyonda düzensiz kenarlar ek iş                         | Ebru shader performansı düşük Android'de test edilmeli | Yetişkin modunda fazla çocuksu kalabilir        |

Görseller: `art-direction/a-kagit-nehir.png`, `b-ebru.png`, `c-oyun-hamuru.png` (390×844 @2x).
Karakter çizimleri yalnızca stil örneğidir; Zeynep, Nehir ve Kerem'in son tasarımı LNG-30/31'de yapılır.
