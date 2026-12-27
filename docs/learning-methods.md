# Öğrenme yöntemleri: kanıtı olanlar ve LINGOYUN'a karşılıkları (LNG-49)

Bu belge, dil öğreniminde etkisi araştırmalarla gösterilmiş yöntemleri ve her birinin uygulamaya nasıl girdiğini (ya da girebileceğini) özetler. Kaynaklar sonda. "Var" = uygulamada çalışıyor, "Öneri" = backlog'a önerildi.

## 1. Yöntemler

| #   | Yöntem                                                 | Kanıt (özet)                                                                                                                                                                                                          | LINGOYUN'da                                                                          | Durum           |
| --- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------- |
| 1   | **Aralıklı tekrar** (spaced repetition)                | Aynı süre çalışmayı günlere yaymak, tek seferde çalışmaktan belirgin biçimde daha kalıcı (Cepeda vd. 2006, 254 çalışmanın meta-analizi).                                                                              | Leitner kutuları + günlük tekrar kartı.                                              | Var             |
|     | Geliştirme                                             | Aralıkları kişiye göre ayarlayan algoritma (FSRS benzeri: her kelimenin unutma hızı ayrı hesaplanır); gramer konularını da tekrara sokmak.                                                                            | `srs/` içinde saf fonksiyon.                                                         | Öneri           |
| 2   | **Geri çağırma pratiği** (testing effect)              | Tekrar okumak yerine kendini test etmek uzun vadede çok daha iyi hatırlatır (Roediger ve Karpicke 2006). Üretmek (yazmak, söylemek) tanımaktan (şık seçmekten) daha güçlü.                                            | Yazma, harf dizme, cümle kurma, boşluk doldurma.                                     | Var             |
|     | Geliştirme                                             | "Önce aklından söyle" anı: şıklar 2 sn gecikmeli gelir; öğrenen kelimeyi kafasında çağırır. Kelime ilerledikçe seçmeli → yazma → konuşma sırası.                                                                      | Adım kurgusunda (path/step).                                                         | Öneri           |
| 3   | **Karışık çalışma** (interleaving)                     | Konuları karıştırarak çalışmak, benzerleri ayırt etmeyi öğretir; ikinci dilde gramer için de gösterildi (Rohrer ve Taylor 2007; Nakata ve Suzuki 2019).                                                               | Tema sınavı önceki adımları karıştırır.                                              | Kısmen          |
|     | Geliştirme                                             | "Karışık tekrar" turu: farklı temalardan kelimeler + kazanılmış gramer rozetlerinden sorular aynı turda.                                                                                                              | Yeni tur türü.                                                                       | Öneri           |
| 4   | **Anlaşılır girdi ve kademeli okuma** (graded reading) | Bir metni rahat anlamak için kelimelerin yaklaşık %95–98'ini bilmek gerekir (Hu ve Nation 2000). Seviyeye uygun bol okuma kelime ve akıcılık kazandırır.                                                              | Hikâye modu: seviyeye göre masal ve makaleler, bilinmeyen kelimeye dokununca anlamı. | Sıradaki iş     |
| 5   | **Dinleyerek okuma** (reading while listening)         | Metni seslendirmesiyle birlikte okumak, yalnız okumaya göre okuma hızını ve anlamayı artırır (Chang ve Millett 2015).                                                                                                 | Hikâye modunda ses + vurgulanan metin.                                               | Sıradaki iş     |
| 6   | **Açık gramer öğretimi + pratik**                      | Kuralı açıkça anlatıp ardından pratik yaptırmak, örtük öğrenmeden daha etkili ve kalıcı (Norris ve Ortega 2000; Spada ve Tomita 2010).                                                                                | Gramer sayfası: konu anlatımı + 4 kademeli sınav + rozet.                            | Var (LNG-49)    |
| 7   | **Açıklamalı düzeltici geri bildirim**                 | Hataya yalnız "yanlış" demek yerine nedenini söylemek öğrenmeyi artırır (Li 2010; Lyster ve Saito 2010).                                                                                                              | Gramer sorularında "neden" notu; kelime sorularında `note`.                          | Var             |
|     | Geliştirme                                             | Yazma sorularında sık yapılan hata türlerine (ör. -s takısı, a/an) özel açıklama.                                                                                                                                     | answer-check                                                                         | Öneri           |
| 8   | **Üretim (output) ve konuşma**                         | Öğrenenin konuşmaya zorlanması eksiklerini fark ettirir (Swain 1985). Gölgeleme (shadowing) akıcılığı ve telaffuzu geliştirir (Hamada 2016). Telaffuz öğretimi ölçülebilir kazanç sağlar (Lee, Jang ve Plonsky 2015). | Henüz yok.                                                                           | Öneri (bölüm 2) |
| 9   | **Resim + kelime** (dual coding)                       | Sözel bilgiyi görselle eşlemek hatırlamayı artırır (Paivio).                                                                                                                                                          | 2–7 yaşta 300 resimli kelime.                                                        | Var             |
| 10  | **Kalıp sözler** (chunks, collocations)                | Kelimeleri tek tek değil kalıp halinde öğrenmek akıcılığı artırır (Boers ve Lindstromberg 2012).                                                                                                                      | Deyim temaları.                                                                      | Kısmen          |
|     | Geliştirme                                             | "make a decision", "take a photo" gibi eşdizim kartları; yanlış eşleşmeler (do a decision) tuzak şık olur.                                                                                                            | İçerik + quiz                                                                        | Öneri           |
| 11  | **Kısa, düzenli oturumlar ve mobil öğrenme**           | Mobil cihazla öğrenmenin orta düzeyde olumlu etkisi var (Sung, Chang ve Yang 2015). Kısa ve sık çalışmak aralıklı tekrarın doğal sonucu.                                                                              | 18 soruluk adımlar, seri, günlük tekrar.                                             | Var             |

