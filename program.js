/* YÖKDİL çalışma programı — dersler ve testler.
   Yeni ders/test eklemek için ilgili haftanın "lessons" dizisine eklenir. */
window.YK_PROG={
exam:"2027-02-28",
examName:"YÖKDİL/1 · Sağlık Bilimleri",
goal:70,
daily:[
 ["45 dk","Kelime","30 yeni kelime + dünkülerin tekrarı"],
 ["60 dk","Dilbilgisi","Haftanın konusu: anlatım + 20 soru"],
 ["60 dk","Test","Konu testleri (haftalık hedefe göre günde ~30 soru)"],
 ["45 dk","Okuma","Okuma Odası'ndan 1–2 makale, bilinmeyen kelimeler listeye"],
 ["30 dk","Yanlış analizi","Her yanlışın nedenini yaz: kelime mi, dilbilgisi mi, dikkat mi?"],
 ["Pazar","Tekrar günü","Haftanın kelimeleri + mini deneme, yeni konu yok"]
],
weeks:[
 {n:1,start:"2026-12-07",end:"2026-12-13",label:"7–13 Ara",stage:"Konu",title:"Zamanlar I: Simple ve Continuous (present, past, future)",vocab:"Hastalık ve belirtiler",target:150,note:"Kelime sorusu taktiği",
  lessons:[
   {id:"h1d1",title:"Ders 1 · Present Simple ve Present Continuous",
    words:["symptom","disease","infection","fever","cause","chronic","acute","severe","mild","affect"],
    html:`
<h4>1) Present Simple (Geniş Zaman)</h4>
<p><b>Ne zaman:</b> Genel doğrular, bilimsel gerçekler, alışkanlıklar. Bilimsel metinlerde en çok kullanılan zaman budur; YÖKDİL'de sürekli karşına çıkar.</p>
<ul>
<li><span lang="en">I / you / we / they</span> → <b lang="en">collect</b></li>
<li><span lang="en">he / she / it</span> → <b lang="en">collects</b> (fiile <b>-s</b> gelir)</li>
<li>Olumsuz: <b lang="en">don't / doesn't</b> + fiil</li>
<li>Soru: <b lang="en">Do / Does</b> + özne + fiil</li>
</ul>
<p class="ex"><i lang="en">Bees <b>produce</b> honey.</i> — Arılar bal üretir.<br><i lang="en">The liver <b>filters</b> the blood.</i> — Karaciğer kanı süzer.</p>
<p><b>Sinyal kelimeler:</b> <span lang="en">always, usually, often, generally, every day, in general, mainly</span></p>

<h4>2) Present Continuous (Şimdiki Zaman)</h4>
<p><b>Ne zaman:</b> Şu an olanlar, bu dönem süren işler ve <b>değişen eğilimler</b>. Sağlık metinlerinde en sık bu son anlamda geçer.</p>
<p><b>Yapı:</b> <span lang="en">am / is / are</span> + fiil<b>-ing</b></p>
<p class="ex"><i lang="en">Antibiotic resistance <b>is increasing</b> worldwide.</i> — Antibiyotik direnci dünya genelinde artmaktadır.</p>
<p><b>Sinyal kelimeler:</b> <span lang="en">now, currently, at present, at the moment, these days, nowadays, increasingly</span></p>

<h4>3) ⚠️ Tuzak: Durum fiilleri (stative verbs)</h4>
<p>Bu fiiller <b>-ing almaz</b>; "şu an" anlamında bile geniş zamanda kalır:<br><b lang="en">contain, consist of, know, believe, need, seem, depend on, belong</b></p>
<p class="ex">✅ <i lang="en">Honey <b>contains</b> sugars.</i> &nbsp; ❌ <i lang="en">Honey is containing sugars.</i></p>

<h4>💡 YÖKDİL taktiği</h4>
<p>Dilbilgisi sorusunda önce boşluğun çevresindeki <b>zaman zarfını</b> bul (<span lang="en">currently, generally, these days</span>…); çoğu zaman cevabı o söyler. Sonra öznenin <b>tekil mi çoğul mu</b> olduğuna bak (<span lang="en">is/are</span>, -s). Dikkat: <i lang="en">the number of …</i> her zaman tekil fiil alır.</p>
`,
    tests:[
     {id:"h1t1",title:"Test 1 · Present Simple / Continuous (15 soru)",questions:[
      {tags:["Genel doğru → Present Simple","Özne-fiil uyumu"],q:"Bees ___ nectar from flowers to make honey.",options:["are collecting","collect","collects","is collecting"],answer:1,explain:"Genel bir doğru → Present Simple. 'Bees' çoğul, fiile -s gelmez: collect."},
      {tags:["Zaman sinyali"],q:"Currently, researchers ___ new treatments for Alzheimer's disease.",options:["develop","develops","are developing","is developing"],answer:2,explain:"'Currently' Present Continuous sinyali; 'researchers' çoğul → are developing."},
      {tags:["Durum fiilleri"],q:"Honey ___ several natural antibacterial compounds.",options:["is containing","contain","contains","are containing"],answer:2,explain:"'Contain' durum fiilidir, -ing almaz. 'Honey' tekil → contains."},
      {tags:["Zaman sinyali","Özne-fiil uyumu"],q:"The number of people with diabetes ___ rapidly these days.",options:["increase","are increasing","is increasing","increased"],answer:2,explain:"'These days' → Present Continuous. Asıl özne 'the number' (tekil) → is increasing. 'The number of' her zaman tekil fiil alır."},
      {tags:["Genel doğru → Present Simple"],q:"Water ___ at 100 °C at sea level.",options:["is boiling","boil","boils","are boiling"],answer:2,explain:"Bilimsel gerçek → Present Simple; 'water' tekil → boils."},
      {tags:["Kelime"],q:"A high ___ is often the first sign of an infection.",options:["cure","fever","vaccine","surgery"],answer:1,explain:"fever = ateş. cure = tedavi/şifa, vaccine = aşı, surgery = ameliyat."},
      {tags:["Kelime"],q:"The patient's symptoms were ___, so she did not need to stay in hospital.",options:["severe","mild","fatal","critical"],answer:1,explain:"mild = hafif. Hastanede kalması gerekmediğine göre belirtiler hafifti. severe = şiddetli, fatal = ölümcül."},
      {tags:["Kelime"],q:"Smoking can ___ lung cancer.",options:["prevent","cure","cause","suffer"],answer:2,explain:"cause = neden olmak. prevent = önlemek, cure = iyileştirmek, suffer = acı çekmek."},
      {tags:["Kelime"],q:"Diabetes is a ___ disease, which means it lasts for a long time.",options:["acute","mild","rare","chronic"],answer:3,explain:"chronic = kronik, süreğen. acute = akut (ani, kısa süreli), rare = nadir."},
      {tags:["Zaman sinyali","Özne-fiil uyumu"],q:"At the moment, the researchers ___ blood samples from 200 cows.",options:["analyse","analyses","is analysing","are analysing"],answer:3,explain:"'At the moment' → Present Continuous; 'researchers' çoğul → are analysing."},
      {tags:["Genel doğru → Present Simple","Soru / olumsuz yapı"],q:"Most viruses ___ outside a host cell.",options:["doesn't reproduce","aren't reproducing","don't reproduce","isn't reproducing"],answer:2,explain:"Genel gerçek → Present Simple; özne çoğul → don't reproduce."},
      {tags:["Soru / olumsuz yapı"],q:"___ antibiotics work against viral infections?",options:["Does","Do","Is","Are"],answer:1,explain:"Present Simple sorusu Do/Does ile; 'antibiotics' çoğul → Do."},
      {tags:["Genel doğru → Present Simple","Özne-fiil uyumu"],q:"This disease mainly ___ children under five.",options:["affect","is affect","affects","are affecting"],answer:2,explain:"Genel durum → Present Simple; 'this disease' tekil → affects."},
      {tags:["Çeviri"],q:"Doğru çeviri: \"The prevalence of obesity is increasing in many countries.\"",type:"Çeviri",options:["Birçok ülkede obezite yaygınlığı artmıştır.","Birçok ülkede obezite yaygınlığı azalmaktadır.","Birçok ülkede obezite yaygınlığı artmaktadır.","Birçok ülkede obezite yaygınlığı artacaktır."],answer:2,explain:"'is increasing' = artmaktadır. A geçmiş, B ters anlam, D gelecek. prevalence = yaygınlık."},
      {tags:["Zaman sinyali","Özne-fiil uyumu"],q:"Right now, the veterinarian ___ the sick calf.",options:["examines","examine","are examining","is examining"],answer:3,explain:"'Right now' → Present Continuous; 'the veterinarian' tekil → is examining."}
     ]}
    ]}
  ]},
 {n:2,start:"2026-12-14",end:"2026-12-20",label:"14–20 Ara",stage:"Konu",title:"Zamanlar II: Perfect tenses + zaman ifadeleri (since, for, by the time, until) + zaman uyumu",vocab:"Tanı ve tedavi",target:200,lessons:[]},
 {n:3,start:"2026-12-21",end:"2026-12-27",label:"21–27 Ara",stage:"Konu",title:"Modals + Passive (edilgen yapı)",vocab:"Araştırma ve yöntem kelimeleri",target:200,lessons:[]},
 {n:4,start:"2026-12-28",end:"2027-01-03",label:"28 Ara–3 Oca",stage:"Konu",title:"If clauses + Wish; Gerund ve Infinitive",vocab:"Akademik fiiller (increase, reduce, indicate…)",target:200,lessons:[]},
 {n:5,start:"2027-01-04",end:"2027-01-10",label:"4–10 Oca",stage:"Konu",title:"Relative clauses + kısaltmalar; Noun clauses",vocab:"Anatomi ve fizyoloji",target:200,lessons:[]},
 {n:6,start:"2027-01-11",end:"2027-01-17",label:"11–17 Oca",stage:"Konu",title:"Bağlaçlar (zıtlık, sebep-sonuç, amaç, ekleme) — en önemli konu",vocab:"Bağlaç ve geçiş ifadeleri",target:200,note:"Çeviri tekniği başlıyor",lessons:[]},
 {n:7,start:"2027-01-18",end:"2027-01-24",label:"18–24 Oca",stage:"Konu",title:"Edatlar, sıfat/zarf, karşılaştırma, quantifiers, zamirler",vocab:"Epidemiyoloji ve mikrobiyoloji",target:150,note:"Cloze test taktiği",lessons:[]},
 {n:8,start:"2027-01-25",end:"2027-01-31",label:"25–31 Oca",stage:"Soru tipleri",title:"Cümle tamamlama, çeviri (İng→Tr, Tr→İng), okuma, anlam bütünlüğünü bozan cümle",vocab:"Phrasal verbs + karışık tekrar",target:200,note:"YÖKDİL başvurusu: Ocak sonu civarı, tarihi ÖSYM'den kontrol et",lessons:[]},
 {n:9,start:"2027-02-01",end:"2027-02-07",label:"1–7 Şub",stage:"Deneme",title:"2 tam deneme (80 soru / 180 dk) + yanlış analizi",vocab:"Yanlışlardan çıkan kelimeler",target:160,lessons:[]},
 {n:10,start:"2027-02-08",end:"2027-02-14",label:"8–14 Şub",stage:"Deneme",title:"3 tam deneme + zayıf konu tekrarı",vocab:"Yanlışlardan çıkan kelimeler",target:240,lessons:[]},
 {n:11,start:"2027-02-15",end:"2027-02-21",label:"15–21 Şub",stage:"Deneme",title:"3 tam deneme + süre çalışması",vocab:"Yanlışlardan çıkan kelimeler",target:240,lessons:[]},
 {n:12,start:"2027-02-22",end:"2027-02-27",label:"22–27 Şub",stage:"Deneme",title:"2 deneme + hafif tekrar; 27 Şubat dinlen",vocab:"Tüm kelime listesi tekrarı",target:160,note:"28 Şubat 2027: YÖKDİL/1 sınavı",lessons:[]}
]};
