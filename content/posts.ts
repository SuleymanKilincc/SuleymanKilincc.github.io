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

export const posts: Post[] = [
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