## 2. Konuşma (speaking) için öneri

Telaffuz ve konuşma üç aşamada eklenebilir; her aşama tek başına işe yarar.

### Aşama 1 — Dinle, kaydet, karşılaştır (sunucu yok, en düşük risk)

- **Gölgeleme:** Cümleyi dinle → kendi sesini kaydet → ikisini art arda dinle → "benzer / biraz farklı / çok farklı" diye kendini değerlendir.
- **Yavaş mod:** Mevcut yavaş dinleme düğmesi kullanılır.
- **Teknik:** Kayıt için `expo-audio` (zaten projede). Ses telefonda kalır, hiçbir yere gönderilmez.
- **Çocuk profili:** Mikrofon izni ebeveyn kapısının arkasında açılır.

### Aşama 2 — Söyle ve kontrol et (cihaz üstü konuşma tanıma)

- Adımlara **"Söyle"** sorusu eklenir: Türkçe anlam gösterilir, öğrenen İngilizcesini söyler.
- Tanınan metin mevcut cevap karşılaştırıcıyla (`answer-check`, eş anlamlılar dahil) denetlenir; yanlış söylenen kelime kırmızı gösterilir.
- **Teknik:** iOS'ta `SFSpeechRecognizer`, Android'de `SpeechRecognizer`. Expo için topluluk modülü `expo-speech-recognition` kullanılabilir (development build gerekir; uyumluluğu kurulumdan önce kontrol edilecek).
- **Gizlilik:** Çocuklarda yalnızca **cihaz üstü** tanıma (`requiresOnDeviceRecognition`). Desteklemeyen cihazda Aşama 1'e düşülür.
- **Ek etkinlikler:**
  - Türk konuşanların zorlandığı **ses çiftleri:** th/t ("three/tree"), w/v ("wine/vine"), kısa/uzun i ("ship/sheep").
  - **Hikâye modunda sesli okuma.**

### Aşama 3 — Telaffuz puanı (yalnız yetişkin, ücretli servis)

- Azure Konuşma Servisi'nin **Pronunciation Assessment** özelliği her ses ve kelime için doğruluk, akıcılık ve tamlık puanı verir. Seslendirme için zaten Azure kullanıyoruz.
- Anahtar uygulamaya konmaz: küçük bir sunucu (proxy) gerekir.
- **Maliyet:** dakika başına ücret.
- **Gizlilik:** Ses buluta gider; KVKK metni ve onay gerekir.
- Çocuk profillerinde **kapalı** kalmalı.

### Aşama 4 (ileride) — Rol yapma diyalogları

- Restoran, otel, iş görüşmesi gibi kısa senaryolar. Öğrenen her repliği iki cevaptan birini **söyleyerek** seçer; konuşma dallanır.
- Aşama 2'nin tanıma altyapısını kullanır.

**Furkan'dan beklenen karar:** Aşama 1 hemen yapılabilir. Aşama 2 için yeni paket (`expo-speech-recognition`) onayı, Aşama 3 için sunucu ve bütçe kararı gerekiyor.

## Kaynaklar

- Boers, F. ve Lindstromberg, S. (2012). Experimental and intervention studies on formulaic sequences in a second language. _Annual Review of Applied Linguistics_, 32.
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T. ve Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. _Psychological Bulletin_, 132(3).
- Hamada, Y. (2016). Shadowing: Who benefits and how? _Language Teaching Research_, 20(1).
- Hu, M. ve Nation, I. S. P. (2000). Unknown vocabulary density and reading comprehension. _Reading in a Foreign Language_, 13(1).
- Lee, J., Jang, J. ve Plonsky, L. (2015). The effectiveness of second language pronunciation instruction: A meta-analysis. _Applied Linguistics_, 36(3).
- Li, S. (2010). The effectiveness of corrective feedback in SLA: A meta-analysis. _Language Learning_, 60(2).
- Lyster, R. ve Saito, K. (2010). Oral feedback in classroom SLA: A meta-analysis. _Studies in Second Language Acquisition_, 32(2).
- Nakata, T. ve Suzuki, Y. (2019). Mixing grammar exercises facilitates long-term retention: Effects of blocking, interleaving, and increasing practice. _The Modern Language Journal_, 103(3).
- Norris, J. M. ve Ortega, L. (2000). Effectiveness of L2 instruction: A research synthesis and quantitative meta-analysis. _Language Learning_, 50(3).
- Roediger, H. L. ve Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. _Psychological Science_, 17(3).
- Rohrer, D. ve Taylor, K. (2007). The shuffling of mathematics problems improves learning. _Instructional Science_, 35.
- Spada, N. ve Tomita, Y. (2010). Interactions between type of instruction and type of language feature: A meta-analysis. _Language Learning_, 60(2).
- Sung, Y.-T., Chang, K.-E. ve Yang, J.-M. (2015). How effective are mobile devices for language learning? A meta-analysis. _Educational Research Review_, 16.
- Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output in its development. _Input in Second Language Acquisition_ içinde.
- Chang, A. C.-S. ve Millett, S. (2015). Improving reading rates and comprehension through audio-assisted extensive reading for beginner learners. _System_, 52.
