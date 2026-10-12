// Blog posts live here as plain data, one entry per post with an English and a
// Turkish version. Blocks are rendered by components/PostBody.tsx.

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'quote'; text: string }

export type PostContent = {
  title: string
  summary: string
  blocks: Block[]
}

export type Post = {
  slug: string
  date: string
  readingMinutes: number
  en: PostContent
  tr: PostContent
}

// Newest first.
export const posts: Post[] = [
  {
    slug: 'teaching-my-ai-assistant-from-its-own-mistakes',
    date: '2026-10-12',
    readingMinutes: 5,
    en: {
      title: 'Teaching my AI assistant from its own mistakes',
      summary:
        'A coding assistant starts every session from zero. This is the system I use to carry lessons from one session into the next, what it has collected in five weeks, and the part I haven\'t done yet.',
      blocks: [
        {
          type: 'p',
          text: 'An AI coding assistant doesn\'t remember yesterday. If it made a mistake last week and I corrected it, the correction is gone the next time I open a session. Over a few projects I noticed the same kinds of mistakes coming back, and I was spending my time re-explaining things instead of building.',
        },
        { type: 'h2', text: 'The setup' },
        {
          type: 'p',
          text: 'I use task-observer, an open-source skill for Claude Code written by Eoghan Henn (CC BY 4.0). A global instruction file tells the assistant to load it at the start of every session, check the log for lessons that apply, and, after each task, report what it logged. The point is that noticing a lesson is no longer something I have to remember to do.',
        },
        {
          type: 'p',
          text: 'Each lesson is one small file with three parts: what happened, what should change, and the general principle. The principle is the field that matters most, and it has to pass a simple test: would it still make sense in a different project? If not, it is a fix for one task, not a lesson.',
        },
        { type: 'h2', text: 'What five weeks produced' },
        {
          type: 'p',
          text: 'Since 7 September 2026 the log has collected 36 observations. Most of them group around two themes that I didn\'t plan but that clearly describe how I work: checking that what the code claims is actually true (13 observations), and measuring performance correctly (11). Some of them came straight out of the projects on this site:',
        },
        {
          type: 'ul',
          items: [
            '"A measuring instrument must be validated before its numbers are believed, especially when they look consistent." This came from Halcyon\'s latency benchmark, where three different measuring mistakes each produced a confident, wrong number.',
            '"Benchmarks pace differently than users do." Also Halcyon: back-to-back requests showed 140 ms, while real conversations took 2.2 seconds because the GPU went to sleep in the pauses.',
            '"Run the same configuration twice before comparing configurations." Two identical runs of a speech benchmark disagreed by more than ten points, and fixing that reversed an earlier conclusion.',
            '"Every figure quoted in docs or UI that derives from data should be generated from it." In PerfHub, hand-typed numbers had gone stale in five places at once; the site footer still said 106 measurements and 9.0% error when the real set was 577 at 6.9%.',
          ],
        },
        { type: 'h2', text: 'A lesson that moved to a new project' },
        {
          type: 'p',
          text: 'The last rule is why the PerfHub numbers on this portfolio aren\'t typed by hand. When the site is built, it reads them from PerfHub\'s README, where they are regenerated from the data and checked in CI. The lesson came from one project and was applied to another without me having to bring it up.',
        },
        {
          type: 'p',
          text: 'Building this site added new ones. I wanted the PerfHub section to stay exactly as it was while everything around it changed. Its source file was untouched, but a font or a global style can still change how a component looks. So before the redesign, the computed styles of all 28 elements in that section were recorded, and compared again at the end: zero differences, with a control run showing the comparison could detect one. That became an observation too: "don\'t touch this part" is checked on what the page renders, not on whether a file changed.',
        },
        { type: 'h2', text: 'What I haven\'t done yet' },
        {
          type: 'p',
          text: 'The log is supposed to feed a regular review in which observations become updates to the assistant\'s skills, or get rejected. I haven\'t run that review yet, so all 36 are still waiting. Collecting lessons is the easy half; deciding which ones deserve to become rules, and deleting the ones that don\'t, is the half that actually changes how the assistant behaves. That review is next, and I\'ll write about what survives it.',
        },
        { type: 'h2', text: 'What I take from it' },
        {
          type: 'p',
          text: 'Working with an AI assistant is less about writing the perfect prompt and more about building the loop around it: a place where mistakes are written down, a test for whether a lesson is general, and a moment where someone decides what becomes a rule. The assistant writes the observations. Deciding what to do with them is my job.',
        },
      ],
    },
    tr: {
      title: 'Yapay zeka asistanıma kendi hatalarından öğretmek',
      summary:
        'Bir kodlama asistanı her oturuma sıfırdan başlar. Bir oturumdan çıkan dersleri bir sonrakine taşımak için kullandığım sistemi, beş haftada neler biriktirdiğini ve henüz yapmadığım kısmı anlatıyorum.',
      blocks: [
        {
          type: 'p',
          text: 'Bir yapay zeka kodlama asistanı dünü hatırlamaz. Geçen hafta bir hata yaptıysa ve ben düzelttiysem, bir sonraki oturumda o düzeltme yok olur. Birkaç projede aynı tür hataların geri geldiğini fark ettim; geliştirmek yerine aynı şeyleri yeniden anlatmakla vakit geçiriyordum.',
        },
        { type: 'h2', text: 'Kurulum' },
        {
          type: 'p',
          text: 'Eoghan Henn\'in yazdığı açık kaynaklı bir Claude Code skill\'i olan task-observer\'ı (CC BY 4.0) kullanıyorum. Genel bir talimat dosyası, asistana her oturumun başında bunu yüklemesini, işe yarayacak dersler için kaydı kontrol etmesini ve her görevden sonra neyi kaydettiğini raporlamasını söylüyor. Amaç şu: bir dersi fark etmek artık benim hatırlamam gereken bir şey değil.',
        },
        {
          type: 'p',
          text: 'Her ders üç bölümlük küçük bir dosya: ne oldu, ne değişmeli ve genel ilke. En önemli alan ilke ve basit bir testten geçmesi gerekiyor: başka bir projede de anlamlı olur mu? Olmuyorsa bu bir ders değil, tek bir görevin düzeltmesidir.',
        },
        { type: 'h2', text: 'Beş haftada ne birikti' },
        {
          type: 'p',
          text: '7 Eylül 2026\'dan bu yana kayıtta 36 gözlem birikti. Çoğu, planlamadığım ama nasıl çalıştığımı açıkça anlatan iki temada toplanıyor: kodun iddia ettiği şeyin gerçekten doğru olup olmadığını kontrol etmek (13 gözlem) ve performansı doğru ölçmek (11). Bazıları doğrudan bu sitedeki projelerden çıktı:',
        },
        {
          type: 'ul',
          items: [
            '"Bir ölçüm aracına, rakamlarına inanmadan önce doğrulanmalı; özellikle de rakamlar tutarlı görünüyorsa." Bu, Halcyon\'un gecikme benchmarkından çıktı; orada üç farklı ölçüm hatası, her biri kendinden emin ama yanlış bir rakam üretti.',
            '"Benchmarklar kullanıcılardan farklı bir tempoda çalışır." Yine Halcyon: art arda istekler 140 ms gösteriyordu, gerçek konuşmalar ise 2,2 saniye sürüyordu çünkü ekran kartı aradaki duraklamalarda uykuya geçiyordu.',
            '"Ayarları karşılaştırmadan önce aynı ayarı iki kez çalıştır." Bir konuşma benchmarkının iki aynı çalıştırması on puandan fazla farklı çıktı ve bunu düzeltmek daha önceki bir sonucu tersine çevirdi.',
            '"Belgelerde veya arayüzde veriden türetilen her rakam veriden üretilmeli." PerfHub\'da elle yazılmış rakamlar aynı anda beş yerde eskimişti; site altbilgisi hâlâ 106 ölçüm ve %9,0 hata diyordu, gerçek veri seti ise 577 ölçüm ve %6,9 idi.',
          ],
        },
        { type: 'h2', text: 'Başka bir projeye taşınan bir ders' },
        {
          type: 'p',
          text: 'Son kural, bu portfolyodaki PerfHub rakamlarının elle yazılmamasının sebebi. Site build edilirken bu rakamlar PerfHub\'ın README\'sinden okunuyor; orada da veriden yeniden üretiliyor ve CI\'da kontrol ediliyor. Ders bir projeden çıktı ve benim hatırlatmama gerek kalmadan başka bir projeye uygulandı.',
        },
        {
          type: 'p',
          text: 'Bu siteyi yapmak yenilerini de ekledi. Etrafındaki her şey değişirken PerfHub bölümünün tam olarak aynı kalmasını istedim. Kaynak dosyasına dokunulmamıştı ama bir yazı tipi ya da genel bir stil, bileşenin görünüşünü yine de değiştirebilir. Bu yüzden yeniden tasarımdan önce o bölümdeki 28 öğenin hesaplanmış stilleri kaydedildi ve sonunda yeniden karşılaştırıldı: sıfır fark; bir kontrol çalıştırması da karşılaştırmanın farkı yakalayabildiğini gösterdi. Bu da bir gözlem oldu: "bu kısma dokunma" kuralı, bir dosyanın değişip değişmediğine değil, sayfanın ne çizdiğine bakılarak doğrulanır.',
        },
        { type: 'h2', text: 'Henüz yapmadığım şey' },
        {
          type: 'p',
          text: 'Kaydın düzenli bir gözden geçirmeyi beslemesi gerekiyor: gözlemler ya asistanın skill\'lerinde güncellemeye dönüşüyor ya da reddediliyor. Bu gözden geçirmeyi henüz yapmadım, yani 36 gözlemin hepsi hâlâ bekliyor. Ders toplamak işin kolay yarısı; hangilerinin kural olmayı hak ettiğine karar vermek ve etmeyenleri silmek, asistanın davranışını gerçekten değiştiren yarısı. Sıradaki adım bu gözden geçirme; neyin ayakta kaldığını da yazacağım.',
        },
        { type: 'h2', text: 'Bundan çıkardığım' },
        {
          type: 'p',
          text: 'Bir yapay zeka asistanıyla çalışmak mükemmel prompt\'u yazmaktan çok, etrafındaki döngüyü kurmakla ilgili: hataların yazıldığı bir yer, bir dersin genel olup olmadığını anlamak için bir test ve neyin kural olacağına birinin karar verdiği bir an. Gözlemleri asistan yazıyor. Onlarla ne yapılacağına karar vermek benim işim.',
        },
      ],
    },
  },
  {
    slug: 'how-i-build-with-an-ai-coding-assistant',
    date: '2026-10-12',
    readingMinutes: 5,
    en: {
      title: 'How I build software with an AI coding assistant',
      summary:
        'Most of the code in my two biggest projects was written together with Claude Code. Here is how I split the work, and four times when checking the output mattered more than writing it.',
      blocks: [
        {
          type: 'p',
          text: 'Most of the code in Halcyon and PerfHub was written together with Claude Code, an AI coding assistant. You can see it in the commit history: those commits carry a "Co-Authored-By" line. I would rather say that plainly than leave it for someone to discover, so this post is about what that collaboration looks like in practice.',
        },
        {
          type: 'p',
          text: 'The short version: the assistant makes it cheap to produce code, tests and documentation. That moves the hard part somewhere else, to deciding what "correct" means and proving that what was produced actually is. That part is mine.',
        },
        { type: 'h2', text: 'I define what "done" means before anything is written' },
        {
          type: 'p',
          text: 'PerfHub estimates frame rates for PC hardware. A model like that can always print a number; the question is how wrong the number is. So the definition of done was never "the page shows FPS". It was "every figure we publish is measured against recorded benchmarks, including on games the model has never seen". The README figures are regenerated from the data by a script, and CI fails if one of them goes stale. Games that were never measured are labelled as estimates, with their tested error next to them.',
        },
        { type: 'h2', text: 'Plausible output is not evidence' },
        {
          type: 'p',
          text: 'An early Halcyon benchmark reported almost exactly 3.7 seconds on every input. The numbers looked consistent, which is what made them suspicious. It turned out the benchmark abandoned each response stream after the first sentence while the server kept generating, so every measurement queued behind the previous one. The tool was measuring itself.',
        },
        {
          type: 'quote',
          text: 'Suspiciously uniform numbers were the clue. A result that looks too clean deserves a second instrument.',
        },
        { type: 'h2', text: 'Test the way people actually use it' },
        {
          type: 'p',
          text: 'Another benchmark said the language model answered in 140 ms. In real use, the first answer took 2.2 seconds. Both were right. The benchmark sent requests back to back; a person pauses to speak and listen, and in that gap the laptop GPU drops into a low-power state that takes about two seconds to leave. The fix was to wake the GPU the moment you start speaking, so the wake-up overlaps with time that is already being spent.',
        },
        { type: 'h2', text: 'Make a measurement repeatable before comparing anything' },
        {
          type: 'p',
          text: 'Two runs of Halcyon\'s speech-recognition benchmark with identical settings disagreed by more than ten points of error rate. There were three hidden sources of randomness: the speech synthesiser that generated the test audio, Whisper\'s retries on noisy audio, and background noise that depended on the order clips were generated in. With all three pinned, two runs now produce identical tables, and one earlier conclusion reversed.',
        },
        { type: 'h2', text: 'Look for things that work by accident' },
        {
          type: 'p',
          text: 'GPU speech recognition in Halcyon worked only because PyTorch happened to be imported first and had already loaded an NVIDIA library that faster-whisper needed. Measuring Whisper on its own crashed. The dependency is now explicit instead of depending on import order. Code that works for a reason nobody wrote down will stop working for a reason nobody can find.',
        },
        { type: 'h2', text: 'What I keep for myself' },
        {
          type: 'ul',
          items: [
            'Choosing the problem and deciding what "working" means.',
            'Reviewing every change before it is committed.',
            'Running the measurements myself. A number goes into a README only after I have reproduced it.',
            'Fundamentals: algorithms, data structures, OOP and SQL, which I practise by hand in coursework and in small Java projects.',
          ],
        },
        { type: 'h2', text: 'What comes next' },
        {
          type: 'p',
          text: 'Next I want to experiment with several agents working together on one task. I expect the same rule to hold, only more so: the more output gets produced automatically, the more each claim needs a check that does not come from the same place as the claim.',
        },
      ],
    },
    tr: {
      title: 'Bir yapay zeka kodlama asistanıyla nasıl yazılım geliştiriyorum',
      summary:
        'En büyük iki projemdeki kodun çoğunu Claude Code ile birlikte yazdım. İşi nasıl bölüştüğümüzü ve çıktıyı kontrol etmenin yazmaktan daha önemli olduğu dört durumu anlatıyorum.',
      blocks: [
        {
          type: 'p',
          text: 'Halcyon ve PerfHub\'daki kodun büyük kısmını bir yapay zeka kodlama asistanı olan Claude Code ile birlikte yazdım. Bunu commit geçmişinde görebilirsiniz: bu commit\'lerde "Co-Authored-By" satırı var. Birinin bunu kendisinin keşfetmesini beklemek yerine açıkça söylemeyi tercih ederim; bu yazı da bu iş birliğinin pratikte neye benzediği hakkında.',
        },
        {
          type: 'p',
          text: 'Kısaca: asistan kod, test ve dokümantasyon üretmeyi ucuzlatıyor. Bu da zor kısmı başka bir yere taşıyor: "doğru"nun ne demek olduğuna karar vermek ve üretilen şeyin gerçekten doğru olduğunu kanıtlamak. O kısım benim.',
        },
        { type: 'h2', text: '"Bitti"nin ne demek olduğunu tek satır yazılmadan önce belirlerim' },
        {
          type: 'p',
          text: 'PerfHub PC donanımı için kare hızı tahmin ediyor. Böyle bir model her zaman bir sayı basabilir; asıl soru o sayının ne kadar yanlış olduğu. Bu yüzden bitti tanımı hiçbir zaman "sayfa FPS gösteriyor" olmadı. Tanım şuydu: "yayınladığımız her rakam, modelin hiç görmediği oyunlar dahil, kayıtlı benchmarklarla ölçülmüş olmalı." README\'deki rakamlar bir script ile veriden yeniden üretiliyor ve biri eskirse CI hata veriyor. Hiç ölçülmemiş oyunlar, test edilmiş hata payıyla birlikte tahmin olarak etiketleniyor.',
        },
        { type: 'h2', text: 'Makul görünen çıktı kanıt değildir' },
        {
          type: 'p',
          text: 'Halcyon\'un ilk benchmarklarından biri her girdide neredeyse tam olarak 3,7 saniye raporluyordu. Rakamlar tutarlı görünüyordu ve onları şüpheli yapan da buydu. Meğer benchmark her yanıt akışını ilk cümleden sonra bırakıyormuş, sunucu ise üretmeye devam ediyormuş; böylece her ölçüm bir öncekinin arkasında kuyruğa giriyormuş. Araç kendini ölçüyordu.',
        },
        {
          type: 'quote',
          text: 'Şüpheli derecede düzgün rakamlar ipucuydu. Fazla temiz görünen bir sonuç ikinci bir ölçüm aracını hak eder.',
        },
        { type: 'h2', text: 'İnsanların gerçekten kullandığı gibi test et' },
        {
          type: 'p',
          text: 'Başka bir benchmark dil modelinin 140 ms\'de cevap verdiğini söylüyordu. Gerçek kullanımda ilk cevap 2,2 saniye sürdü. İkisi de doğruydu. Benchmark istekleri art arda gönderiyordu; bir insan ise konuşmak ve dinlemek için duraklıyor, bu arada dizüstü bilgisayarın ekran kartı düşük güç moduna geçiyor ve oradan çıkması yaklaşık iki saniye sürüyor. Çözüm, ekran kartını konuşmaya başladığınız anda uyandırmaktı; böylece uyanma süresi zaten harcanan zamanla örtüşüyor.',
        },
        { type: 'h2', text: 'Bir şeyi karşılaştırmadan önce ölçümü tekrarlanabilir yap' },
        {
          type: 'p',
          text: 'Halcyon\'un konuşma tanıma benchmarkının aynı ayarlarla iki çalıştırması hata oranında on puandan fazla farklı çıktı. Üç gizli rastgelelik kaynağı vardı: test sesini üreten ses sentezleyici, Whisper\'ın gürültülü seste yaptığı yeniden denemeler ve kliplerin üretilme sırasına bağlı arka plan gürültüsü. Üçü de sabitlenince iki çalıştırma artık aynı tabloyu üretiyor ve daha önceki bir sonuç tersine döndü.',
        },
        { type: 'h2', text: 'Tesadüfen çalışan şeyleri ara' },
        {
          type: 'p',
          text: 'Halcyon\'da ekran kartı üzerindeki konuşma tanıma, yalnızca PyTorch önce import edildiği ve faster-whisper\'ın ihtiyaç duyduğu bir NVIDIA kütüphanesini zaten yüklediği için çalışıyordu. Whisper tek başına ölçülünce çöktü. Bu bağımlılık artık import sırasına bırakılmıyor, açıkça tanımlı. Kimsenin yazmadığı bir sebeple çalışan kod, kimsenin bulamayacağı bir sebeple çalışmayı bırakır.',
        },
        { type: 'h2', text: 'Kendime sakladıklarım' },
        {
          type: 'ul',
          items: [
            'Problemi seçmek ve "çalışıyor"un ne demek olduğuna karar vermek.',
            'Commit edilmeden önce her değişikliği gözden geçirmek.',
            'Ölçümleri kendim çalıştırmak. Bir rakam ancak ben yeniden ürettikten sonra README\'ye girer.',
            'Temeller: algoritmalar, veri yapıları, OOP ve SQL. Bunları derslerde ve küçük Java projelerinde elle çalışırım.',
          ],
        },
        { type: 'h2', text: 'Sırada ne var' },
        {
          type: 'p',
          text: 'Sırada birden fazla ajanın tek bir görev üzerinde birlikte çalıştığı denemeler var. Aynı kuralın orada daha da geçerli olacağını düşünüyorum: otomatik üretilen çıktı arttıkça, her iddianın, iddiayla aynı yerden gelmeyen bir kontrole ihtiyacı artar.',
        },
      ],
    },
  },
]

export function getPost(slug: string): Post | undefined {
  return posts.find(post => post.slug === slug)
}
