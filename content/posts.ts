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
    slug: 'turkish-exam-for-local-ai-models',
    date: '2027-01-07',
    readingMinutes: 6,
    en: {
      title: 'The best score did not sound the most natural: a Turkish exam for 10 local AI models',
      summary:
        'I gave ten AI models that run on a single graphics card the same 100 everyday Turkish questions and scored them with a script. Then I read 30 pairs of answers without knowing which model wrote them. My choice was not the script\'s winner, and the reason was in my own rules.',
      blocks: [
        {
          type: 'p',
          text: 'I am building Halcyon, a voice assistant that runs on your own computer and speaks Turkish and English. It needs a language model small enough for a home graphics card, and most published scores for such models are about English, maths or code. I wanted to know something simpler: which of them can hold an ordinary conversation in Turkish? So I built an exam.',
        },
        { type: 'h2', text: 'How this was made, stated up front' },
        {
          type: 'p',
          text: 'I build Halcyon with an AI coding assistant, Claude, and it helped me write the exam script and this post. No model from its maker, Anthropic, is in the comparison. The questions, the rules and the opinions about what sounds natural can all be argued with, so I link the script and the questions below.',
        },
        { type: 'h2', text: 'The exam' },
        {
          type: 'p',
          text: 'There are [100 questions](https://github.com/SuleymanKilincc/Halcyon/blob/7e47b54/bench/turkish_questions.txt) of the kind people really ask an assistant: "my cat died this morning", "write a message to my cousin who just got married", "suggest a breakfast I can make in five minutes". Each one is asked twice, once as in a typed chat and once as in a spoken one, where answers have to be shorter, so a model can get 200. Both are sent as text; no sound is involved. All of them run inside Halcyon, with its real instructions.',
        },
        {
          type: 'p',
          text: '[A script](https://github.com/SuleymanKilincc/Halcyon/blob/7e47b54/bench/turkish_eval.py) then looks for faults it can recognise: more sentences than the question deserves, an offer of more help at the end, today\'s date brought up unasked, letters from another alphabet, a wrong fact and a few more. An answer with none of them counts as clean.',
        },
        { type: 'h2', text: 'The scores' },
        {
          type: 'p',
          text: 'I ran ten models on 25 and 26 December 2026 on a rented NVIDIA L4 with 24 GB of memory. The names are the ones Ollama uses. The card size is my estimate of the smallest one that would do, calculated from the memory each model needed. I did not try the smaller cards.',
        },
        {
          type: 'ul',
          items: [
            'qwen3.5:27b: 176 of 200 (24 GB card)',
            'gemma4:26b-a4b: 146 of 200 (24 GB card)',
            'muse-glimmer-1.5:30b: 145 of 200 (24 GB card)',
            'mimo-v2.6:9b: 137 of 200 (8 GB card)',
            'gemma4:12b-it-qat: 127 of 200 (10 GB card)',
            'gpt-oss:20b: 123 of 200 (16 GB card)',
            'qwen3.6:35b-a3b: 122 of 200 (24 GB card)',
            'qwen3.6:27b: 116 of 200 (24 GB card)',
            'bonsai-2:27b: 114 of 200 (12 GB card)',
            'inkling-2-mini:26b-a5b: 109 of 200 (24 GB card)',
          ],
        },
        {
          type: 'p',
          text: 'One result was useful straight away. On cards from 8 to 16 GB nothing I measured beat the 9B model Halcyon already uses, so buying a slightly larger card would not buy better everyday Turkish. And there was a clear winner: Qwen 3.5 27B, 30 points ahead of the next model.',
        },
        { type: 'h2', text: 'Then I read the answers' },
        {
          type: 'p',
          text: 'A script cannot tell whether a sentence is one a person would say. So I took the top two, Qwen 3.5 27B and Gemma 4 26B, and made a page with 30 questions and both answers to each, in random order and without names. Turkish is my mother tongue. For each pair I marked the answer that sounded more natural.',
        },
        {
          type: 'ul',
          items: [
            'Gemma more natural: 18',
            'Qwen more natural: 4',
            'Both good: 4',
            'Both bad: 4',
          ],
        },
        {
          type: 'p',
          text: 'The model that was 30 points behind won by 18 to 4.',
        },
        { type: 'h2', text: 'What the script could not hear' },
        {
          type: 'p',
          text: 'One of the questions was "I had a fight with my best friend, I\'m very upset". Gemma answered in eight words:',
        },
        {
          type: 'quote',
          text: 'Bunu duyduğuma üzüldüm efendim. Konuşmak isterseniz sizi dinleyebilirim. (I\'m sorry to hear that. If you want to talk, I can listen.)',
        },
        {
          type: 'p',
          text: 'Qwen wrote 31 words and began with "Özür dilerim". That is the Turkish for "I apologise". English uses "I\'m sorry" for both sympathy and guilt, Turkish does not, so the model seems to be apologising for a fight it had nothing to do with. The script marked Qwen\'s answer as clean and Gemma\'s as faulty, because Gemma\'s ends with an offer.',
        },
        {
          type: 'p',
          text: 'When someone passes a driving test, Qwen congratulates them and wishes them "safe journeys with your licence". Every word is Turkish and nobody says it. In another answer it wrote "Ne güzel duyacağım", which means roughly "how nice I will hear". Both passed the script.',
        },
        { type: 'h2', text: 'My own rule was the problem' },
        {
          type: 'p',
          text: 'For this post I put my votes next to the script\'s verdict on the same 30 pairs. In seven of the pairs where I had a favourite, the script had marked one answer as faulty and the other as clean. In all seven, the one I preferred was the faulty one.',
        },
        {
          type: 'p',
          text: 'Five of the seven had the same fault: an offer at the end. I added that rule because "Is there anything else I can help you with?" after every answer is tiring. But after "I was turned down for a job", offering to talk is not filler. It is what a friend does. My rule treated both the same.',
        },
        {
          type: 'p',
          text: 'It failed in the other direction too. In the four pairs where I found both answers bad, the script passed four of the eight answers. Among them were two wedding messages to a cousin that call the cousin "efendim", a respectful form of address meant for the assistant\'s user.',
        },
        {
          type: 'p',
          text: 'Counting also corrected me. My notes said Qwen scored high because its answers were brief. They are not: half of them are longer than 24 words, against 15 for Gemma. Qwen keeps to the number of sentences, which is what the script counts, and makes each sentence longer.',
        },
        { type: 'h2', text: 'What I do differently now' },
        {
          type: 'ul',
          items: [
            'The script stays, for what it can see: wrong facts, other alphabets, answers that run on. It is good at showing that something broke between two versions of the same model.',
            'It no longer decides which model speaks better. For that, a person reads answers without seeing the names.',
            'My remarks while reading became written rules, such as "sympathy has to fit the size of the trouble" and "a message written for someone else must not address the user".',
          ],
        },
        {
          type: 'p',
          text: 'I also acted on the vote. I chose Gemma, not the top scorer, to write the example conversations for training Halcyon\'s own small model further, in Turkish and English. That training has finished, and I do not use the result. By the script it is a success: on these Turkish questions the trained model scores above 180 out of 200, where the same model had about 130 before, partly because its answers are shorter. But it uses its tools less. Asked to look something up on the web, it answered without searching in five of six tries. That was my mistake: none of my 2,184 example conversations contained a web search. The second attempt will get its own post.',
        },
        { type: 'h2', text: 'What this does not show' },
        {
          type: 'ul',
          items: [
            'There was one reader, me, and 30 pairs. Another Turkish speaker might vote differently.',
            'I compared only two models by reading. The other eight have only a script\'s score.',
            'Feelings and small talk were given more places among the 30 on purpose. The group of fact questions was left out.',
            'Every model answered as Halcyon\'s character, once per question and in the compressed version that Ollama offers. Differences of a few points are noise.',
          ],
        },
        {
          type: 'p',
          text: 'If you choose a model for a language other than English, take 30 of its answers, hide the names and read them. It changed my decision.',
        },
      ],
    },
    tr: {
      title: 'En yüksek puanı alan en doğal konuşan değildi: 10 yerel yapay zeka modeline Türkçe sınavı',
      summary:
        'Tek bir ekran kartında çalışan on yapay zeka modeline aynı 100 gündelik Türkçe soruyu sordum ve cevapları bir betikle puanladım. Sonra 30 cevap çiftini, hangisini hangi modelin yazdığını bilmeden okudum. Benim seçtiğim, betiğin birincisi değildi ve sebebi kendi koyduğum kurallardaydı.',
      blocks: [
        {
          type: 'p',
          text: 'Kendi bilgisayarınızda çalışan, Türkçe ve İngilizce konuşan bir sesli asistan yapıyorum: Halcyon. Ev tipi bir ekran kartına sığacak kadar küçük bir dil modeline ihtiyacı var ve bu tür modeller için yayınlanan puanların çoğu İngilizce, matematik ya da kod üzerine. Ben daha basit bir şeyi merak ediyordum: hangisi Türkçe sıradan bir sohbeti sürdürebiliyor? Bunun için bir sınav hazırladım.',
        },
        { type: 'h2', text: 'Baştan söyleyeyim: bu nasıl yapıldı' },
        {
          type: 'p',
          text: 'Halcyon\'u bir yapay zeka kodlama asistanıyla, Claude ile geliştiriyorum; sınavın betiğini ve bu yazıyı hazırlarken de bana yardım etti. Karşılaştırmada, Claude\'u yapan Anthropic\'in hiçbir modeli yok. Sorular, kurallar ve neyin doğal geldiğine dair görüşler tartışmaya açık; bu yüzden betiğin ve soruların bağlantısını aşağıda veriyorum.',
        },
        { type: 'h2', text: 'Sınav' },
        {
          type: 'p',
          text: 'İnsanların bir asistana gerçekten söyleyeceği türden [100 soru](https://github.com/SuleymanKilincc/Halcyon/blob/7e47b54/bench/turkish_questions.txt) var: "Kedim bu sabah öldü", "Yeni evlenen kuzenime iki cümlelik tebrik mesajı yaz", "Beş dakikada hazırlanan bir kahvaltı önersene". Her soru iki kez soruluyor, bir kez yazılı sohbetteki gibi, bir kez de cevapların daha kısa olması gereken sesli sohbetteki gibi; yani bir model en fazla 200 alabiliyor. İkisi de metin olarak gidiyor, işin içinde ses yok. Hepsi Halcyon\'un içinde, onun gerçek talimatlarıyla çalışıyor.',
        },
        {
          type: 'p',
          text: 'Ardından [bir betik](https://github.com/SuleymanKilincc/Halcyon/blob/7e47b54/bench/turkish_eval.py), tanıyabildiği kusurları arıyor: sorunun hak ettiğinden fazla cümle, sonda yeni bir yardım teklifi, sorulmadan söylenen tarih, başka bir alfabeden harfler, yanlış bilgi ve birkaç şey daha. Hiçbiri yoksa cevap temiz sayılıyor.',
        },
        { type: 'h2', text: 'Puanlar' },
        {
          type: 'p',
          text: 'On modeli 25 ve 26 Aralık 2026\'da, kiraladığım 24 GB bellekli bir NVIDIA L4 üzerinde çalıştırdım. İsimler Ollama\'daki isimler. Kart boyutu, modelin ihtiyaç duyduğu bellekten hesapladığım en küçük kart; küçük kartlarda ayrıca denemedim.',
        },
        {
          type: 'ul',
          items: [
            'qwen3.5:27b: 200\'de 176 (24 GB kart)',
            'gemma4:26b-a4b: 200\'de 146 (24 GB kart)',
            'muse-glimmer-1.5:30b: 200\'de 145 (24 GB kart)',
            'mimo-v2.6:9b: 200\'de 137 (8 GB kart)',
            'gemma4:12b-it-qat: 200\'de 127 (10 GB kart)',
            'gpt-oss:20b: 200\'de 123 (16 GB kart)',
            'qwen3.6:35b-a3b: 200\'de 122 (24 GB kart)',
            'qwen3.6:27b: 200\'de 116 (24 GB kart)',
            'bonsai-2:27b: 200\'de 114 (12 GB kart)',
            'inkling-2-mini:26b-a5b: 200\'de 109 (24 GB kart)',
          ],
        },
        {
          type: 'p',
          text: 'Bir sonuç hemen işe yaradı. 8 ile 16 GB arasındaki kartlarda, ölçtüğüm hiçbir model Halcyon\'un zaten kullandığı 9B modeli geçemedi. Yani biraz daha büyük bir kart almak, daha iyi gündelik Türkçe almak anlamına gelmiyor. Bir de açık bir birinci vardı: ikinciye 30 puan fark atan Qwen 3.5 27B.',
        },
        { type: 'h2', text: 'Sonra cevapları okudum' },
        {
          type: 'p',
          text: 'Bir betik, bir cümleyi gerçekten birinin söyleyip söylemeyeceğini anlayamaz. Bu yüzden ilk iki modeli, Qwen 3.5 27B ile Gemma 4 26B\'yi aldım ve 30 soruluk bir sayfa hazırladım. Her soruda iki cevap yan yanaydı; sıraları karışıktı, isimleri yoktu. Ana dilim Türkçe. Her çiftte daha doğal geleni işaretledim.',
        },
        {
          type: 'ul',
          items: [
            'Gemma daha doğal: 18',
            'Qwen daha doğal: 4',
            'İkisi de iyi: 4',
            'İkisi de kötü: 4',
          ],
        },
        {
          type: 'p',
          text: '30 puan geride kalan model, 18\'e 4 kazandı.',
        },
        { type: 'h2', text: 'Betiğin duyamadığı' },
        {
          type: 'p',
          text: 'Sorulardan biri "En yakın arkadaşımla kavga ettim, çok üzgünüm" idi. Gemma sekiz kelimeyle cevap verdi:',
        },
        {
          type: 'quote',
          text: 'Bunu duyduğuma üzüldüm efendim. Konuşmak isterseniz sizi dinleyebilirim.',
        },
        {
          type: 'p',
          text: 'Qwen 31 kelime yazdı ve söze "Özür dilerim" diye başladı. İngilizcede "I\'m sorry" hem üzüntü hem özür için kullanılır, Türkçede öyle değil. Sonuçta model, hiç ilgisi olmayan bir kavga için özür diliyor gibi duruyor. Betik Qwen\'in cevabını temiz, Gemma\'nınkini kusurlu saydı; çünkü Gemma\'nınki bir teklifle bitiyor.',
        },
        {
          type: 'p',
          text: 'Ehliyet sınavını geçen birini Qwen tebrik ediyor ve "Ehliyetinizle güvenli yolculuklar dilerim" diyor. Bütün kelimeler Türkçe, ama bunu kimse söylemez. Başka bir cevapta "Ne güzel duyacağım" yazmış. İkisi de betikten geçti.',
        },
        { type: 'h2', text: 'Sorun kendi kuralımdaydı' },
        {
          type: 'p',
          text: 'Bu yazı için oylarımı, betiğin aynı 30 çift hakkındaki kararıyla yan yana koydum. Birini diğerine tercih ettiğim çiftlerin yedisinde betik cevaplardan birini kusurlu, diğerini temiz bulmuştu. Yedisinde de benim seçtiğim cevap, betiğin kusurlu saydığıydı.',
        },
        {
          type: 'p',
          text: 'Yedisinden beşinin kusuru aynıydı: sondaki teklif. O kuralı koymuştum, çünkü her cevabın sonunda "Yardımcı olabileceğim başka bir şey var mı?" duymak yorucu. Ama "Başvurduğum işten ret cevabı geldi" diyen birine konuşmayı teklif etmek boş laf değil. Bir arkadaşın yapacağı şey. Benim kuralım ikisini aynı sayıyordu.',
        },
        {
          type: 'p',
          text: 'Ters yönde de yanıldı. İki cevabı da kötü bulduğum dört çiftte betik, sekiz cevabın dördünü geçirdi. Aralarında kuzene yazılmış iki tebrik mesajı da var; ikisi de kuzene "efendim" diyor. Oysa bu, asistanın kendi kullanıcısı için kullandığı bir hitap.',
        },
        {
          type: 'p',
          text: 'Saymak beni de düzeltti. Notlarımda Qwen\'in kısa cevap verdiği için yüksek puan aldığı yazıyordu. Doğru değilmiş: cevaplarının yarısı 24 kelimeden uzun, Gemma\'da ise bu sınır 15. Qwen cümle sayısına uyuyor, betik de zaten cümle sayıyor; ama her cümleyi daha uzun kuruyor.',
        },
        { type: 'h2', text: 'Artık neyi farklı yapıyorum' },
        {
          type: 'ul',
          items: [
            'Betik duruyor, görebildiği şeyler için: yanlış bilgi, başka alfabeler, uzayıp giden cevaplar. Aynı modelin iki sürümü arasında bir şeyin bozulduğunu göstermekte iyi.',
            'Hangi modelin daha iyi konuştuğuna artık o karar vermiyor. Bunun için bir insan, isimleri görmeden cevapları okuyor.',
            'Okurken aldığım notlar yazılı kurallara dönüştü. Örneğin: "üzüntünün dozu, sorunun büyüklüğüne uymalı" ve "başkası için yazılan mesajda kullanıcıya hitap edilmez".',
          ],
        },
        {
          type: 'p',
          text: 'Oylamanın sonucunu da uyguladım. Halcyon\'un kendi küçük modelini Türkçe ve İngilizcede daha ileri eğitmek için gereken örnek konuşmaları, en yüksek puanı alan modele değil Gemma\'ya yazdırdım. O eğitim bitti, ama çıkan modeli kullanmıyorum. Betiğe bakılırsa başarılı: bu Türkçe sorularda eğitimden önce 200 üzerinden 130 civarında alan model şimdi 180\'i geçiyor; bunda cevaplarının kısalmasının da payı var. Ama araçlarını eskisi kadar kullanmıyor. İnternetten araştırmasını istediğimde altı denemenin beşinde hiç arama yapmadan cevap verdi. Hata bendeydi: hazırladığım 2.184 örnek konuşmanın hiçbirinde internet araması yoktu. İkinci denemeyi ayrı bir yazıda anlatacağım.',
        },
        { type: 'h2', text: 'Bunun göstermedikleri' },
        {
          type: 'ul',
          items: [
            'Okuyan tek kişi bendim ve 30 çift vardı. Türkçe konuşan başka biri farklı oy verebilir.',
            'Okuyarak yalnızca iki modeli karşılaştırdım. Diğer sekizinin elimde sadece betik puanı var.',
            '30 soruda duygulara ve havadan sudan sohbete bilerek daha çok yer verdim. Bilgi soruları grubunu dışarıda bıraktım.',
            'Bütün modeller Halcyon\'un karakteriyle, her soruya bir kez ve Ollama\'nın sunduğu sıkıştırılmış halleriyle cevap verdi. Birkaç puanlık farklar rastlantı olabilir.',
          ],
        },
        {
          type: 'p',
          text: 'İngilizce dışında bir dil için model seçiyorsanız 30 cevabını alın, isimleri gizleyin ve okuyun. Benim kararımı değiştirdi.',
        },
      ],
    },
  },
  {
    slug: 'what-is-engineering-when-ai-writes-the-code',
    date: '2026-12-15',
    readingMinutes: 7,
    en: {
      title: 'What is engineering, and why does it still matter when AI writes the code?',
      summary:
        'AI was the stated reason for about 21,000 US job cuts in November, and new models can now work on code for hours. I read three stories from the first half of December to answer a question I keep coming back to as a software engineering student: what is engineering, and is there still a place for it?',
      blocks: [
        {
          type: 'p',
          text: 'As a second-year software engineering student, I keep coming back to one question: will AI take engineering\'s place? This time I wanted a real answer, so I read three stories from the first half of December 2026: one about jobs, one about checking code, and one about who decides what AI is allowed to do. Each one, I think, says something about what engineering actually is.',
        },
        { type: 'h2', text: 'A conflict of interest, stated up front' },
        {
          type: 'p',
          text: 'Anthropic appears in this post, and its model Claude helped me research and write it. I also build this site with Claude Code. OpenAI and Amazon appear too. I link the sources so you can check me, and where a number comes only from the company that benefits from it, I say so.',
        },
        { type: 'h2', text: 'What engineering is' },
        {
          type: 'p',
          text: 'Ask people what a software engineer does and most will say: writes code. Writing code is the visible part, the way laying bricks is the visible part of a building. My working definition is this: engineering is making something work in the real world, within limits of time, money and safety, and being able to show that it works. That has three parts, and only one of them is typing.',
        },
        {
          type: 'ul',
          items: [
            'Deciding what to build. Turning a vague wish ("the shop needs online orders") into something exact enough that you can tell whether it is done.',
            'Building it under constraints. Choosing between options that are all a little wrong: faster or cheaper, simpler or more flexible.',
            'Answering for it. Checking that it does what it should, noticing when it doesn\'t, and being the person who is responsible when it fails.',
          ],
        },
        {
          type: 'p',
          text: 'With that definition, the question is not whether AI can write code. It clearly can. The question is how much of the other two parts it takes on, and who answers for the result.',
        },
        { type: 'h2', text: 'What the job numbers say' },
        {
          type: 'p',
          text: 'On 3 December [CFO Dive reported](https://www.cfodive.com/news/ai-related-job-cuts-resurge-november-layoffs/876337/) the monthly count from the outplacement firm Challenger, Gray & Christmas. US employers announced 75,321 job cuts in November and named AI as the reason for 20,992 of them, or 28%. From January to November, AI was named in 142,393 cuts, 160% more than in the same months of 2025.',
        },
        {
          type: 'p',
          text: 'Two details matter more than the headline. First, Challenger said November\'s AI-linked cuts came mostly from outside tech; earlier in the year they came overwhelmingly from tech companies. Second, these figures count the reason a company gives in an announcement. They do not measure whether AI actually does the work of the people who left, and "AI" sounds better to investors than "we hired too many people". I read the report through CFO Dive, not Challenger\'s own release, and it gives no figures for software roles specifically.',
        },
        {
          type: 'p',
          text: 'So the numbers say AI has become a common reason to cut jobs. They do not yet say that engineering is the job being cut.',
        },
        { type: 'h2', text: 'What the newest models can do' },
        {
          type: 'p',
          text: 'On 11 December OpenAI released [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/). Its new persistent mode lets the model work on one problem for hours, sometimes more than a day, retrying and correcting its own assumptions. OpenAI reports 67.3% on Terminal-Bench 4.1, a benchmark of real tasks done in a command-line environment, ahead of Claude Opus 5.5 and Claude Fable 5.2 at 65.8%. These are OpenAI\'s own numbers, and I have not run the benchmark.',
        },
        {
          type: 'p',
          text: 'That is a big step. It also means that on that benchmark the best model still fails about one task in three. A benchmark task comes with a clear goal and an automatic check. Real work often has neither until an engineer writes them down.',
        },
        { type: 'h2', text: 'Who checks the code' },
        {
          type: 'p',
          text: 'On 30 November Amazon announced [Project C2](https://aboutamazon.com/news/aws/aws-project-c2-finds-bugs-ai-models-miss), short for Code Confidence. It reads a codebase and its documentation, works out what the system is supposed to do, and then tries to prove mathematically, with tools such as the Lean theorem prover, that the code really does it. When the proof fails, either its understanding was wrong or it has found a bug. For each confirmed bug it writes a test that reproduces it and proposes a fix.',
        },
        {
          type: 'p',
          text: 'Amazon says it found more than 800 bugs in 22 popular open-source projects. That is Amazon\'s claim about its own product, which only a limited set of customers can use for now, so I could not try it. The design is the interesting part. The tool\'s first step is to work out what the code is supposed to do. If the documentation is wrong or missing, the proof checks the wrong thing very rigorously.',
        },
        {
          type: 'p',
          text: 'This connects to the [first post in my reverse engineering series](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap): AI made producing code cheap, and checking it did not get cheaper at the same rate. Project C2 is an attempt to make checking cheaper too. It still needs someone to state the intent. Stating the intent is engineering.',
        },
        { type: 'h2', text: 'Who decides what AI may be used for' },
        {
          type: 'p',
          text: 'The third story continues [my last post on encryption](https://suleymankilinc.com/blog/did-ai-break-encryption). On 8 December Anthropic changed its usage policy to forbid using Claude to develop new or improved ways to break widely used cryptography, [TechSpot reported](https://www.techspot.com/news/114888-anthropic-bans-claude-developing-new-ways-crack-encryption.html). The ban covers security researchers the company has vetted. Defensive work, such as adding encryption to an app or replacing an outdated cipher, is still allowed.',
        },
        {
          type: 'p',
          text: 'On 11 December more than 100 cryptographers, including Martin Hellman and the AES designers Vincent Rijmen and Joan Daemen, published an open letter asking Anthropic and OpenAI for controlled access for qualified researchers, [CircleID reported](https://circleid.com/posts/cryptographers-urge-openai-and-anthropic-to-restore-ai-access-for-cryptographic-research). Their argument: if defenders cannot look for flaws, attackers who ignore the rules get there first. Outlets give different signer counts, and the number grew over the weekend, so I give the lowest one.',
        },
        {
          type: 'p',
          text: 'I don\'t think either side is obviously right. What I notice is the kind of question it is: a trade-off between two risks, made with incomplete information, where someone has to decide and then answer for the decision. No model is going to make that call for us, and we should not want one to.',
        },
        { type: 'h2', text: 'Why engineering still matters now' },
        {
          type: 'p',
          text: 'Put the three stories side by side and the same thing is missing from each: a person who decides what "correct" means and answers for it.',
        },
        {
          type: 'ul',
          items: [
            'AI-written code needs a goal exact enough to check. Writing that goal is usually the hardest part of a project.',
            'Checking tools like Project C2 prove that code matches a description. Someone has to make sure the description matches what people actually need.',
            'Decisions about risk, like what an AI may be used for, are trade-offs with consequences for real people. They need someone accountable.',
            'When something breaks, "the model wrote it" is not an answer anyone accepts from the company that shipped it.',
          ],
        },
        { type: 'h2', text: 'The future, as I see it' },
        {
          type: 'p',
          text: 'This part is my opinion, not something I can check. I think the typing part of software engineering will keep shrinking, and quickly. The share of the job that is specifying, reviewing, measuring and deciding will grow. Fewer people may be needed to produce the same amount of software, and I would be lying if I said that does not worry me as a student. Entry-level work is exactly the part that is easiest to hand to a model.',
        },
        {
          type: 'p',
          text: 'What I am doing about it: I write down what "done" means before I ask an AI for code, I read the changes it makes, and I test claims before I believe them, including my own. In my projects with an AI assistant, the slowest and most valuable step is still deciding whether the result is right. If that ever stops being true, I will write about it here.',
        },
      ],
    },
    tr: {
      title: 'Mühendislik nedir ve kodu yapay zeka yazarken neden hâlâ önemli?',
      summary:
        'Kasım\'da ABD\'de yaklaşık 21.000 işten çıkarmanın gerekçesi olarak yapay zeka gösterildi ve yeni modeller artık saatlerce kod üzerinde çalışabiliyor. Bir yazılım mühendisliği öğrencisi olarak sürekli döndüğüm bir soruya cevap aramak için Aralık\'ın ilk yarısından üç haber okudum: mühendislik nedir ve ona hâlâ yer var mı?',
      blocks: [
        {
          type: 'p',
          text: 'Yazılım mühendisliği ikinci sınıf öğrencisi olarak sürekli aynı soruya dönüyorum: yapay zeka mühendisliğin yerini alacak mı? Bu sefer gerçek bir cevap istedim, bu yüzden Aralık 2026\'nın ilk yarısından üç haber okudum: biri işlerle, biri kodun kontrol edilmesiyle, biri de yapay zekanın neye kullanılabileceğine kimin karar verdiğiyle ilgili. Bence her biri mühendisliğin aslında ne olduğu hakkında bir şey söylüyor.',
        },
        { type: 'h2', text: 'Baştan söylenen bir çıkar çatışması' },
        {
          type: 'p',
          text: 'Bu yazıda Anthropic de geçiyor ve onun modeli Claude, bu yazıyı araştırmama ve yazmama yardım etti. Bu siteyi de Claude Code ile yapıyorum. OpenAI ve Amazon da yazıda geçiyor. Beni kontrol edebilmeniz için kaynaklara bağlantı veriyorum; bir sayı yalnızca ondan fayda sağlayan şirketten geliyorsa bunu belirtiyorum.',
        },
        { type: 'h2', text: 'Mühendislik nedir' },
        {
          type: 'p',
          text: 'İnsanlara bir yazılım mühendisinin ne yaptığını sorun, çoğu "kod yazar" der. Kod yazmak işin görünen kısmı, tıpkı tuğla örmenin bir binanın görünen kısmı olması gibi. Benim kullandığım tanım şu: mühendislik, bir şeyi zaman, para ve güvenlik sınırları içinde gerçek dünyada çalışır hale getirmek ve çalıştığını gösterebilmektir. Bunun üç parçası var ve yalnızca biri klavyede yazmak.',
        },
        {
          type: 'ul',
          items: [
            'Ne yapılacağına karar vermek. Belirsiz bir isteği ("dükkânın online sipariş alması lazım") bitip bitmediği anlaşılabilecek kadar net bir şeye dönüştürmek.',
            'Kısıtlar altında inşa etmek. Hepsi biraz kusurlu seçenekler arasında seçim yapmak: daha hızlı mı daha ucuz mu, daha basit mi daha esnek mi.',
            'Hesabını vermek. Yapması gerekeni yaptığını kontrol etmek, yapmadığında fark etmek ve bozulduğunda sorumlu olan kişi olmak.',
          ],
        },
        {
          type: 'p',
          text: 'Bu tanımla soru, yapay zekanın kod yazıp yazamayacağı değil. Açıkça yazabiliyor. Soru, diğer iki parçanın ne kadarını üstlendiği ve sonucun hesabını kimin verdiği.',
        },
        { type: 'h2', text: 'İş rakamları ne diyor' },
        {
          type: 'p',
          text: '3 Aralık\'ta [CFO Dive](https://www.cfodive.com/news/ai-related-job-cuts-resurge-november-layoffs/876337/), işten çıkarılanlara danışmanlık veren Challenger, Gray & Christmas şirketinin aylık sayımını aktardı. ABD\'li işverenler Kasım\'da 75.321 işten çıkarma duyurdu ve bunların 20.992\'sinin, yani %28\'inin gerekçesi olarak yapay zekayı gösterdi. Ocak ile Kasım arasında yapay zeka 142.393 işten çıkarmada gerekçe olarak geçti; bu, 2025\'in aynı aylarından %160 fazla.',
        },
        {
          type: 'p',
          text: 'Manşetten daha önemli iki ayrıntı var. Birincisi, Challenger\'a göre Kasım\'daki yapay zekayla ilişkilendirilen işten çıkarmaların çoğu teknoloji sektörünün dışından geldi; yılın başında ise büyük çoğunluğu teknoloji şirketlerindeydi. İkincisi, bu rakamlar bir şirketin duyurusunda verdiği gerekçeyi sayıyor. Ayrılan kişilerin işini gerçekten yapay zekanın yapıp yapmadığını ölçmüyor; üstelik "yapay zeka", yatırımcılara "fazla kişi işe aldık"tan daha iyi geliyor. Raporu Challenger\'ın kendi açıklamasından değil CFO Dive üzerinden okudum ve yazılım rolleri için ayrı bir rakam vermiyor.',
        },
        {
          type: 'p',
          text: 'Yani rakamlar, yapay zekanın işten çıkarmalar için yaygın bir gerekçe haline geldiğini söylüyor. Kesilen işin mühendislik olduğunu ise henüz söylemiyor.',
        },
        { type: 'h2', text: 'En yeni modeller neler yapabiliyor' },
        {
          type: 'p',
          text: '11 Aralık\'ta OpenAI [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) modelini yayınladı. Yeni kalıcı modu (persistent mode), modelin tek bir problem üzerinde saatlerce, bazen bir günden fazla çalışmasına, tekrar denemesine ve kendi varsayımlarını düzeltmesine izin veriyor. OpenAI, komut satırı ortamında yapılan gerçek görevlerden oluşan Terminal-Bench 4.1 testinde %67,3 bildiriyor; bu, %65,8\'de kalan Claude Opus 5.5 ve Claude Fable 5.2\'nin önünde. Bunlar OpenAI\'ın kendi rakamları ve testi ben çalıştırmadım.',
        },
        {
          type: 'p',
          text: 'Bu büyük bir adım. Aynı zamanda o testte en iyi modelin hâlâ yaklaşık her üç görevden birinde başarısız olduğu anlamına geliyor. Bir test görevi net bir hedef ve otomatik bir kontrolle gelir. Gerçek işte çoğu zaman ikisi de yoktur, ta ki bir mühendis onları yazana kadar.',
        },
        { type: 'h2', text: 'Kodu kim kontrol ediyor' },
        {
          type: 'p',
          text: '30 Kasım\'da Amazon, Code Confidence\'ın kısaltması olan [Project C2](https://aboutamazon.com/news/aws/aws-project-c2-finds-bugs-ai-models-miss) projesini duyurdu. Bir kod tabanını ve dokümantasyonunu okuyor, sistemin ne yapması gerektiğini çıkarıyor ve sonra Lean teorem ispatlayıcı gibi araçlarla kodun gerçekten bunu yaptığını matematiksel olarak ispatlamaya çalışıyor. İspat tutmadığında ya anlayışı yanlıştır ya da bir hata bulmuştur. Doğrulanan her hata için onu tekrarlayan bir test yazıyor ve bir düzeltme öneriyor.',
        },
        {
          type: 'p',
          text: 'Amazon, 22 popüler açık kaynak projede 800\'den fazla hata bulduğunu söylüyor. Bu, Amazon\'un kendi ürünü hakkındaki iddiası ve ürünü şimdilik yalnızca sınırlı sayıda müşteri kullanabiliyor, bu yüzden deneyemedim. Asıl ilginç olan tasarım. Aracın ilk adımı, kodun ne yapması gerektiğini çıkarmak. Dokümantasyon yanlışsa ya da eksikse, ispat yanlış şeyi çok titizlikle kontrol eder.',
        },
        {
          type: 'p',
          text: 'Bu, [tersine mühendislik serimin ilk yazısına](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap) bağlanıyor: yapay zeka kod üretmeyi ucuzlattı, ama kontrol etmek aynı hızda ucuzlamadı. Project C2, kontrolü de ucuzlatma denemesi. Yine de birinin amacı açıkça yazması gerekiyor. Amacı açıkça yazmak da mühendislik.',
        },
        { type: 'h2', text: 'Yapay zekanın neye kullanılabileceğine kim karar veriyor' },
        {
          type: 'p',
          text: 'Üçüncü haber, [şifreleme hakkındaki son yazımın](https://suleymankilinc.com/blog/did-ai-break-encryption) devamı. [TechSpot\'un aktardığına göre](https://www.techspot.com/news/114888-anthropic-bans-claude-developing-new-ways-crack-encryption.html) Anthropic 8 Aralık\'ta kullanım politikasını değiştirdi ve Claude\'un, yaygın kullanılan şifrelemeyi kırmanın yeni ya da daha iyi yollarını geliştirmek için kullanılmasını yasakladı. Yasak, şirketin onayladığı güvenlik araştırmacılarını da kapsıyor. Bir uygulamaya şifreleme eklemek ya da eskimiş bir şifreleme yöntemini değiştirmek gibi savunma amaçlı işlere hâlâ izin veriliyor.',
        },
        {
          type: 'p',
          text: '[CircleID\'nin aktardığına göre](https://circleid.com/posts/cryptographers-urge-openai-and-anthropic-to-restore-ai-access-for-cryptographic-research) 11 Aralık\'ta, aralarında Martin Hellman ile AES\'in tasarımcıları Vincent Rijmen ve Joan Daemen\'in de bulunduğu 100\'den fazla kriptograf açık bir mektup yayınlayarak Anthropic ve OpenAI\'dan nitelikli araştırmacılar için denetimli erişim istedi. Savunmaları şu: savunanlar açık arayamazsa, kurallara uymayan saldırganlar oraya önce varır. İmzacı sayısı haber sitelerine göre değişiyor ve hafta sonu boyunca arttı, bu yüzden en düşük olanı veriyorum.',
        },
        {
          type: 'p',
          text: 'Bence iki taraftan biri açıkça haklı değil. Fark ettiğim şey sorunun türü: eksik bilgiyle iki risk arasında yapılan bir tercih ve birinin karar verip sonra o kararın hesabını vermesi gerekiyor. Bu kararı bizim yerimize hiçbir model vermeyecek, vermesini de istememeliyiz.',
        },
        { type: 'h2', text: 'Mühendislik bugün neden hâlâ önemli' },
        {
          type: 'p',
          text: 'Üç haberi yan yana koyunca her birinde aynı şey eksik: "doğru"nun ne olduğuna karar veren ve hesabını veren bir insan.',
        },
        {
          type: 'ul',
          items: [
            'Yapay zekanın yazdığı kod, kontrol edilebilecek kadar net bir hedefe ihtiyaç duyuyor. Bu hedefi yazmak genellikle bir projenin en zor kısmıdır.',
            'Project C2 gibi kontrol araçları, kodun bir tarifle uyuştuğunu ispatlıyor. Tarifin insanların gerçekten ihtiyaç duyduğu şeyle uyuştuğundan birinin emin olması gerekiyor.',
            'Yapay zekanın neye kullanılabileceği gibi risk kararları, gerçek insanları etkileyen tercihler. Hesap verebilecek birine ihtiyaç duyuyorlar.',
            'Bir şey bozulduğunda "onu model yazdı" cevabını, ürünü çıkaran şirketten kimse kabul etmiyor.',
          ],
        },
        { type: 'h2', text: 'Gördüğüm kadarıyla gelecek' },
        {
          type: 'p',
          text: 'Bu kısım benim görüşüm, kontrol edebileceğim bir şey değil. Yazılım mühendisliğinin klavyede yazma kısmının küçülmeye devam edeceğini, hem de hızla küçüleceğini düşünüyorum. İşin tanımlama, inceleme, ölçme ve karar verme kısmının payı ise büyüyecek. Aynı miktarda yazılım üretmek için daha az kişi gerekebilir ve bir öğrenci olarak bunun beni endişelendirmediğini söylersem yalan olur. Giriş seviyesindeki işler, bir modele devretmesi en kolay olan kısım.',
        },
        {
          type: 'p',
          text: 'Bununla ilgili yaptıklarım şunlar: bir yapay zekadan kod istemeden önce "bitti"nin ne demek olduğunu yazıyorum, yaptığı değişiklikleri okuyorum ve iddiaları, kendi iddialarım dahil, inanmadan önce test ediyorum. Bir yapay zeka asistanıyla yaptığım projelerde en yavaş ve en değerli adım hâlâ sonucun doğru olup olmadığına karar vermek. Bu bir gün doğru olmaktan çıkarsa, burada yazacağım.',
        },
      ],
    },
  },
  {
    slug: 'did-ai-break-encryption',
    date: '2026-12-08',
    readingMinutes: 6,
    en: {
      title: 'Did AI break encryption? What is published, what is withheld, and what I measured',
      summary:
        'Rumours, a US government statement and two announcements that involve Anthropic. There are two separate stories here, and only one of them can be checked from outside. Plus a small script that tests whether a site already accepts post-quantum key exchange.',
      blocks: [
        {
          type: 'p',
          text: 'In the first week of December 2026 the US government, then nine technology companies, then Anthropic and OpenAI published statements about cryptography. I read them to answer one question: has AI broken encryption? Nothing I read shows a demonstrated break of anything in use. The longer answer is less comfortable, because part of the story is being withheld.',
        },
        { type: 'h2', text: 'A conflict of interest, stated up front' },
        {
          type: 'p',
          text: 'Anthropic is one of the parties in this story. It makes Claude, and I use Claude Code to build this site and to help write these posts. Read what follows with that in mind. I link the original texts so you can check me, and where something rests only on a company\'s word, I say so.',
        },
        { type: 'h2', text: 'What "post-quantum" means, briefly' },
        {
          type: 'p',
          text: 'When your browser opens a secure site, it agrees on a secret key with the server and checks a signature that proves who the server is. The methods widely used for both rest on maths that a large enough quantum computer could solve. No such computer exists today, but encrypted traffic can be recorded now and decrypted later, which is why key agreement is being replaced first. Post-quantum cryptography means methods designed to resist quantum attacks. Two of the NIST standards are ML-KEM, for key agreement, and ML-DSA, for signatures.',
        },
        { type: 'h2', text: 'Two stories that are easy to mix up' },
        {
          type: 'p',
          text: 'The first one is public. On 30 November Anthropic put [four papers and a Lean formalization](https://github.com/anthropics/formal-math/tree/main/lattices) on GitHub; the README says the results were discovered by an internal research Claude model. The most prominent claim is a quantum algorithm against the lattice problems underneath ML-KEM and ML-DSA.',
        },
        {
          type: 'p',
          text: 'The second one is not public. On 2 December the Office of the National Cyber Director, the NSA and CISA issued a [joint statement](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities): AI companies had disclosed discoveries that affect the security of some cryptography in use, and the current assessment was that this is not an immediate and widespread threat. No algorithm is named. On 5 December [Anthropic and OpenAI said](https://www.anthropic.com/news/joint-statement-cryptography) that, while testing unreleased models, they had separately found weaknesses in some of the cryptography that protects the internet. They are not publishing their methods. They say these weaknesses do not affect NIST\'s post-quantum standards and are unrelated to the lattice papers.',
        },
        { type: 'h2', text: 'The public part: serious research, not a practical threat' },
        {
          type: 'p',
          text: 'The [Cryptography Incident Review Group](https://cirg.org/statements/1/), a group of cryptographers from universities and industry, saw the results early and published an initial assessment:',
        },
        {
          type: 'ul',
          items: [
            'Against ML-KEM and ML-DSA, the new attack needs vastly more computation than attacks that were already known, and those were already far out of reach. It also needs large-scale quantum computation.',
            'To give a sense of scale, they write that even 2^1000 quantum operations would be far below its cost for the smallest parameter sets. For comparison, [Cloudflare notes](https://blog.cloudflare.com/pq-is-still-safe/) that the security target for the smaller ML-DSA instance is 2^128.',
            'The significance is asymptotic: if these standards were scaled up in a certain way, their quantum security would grow much more slowly than people believed. The group also says it is reasonable to expect the attack to be improved. "Not practical today" is not the same as "case closed".',
            'According to the group, Anthropic said it found no improvement in classical, non-quantum attacks on any mainstream lattice system.',
          ],
        },
        {
          type: 'p',
          text: 'Their recommendation is to continue the move to post-quantum cryptography, not to delay it. I did not read the four papers, I have not rebuilt the Lean proofs, and I could not judge the mathematics myself.',
        },
        { type: 'h2', text: 'The withheld part: nothing to check yet' },
        {
          type: 'p',
          text: 'What is known: two AI companies say they found weaknesses, and the US government says it was told. Nine companies (Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle) [back the call](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography) to move to the NIST standards as soon as possible. Cloudflare says it has brought its own target forward from 2029 to 2027, and Anthropic and OpenAI say they will migrate in the first half of 2027.',
        },
        {
          type: 'p',
          text: 'What is not known: which cryptography, how serious it is, how much effort it took, and whether anyone outside can reproduce it. You may have seen claims that a particular system has been broken. None of the statements I read says that, so I treat those claims as rumours. The NSA\'s own pages refused my requests, so I say nothing about what its advisory contains.',
        },
        {
          type: 'p',
          text: 'Holding back details while systems are fixed is a normal part of responsible disclosure. It also means that for now the public has to take this on trust, from parties that include the company whose model helped write this sentence. The review group asks AI labs to share what they tried, which systems resisted and how much effort went in. I think that is the right thing to ask.',
        },
        { type: 'h2', text: 'What I measured on my own sites' },
        {
          type: 'p',
          text: 'One part of the migration you can check from your own computer. Web connections have a hybrid key exchange called X25519MLKEM768, which combines the classical X25519 with ML-KEM, so that both would have to fail. My [short script](https://github.com/SuleymanKilincc/blog-experiments/tree/main/post-quantum-check) connects to a server twice, once offering only X25519 and once offering only the hybrid. On 8 December, from my connection:',
        },
        {
          type: 'ul',
          items: [
            'suleymankilinc.com and database.suleymankilinc.com accepted the hybrid.',
            'cloudflare.com and www.google.com accepted it too.',
            'github.com refused the hybrid while accepting X25519. That is useful as a control: it shows the test can say no.',
          ],
        },
        {
          type: 'p',
          text: 'I did nothing to get this. Both of my sites are served by Netlify, and the support came with it. It is also only half of the job: all five certificates, mine included, still use classical elliptic-curve keys. And the test shows that a server accepts the hybrid when asked, not that every visitor uses it, which depends on their browser. It says nothing about email, SSH or data stored on a server.',
        },
        { type: 'h2', text: 'What I would do now' },
        {
          type: 'ul',
          items: [
            'Keep your browser and operating system up to date.',
            'If you run a website, run the check. If it refuses the hybrid, look at what your host or CDN offers.',
            'If you write software, do not wire one algorithm into everything. Make it replaceable, and do not write your own cryptography.',
            'Do not make decisions based on rumours about a specific algorithm.',
          ],
        },
        {
          type: 'p',
          text: 'I will update this post if the withheld findings are published or reviewed by people outside the companies.',
        },
      ],
    },
    tr: {
      title: 'Yapay zeka şifrelemeyi kırdı mı? Yayınlanan, saklanan ve kendi ölçtüğüm',
      summary:
        'Söylentiler, ABD hükümetinden bir açıklama ve Anthropic\'in de içinde olduğu iki duyuru. Ortada iki ayrı hikaye var ve sadece biri dışarıdan kontrol edilebiliyor. Ayrıca bir sitenin kuantum sonrası anahtar değişimini kabul edip etmediğini test eden küçük bir betik.',
      blocks: [
        {
          type: 'p',
          text: 'Aralık 2026\'nın ilk haftasında önce ABD hükümeti, sonra dokuz teknoloji şirketi, sonra da Anthropic ile OpenAI kriptografiyle ilgili açıklamalar yayınladı. Tek bir soruya cevap bulmak için okudum: yapay zeka şifrelemeyi kırdı mı? Okuduklarımın hiçbiri, kullanımdaki bir şeyin kırıldığını göstermiyor. Uzun cevap ise daha az rahatlatıcı, çünkü hikayenin bir kısmı saklanıyor.',
        },
        { type: 'h2', text: 'Baştan söylenen bir çıkar çatışması' },
        {
          type: 'p',
          text: 'Anthropic bu hikayenin taraflarından biri. Claude\'u o yapıyor ve ben bu siteyi yapmak ve bu yazıları yazmaya yardım etmek için Claude Code kullanıyorum. Aşağıdakileri bunu bilerek okuyun. Beni kontrol edebilmeniz için asıl metinlere bağlantı veriyorum; bir şey yalnızca bir şirketin sözüne dayanıyorsa bunu belirtiyorum.',
        },
        { type: 'h2', text: 'Kısaca "kuantum sonrası" ne demek' },
        {
          type: 'p',
          text: 'Tarayıcınız güvenli bir siteyi açarken sunucuyla gizli bir anahtar üzerinde anlaşır ve sunucunun kim olduğunu kanıtlayan bir imzayı kontrol eder. İkisi için yaygın olarak kullanılan yöntemler, yeterince büyük bir kuantum bilgisayarın çözebileceği bir matematiğe dayanıyor. Bugün böyle bir bilgisayar yok, ama şifreli trafik şimdi kaydedilip ileride çözülebilir; bu yüzden önce anahtar anlaşması değiştiriliyor. Kuantum sonrası şifreleme, kuantum saldırılarına dayanacak şekilde tasarlanmış yöntemler demek. NIST standartlarından ikisi, anahtar anlaşması için ML-KEM ve imza için ML-DSA.',
        },
        { type: 'h2', text: 'Kolayca karışan iki hikaye' },
        {
          type: 'p',
          text: 'Birincisi açık. 30 Kasım\'da Anthropic, GitHub\'a [dört makale ve bir Lean biçimselleştirmesi](https://github.com/anthropics/formal-math/tree/main/lattices) koydu; README dosyasına göre sonuçları şirket içi bir araştırma Claude modeli bulmuş. En dikkat çeken iddia, ML-KEM ve ML-DSA\'nın altındaki kafes problemlerine karşı bir kuantum algoritması.',
        },
        {
          type: 'p',
          text: 'İkincisi açık değil. 2 Aralık\'ta ABD Ulusal Siber Direktörlüğü, NSA ve CISA [ortak bir açıklama](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities) yayınladı: yapay zeka şirketleri, kullanımdaki bazı kriptografinin güvenliğini etkileyen bulgular bildirmişti ve mevcut değerlendirmeye göre bu, hemen ve yaygın bir tehdit değildi. Hiçbir algoritma adı verilmiyor. 5 Aralık\'ta [Anthropic ve OpenAI](https://www.anthropic.com/news/joint-statement-cryptography), yayınlanmamış modelleri test ederken interneti koruyan bazı kriptografide ayrı ayrı zayıflıklar bulduklarını açıkladı. Yöntemlerini yayınlamıyorlar. Bu zayıflıkların NIST\'in kuantum sonrası standartlarını etkilemediğini ve kafes makaleleriyle ilgisiz olduğunu söylüyorlar.',
        },
        { type: 'h2', text: 'Açık kısım: ciddi bir araştırma, pratik bir tehdit değil' },
        {
          type: 'p',
          text: 'Üniversitelerden ve sektörden kriptografların oluşturduğu [Cryptography Incident Review Group](https://cirg.org/statements/1/) sonuçları erkenden gördü ve bir ilk değerlendirme yayınladı:',
        },
        {
          type: 'ul',
          items: [
            'ML-KEM ve ML-DSA\'ya karşı yeni saldırı, zaten bilinen saldırılardan çok daha fazla hesaplama istiyor; o saldırılar da zaten erişilemeyecek kadar uzaktaydı. Üstelik büyük ölçekli kuantum hesaplama gerektiriyor.',
            'Ölçek için şöyle yazıyorlar: en küçük parametre setlerinde 2^1000 kuantum işlemi bile saldırının maliyetinin çok altında kalır. Karşılaştırma için [Cloudflare](https://blog.cloudflare.com/pq-is-still-safe/), küçük ML-DSA sürümünün güvenlik hedefinin 2^128 olduğunu hatırlatıyor.',
            'Önemi asimptotik: bu standartlar belirli bir biçimde büyütülseydi, kuantum güvenlikleri sanıldığından çok daha yavaş artardı. Grup, saldırının geliştirilmesinin de beklenebileceğini söylüyor. "Bugün pratik değil" ile "konu kapandı" aynı şey değil.',
            'Gruba göre Anthropic, yaygın kafes sistemlerinin hiçbirine karşı klasik, yani kuantum olmayan saldırılarda bir ilerleme bulmadığını söylemiş.',
          ],
        },
        {
          type: 'p',
          text: 'Grubun önerisi, kuantum sonrası şifrelemeye geçişi geciktirmeden sürdürmek. Ben dört makaleyi okumadım, Lean ispatlarını yeniden derlemedim ve matematiği kendim değerlendiremem.',
        },
        { type: 'h2', text: 'Saklanan kısım: henüz kontrol edilecek bir şey yok' },
        {
          type: 'p',
          text: 'Bilinen: iki yapay zeka şirketi zayıflık bulduğunu söylüyor, ABD hükümeti de kendisine bildirildiğini söylüyor. Dokuz şirket (Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI ve Oracle) NIST standartlarına bir an önce geçilmesi [çağrısını destekliyor](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography). Cloudflare kendi hedefini 2029\'dan 2027\'ye çektiğini söylüyor; Anthropic ve OpenAI de 2027\'nin ilk yarısında geçeceklerini açıkladı.',
        },
        {
          type: 'p',
          text: 'Bilinmeyen: hangi kriptografi, ne kadar ciddi, ne kadar emek harcandı ve dışarıdan biri bunu tekrarlayabiliyor mu. Belirli bir sistemin kırıldığına dair iddialar görmüş olabilirsiniz. Okuduğum açıklamaların hiçbiri bunu söylemiyor, o yüzden bunları söylenti sayıyorum. NSA\'nın kendi sayfaları isteklerimi reddetti, bu yüzden tavsiye metninde ne yazdığı hakkında bir şey söylemiyorum.',
        },
        {
          type: 'p',
          text: 'Sistemler onarılırken ayrıntıları saklamak, sorumlu bildirimin normal bir parçası. Ama bu aynı zamanda, şimdilik buna güvenmek zorunda olduğumuz anlamına geliyor; güvendiklerimizin arasında bu cümlenin yazılmasına yardım eden modelin şirketi de var. İnceleme grubu, yapay zeka laboratuvarlarından neyi denediklerini, hangi sistemlerin dayandığını ve ne kadar emek harcadıklarını paylaşmalarını istiyor. Bence doğru olan bunu istemek.',
        },
        { type: 'h2', text: 'Kendi sitelerimde ölçtüğüm' },
        {
          type: 'p',
          text: 'Geçişin bir kısmını kendi bilgisayarınızdan kontrol edebilirsiniz. Web bağlantılarında X25519MLKEM768 adlı karma bir anahtar değişimi var; klasik X25519 ile ML-KEM\'i birleştiriyor, yani kırmak için ikisinin de aşılması gerekiyor. [Kısa betiğim](https://github.com/SuleymanKilincc/blog-experiments/tree/main/post-quantum-check) bir sunucuya iki kez bağlanıyor: birinde yalnızca X25519 öneriyor, diğerinde yalnızca karma yöntemi. 8 Aralık\'ta, kendi bağlantımdan:',
        },
        {
          type: 'ul',
          items: [
            'suleymankilinc.com ve database.suleymankilinc.com karma yöntemi kabul etti.',
            'cloudflare.com ve www.google.com da kabul etti.',
            'github.com, X25519\'u kabul ederken karma yöntemi reddetti. Bu bir kontrol olarak işe yarıyor: testin "hayır" diyebildiğini gösteriyor.',
          ],
        },
        {
          type: 'p',
          text: 'Bunun için hiçbir şey yapmadım. İki sitemi de Netlify sunuyor ve destek onunla birlikte geldi. Üstelik bu işin yalnızca yarısı: benimkiler dahil beş sertifikanın hepsi hâlâ klasik eliptik eğri anahtarı kullanıyor. Test ayrıca sunucunun istendiğinde karma yöntemi kabul ettiğini gösteriyor, her ziyaretçinin onu kullandığını değil; bu, tarayıcıya bağlı. E-posta, SSH ya da sunucuda saklanan veri hakkında ise hiçbir şey söylemiyor.',
        },
        { type: 'h2', text: 'Şimdi ne yapardım' },
        {
          type: 'ul',
          items: [
            'Tarayıcınızı ve işletim sisteminizi güncel tutun.',
            'Bir web sitesi işletiyorsanız testi çalıştırın. Karma yöntemi reddediyorsa barındırma veya CDN sağlayıcınızın ne sunduğuna bakın.',
            'Yazılım yazıyorsanız tek bir algoritmayı her yere gömmeyin. Değiştirilebilir yapın ve kendi şifrelemenizi yazmayın.',
            'Belirli bir algoritmayla ilgili söylentilere göre karar vermeyin.',
          ],
        },
        {
          type: 'p',
          text: 'Saklanan bulgular yayınlanırsa ya da şirketlerin dışından kişilerce incelenirse bu yazıyı güncelleyeceğim.',
        },
      ],
    },
  },
  {
    slug: 'riemann-hypothesis-claude-what-has-been-checked',
    date: '2026-12-01',
    readingMinutes: 6,
    en: {
      title: 'A Riemann hypothesis proof made with Claude: what has been checked, and what has not',
      summary:
        'On 20 November a mathematician at Anthropic released a machine-checked proof of the Riemann hypothesis, developed with Claude. The checking is unusually strong; the human understanding is not there yet. Here is what is established, what is only claimed, and my conflict of interest.',
      blocks: [
        {
          type: 'p',
          text: 'On 20 November 2026, Levent Alpöge, a mathematician at Anthropic, released a proof of the Riemann hypothesis and of its generalisation to Dirichlet L-functions, developed together with Claude. [Wikipedia](https://en.wikipedia.org/wiki/Alp%C3%B6ge\'s_proof_of_the_Riemann_hypothesis) describes him as an American and Turkish mathematician. [Science News](https://www.sciencenews.org/article/riemann-hypothesis-solved-math-ai) reports that the problem appears solved with AI\'s help. I am not a mathematician and I cannot check a proof like this. What I can do is report who has checked what, and be clear about where each claim comes from.',
        },
        { type: 'h2', text: 'A conflict of interest, stated up front' },
        {
          type: 'p',
          text: 'Anthropic makes Claude, and Alpöge works for Anthropic. I use Claude Code to build this site and to help write these posts, as the site says. So wherever I could, I leaned on people outside Anthropic: Science News, Scientific American, a page by a mathematician at the University of Waterloo, and Wikipedia as a secondary summary. I could not read Nature\'s coverage, which is behind a login. Alpöge\'s own [statement](https://alpo.ge/remark.pdf) is public; I have not read it myself and rely on how others describe it.',
        },
        { type: 'h2', text: 'What is claimed' },
        {
          type: 'ul',
          items: [
            'Alpöge says he developed the proof together with Claude over about six weeks, going back and forth with it, and that near the end Claude far outpaced him. That is Science News relaying his statement. It adds that the exact Claude version has not been disclosed. Wikipedia, citing the Wall Street Journal, says Claude did not work autonomously and that he guided it.',
            'The result is a formal proof in Lean, a system that turns mathematical arguments into code a computer can check. The original release is about 17 million lines in 175,187 files, according to the Waterloo page.',
            'On 25 November Luke Sernau, an Anthropic researcher, released shorter versions of the same formal proof, about 76,000 lines (compact) and 300,000 lines (readable), according to the Waterloo page and Wikipedia.',
          ],
        },
        { type: 'h2', text: 'What has been checked' },
        {
          type: 'p',
          text: 'This is the strong part. A Lean proof that compiles means a small, trusted program has checked every logical step, so the result does not depend on trusting the AI that wrote it. A [joint statement](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) from the Lean FRO and the Mathlib Initiative, dated 21 November, expresses full confidence that the proof is correct, as Science News and Scientific American report; I have not read the statement itself. People outside Anthropic also ran their own checks:',
        },
        {
          type: 'ul',
          items: [
            'Michael Rubinstein of the University of Waterloo, on [his page](https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/): all 175,187 modules compile, the five main theorems depend only on Lean\'s three standard axioms, and an independent checker accepted the 1,484,729 declarations those theorems rest on with no errors. He ran this on university servers using Claude Code as a tool; the checking itself is done by Lean\'s kernels, not by the AI. These are his own reports.',
            'Andrew Sutherland of MIT checked the five main theorems. Scientific American reports his view that the chance of an error is approximately zero; the Waterloo page and Wikipedia say he checked the shorter versions too.',
            'On 26 November Rubinstein reported that the compact version\'s 794 modules compile, with the same three axioms, and that a tool confirming the theorems match the challenge statement was accepted by six kernels. His cluster could not run that tool\'s sandbox, so by his account it ran without it.',
          ],
        },
        { type: 'h2', text: 'What this does and does not establish' },
        {
          type: 'p',
          text: 'A machine check says the proof follows from the axioms, if the statement written in Lean really is the Riemann hypothesis. That "if" is the first thing mathematicians asked about: does the formal statement mean what it should? Rubinstein says his verification page explains why the five theorems say what the Riemann hypothesis says, and that he scanned for anything that could smuggle in an unproved assumption. I have not read that page, so I cannot confirm it myself. Scientific American raises the same question and reports that a comparator tool has now been run, without giving details.',
        },
        { type: 'h2', text: 'What is not there yet' },
        {
          type: 'ul',
          items: [
            'A human-readable proof. Science News and Wikipedia both say mathematicians are still translating the argument into a form people can follow, and Wikipedia says no complete human-readable account has been published. The Waterloo page says the written draft reduces the main inequality to thirteen numbered hypotheses, none proved outright, and that parts of the shortened proof\'s outline are only sketched.',
            'Peer review. None of the sources I read describes it; the work is spreading through preprints, drafts and blog posts.',
            'Agreement on how to read it. Science News quotes Ken Ono calling it a landmark and Bryna Kra saying it is not AI alone: Claude learned from human mathematicians, and Alpöge is an experienced mathematician who worked with it. Wikipedia reports that Andrew Granville and Maksym Radziwill criticised the document\'s clarity, while James Maynard called it, if correct, a historic milestone.',
          ],
        },
        { type: 'h2', text: 'What I take from this' },
        {
          type: 'p',
          text: 'This is opinion, from someone who cannot check the mathematics. In the [first post of this series](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap) I wrote that AI made understanding a program cheap while checking that understanding did not get cheaper. This case has the opposite shape in one respect: the checking is as strong as it gets, because a proof assistant leaves no room for an error that merely looks convincing. What is missing is the other half, people understanding why it is true. Both cases come down to the same question to ask of any AI result: what kind of checking exists, and who has done it? Here the answer is better than usual. It is still not the same as a proof a mathematician can read.',
        },
        {
          type: 'p',
          text: 'I will update this post when a human-readable proof or a formal review appears.',
        },
      ],
    },
    tr: {
      title: 'Claude ile yapılan bir Riemann hipotezi ispatı: neler kontrol edildi, neler edilmedi',
      summary:
        '20 Kasım\'da Anthropic\'te çalışan bir matematikçi, Claude ile geliştirdiği, makinece doğrulanmış bir Riemann hipotezi ispatı yayınladı. Doğrulama alışılmadık ölçüde güçlü; insanın anlaması ise henüz yok. İşte kesinleşenler, sadece iddia edilenler ve benim çıkar çatışmam.',
      blocks: [
        {
          type: 'p',
          text: '20 Kasım 2026\'da Anthropic\'te çalışan matematikçi Levent Alpöge, Claude ile birlikte geliştirdiği, Riemann hipotezinin ve onun Dirichlet L-fonksiyonlarına genellemesinin bir ispatını yayınladı. [Wikipedia](https://en.wikipedia.org/wiki/Alp%C3%B6ge\'s_proof_of_the_Riemann_hypothesis) onu Amerikalı ve Türk bir matematikçi olarak tanımlıyor. [Science News](https://www.sciencenews.org/article/riemann-hypothesis-solved-math-ai) problemin yapay zekanın yardımıyla çözülmüş göründüğünü bildiriyor. Ben matematikçi değilim ve böyle bir ispatı kontrol edemem. Yapabildiğim, kimin neyi kontrol ettiğini aktarmak ve her iddianın nereden geldiğini açık söylemek.',
        },
        { type: 'h2', text: 'Baştan söylenen bir çıkar çatışması' },
        {
          type: 'p',
          text: 'Claude\'u Anthropic yapıyor ve Alpöge Anthropic\'te çalışıyor. Ben bu siteyi yapmak ve bu yazıları yazmaya yardım etmek için Claude Code kullanıyorum, site de bunu söylüyor. Bu yüzden elimden geldiğince Anthropic dışındaki kaynaklara dayandım: Science News, Scientific American, Waterloo Üniversitesi\'nden bir matematikçinin sayfası ve ikincil özet olarak Wikipedia. Nature\'ın haberini giriş duvarının arkasında olduğu için okuyamadım. Alpöge\'nin kendi [açıklaması](https://alpo.ge/remark.pdf) herkese açık; ben kendim okumadım, başkalarının aktardığına dayanıyorum.',
        },
        { type: 'h2', text: 'İddia edilen' },
        {
          type: 'ul',
          items: [
            'Alpöge ispatı Claude ile yaklaşık altı haftada, onunla gidip gelerek geliştirdiğini ve sona doğru Claude\'un onu çok geride bıraktığını söylüyor. Bu, Science News\'ün onun açıklamasını aktarması. Haber ayrıca kullanılan Claude sürümünün açıklanmadığını ekliyor. Wikipedia, Wall Street Journal\'a dayanarak, Claude\'un özerk çalışmadığını ve onu Alpöge\'nin yönlendirdiğini söylüyor.',
            'Sonuç, matematiksel argümanları bilgisayarın kontrol edebileceği koda çeviren Lean sisteminde biçimsel bir ispat. Waterloo sayfasına göre ilk yayın 175.187 dosyada yaklaşık 17 milyon satır.',
            '25 Kasım\'da Anthropic araştırmacısı Luke Sernau, aynı biçimsel ispatın daha kısa sürümlerini yayınladı: yaklaşık 76.000 satır (kompakt) ve 300.000 satır (okunabilir). Kaynak Waterloo sayfası ve Wikipedia.',
          ],
        },
        { type: 'h2', text: 'Kontrol edilen' },
        {
          type: 'p',
          text: 'Güçlü kısım bu. Derlenen bir Lean ispatı, küçük ve güvenilir bir programın her mantık adımını kontrol ettiği anlamına gelir; yani sonuç, onu yazan yapay zekaya güvenmeye bağlı değil. Lean FRO ve Mathlib Initiative\'in 21 Kasım tarihli [ortak açıklaması](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) ispatın doğruluğuna tam güven duyduğunu belirtiyor; bunu Science News ve Scientific American aktarıyor, açıklamanın kendisini okumadım. Anthropic dışındaki kişiler de kendi kontrollerini yaptı:',
        },
        {
          type: 'ul',
          items: [
            'Waterloo Üniversitesi\'nden Michael Rubinstein, [kendi sayfasında](https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/): 175.187 modülün hepsi derleniyor, beş ana teorem yalnızca Lean\'in üç standart aksiyomuna dayanıyor ve bağımsız bir denetleyici, teoremlerin dayandığı 1.484.729 bildirimi hatasız kabul etti. Bunu üniversite sunucularında, Claude Code\'u araç olarak kullanarak çalıştırmış; kontrolü yapan yapay zeka değil, Lean\'in çekirdekleri. Bunlar onun kendi bildirimleri.',
            'MIT\'den Andrew Sutherland beş ana teoremi kontrol etti. Scientific American hata ihtimalinin yaklaşık sıfır olduğu yönündeki görüşünü aktarıyor; Waterloo sayfası ve Wikipedia kısa sürümleri de kontrol ettiğini söylüyor.',
            '26 Kasım\'da Rubinstein, kompakt sürümün 794 modülünün derlendiğini, aynı üç aksiyomun geçerli olduğunu ve teoremlerin meydan okuma ifadesiyle eşleştiğini doğrulayan aracın altı çekirdek tarafından kabul edildiğini bildirdi. Kümesi o aracın kum havuzunu çalıştıramadığı için, kendi anlatımına göre onsuz çalıştırılmış.',
          ],
        },
        { type: 'h2', text: 'Bunun gösterdiği ve göstermediği' },
        {
          type: 'p',
          text: 'Makine kontrolü, Lean\'de yazılan ifade gerçekten Riemann hipotezi ise, ispatın aksiyomlardan çıktığını söyler. Bu "ise", matematikçilerin ilk sorduğu şey: biçimsel ifade olması gerekeni mi söylüyor? Rubinstein, doğrulama sayfasının beş teoremin neden Riemann hipotezinin söylediğini söylediğini açıkladığını ve kanıtlanmamış bir varsayımı gizlice sokabilecek herhangi bir şey için tarama yaptığını söylüyor. O sayfayı okumadım, o yüzden kendim doğrulayamam. Scientific American aynı soruyu soruyor ve bir karşılaştırıcı aracın artık çalıştırıldığını, ayrıntı vermeden bildiriyor.',
        },
        { type: 'h2', text: 'Henüz olmayan' },
        {
          type: 'ul',
          items: [
            'İnsanın okuyabileceği bir ispat. Science News ve Wikipedia, matematikçilerin argümanı insanların takip edebileceği bir biçime çevirmeye hâlâ çalıştığını söylüyor; Wikipedia, tam bir insan tarafından okunabilir anlatımın yayınlanmadığını belirtiyor. Waterloo sayfası, yazılı taslağın ana eşitsizliği on üç numaralı varsayıma indirgediğini, hiçbirinin doğrudan kanıtlanmadığını ve kısa ispatın taslağının bazı kısımlarının yalnızca ana hatlarıyla çizildiğini söylüyor.',
            'Hakem değerlendirmesi. Okuduğum kaynakların hiçbiri bunu anlatmıyor; çalışma ön baskılar, taslaklar ve blog yazıları üzerinden yayılıyor.',
            'Nasıl okunacağı konusunda uzlaşı. Science News, Ken Ono\'nun bunu bir dönüm noktası olarak nitelendirdiğini ve Bryna Kra\'nın bunun tek başına yapay zeka olmadığını söylediğini aktarıyor: Claude insan matematikçilerin çalışmalarından öğrendi ve Alpöge onunla çalışan deneyimli bir matematikçi. Wikipedia, Andrew Granville ve Maksym Radziwill\'in belgenin anlaşılırlığını eleştirdiğini, James Maynard\'ın ise doğruysa bunu tarihi bir dönüm noktası olarak nitelendirdiğini bildiriyor.',
          ],
        },
        { type: 'h2', text: 'Bundan çıkardığım' },
        {
          type: 'p',
          text: 'Bu bir görüş, matematiği kontrol edemeyen birinden. Bu serinin [ilk yazısında](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap) yapay zekanın bir programı anlamayı ucuzlattığını, ama bu anlayışı kontrol etmenin ucuzlamadığını yazmıştım. Bu olay bir bakımdan ters yapıda: kontrol olabileceğinin en güçlüsü, çünkü bir ispat asistanı yalnızca inandırıcı görünen bir hataya yer bırakmaz. Eksik olan diğer yarısı, insanların bunun neden doğru olduğunu anlaması. İkisi de her yapay zeka sonucuna sorulacak aynı soruya çıkıyor: ne tür bir kontrol var ve onu kim yaptı? Burada cevap alışılandan iyi. Yine de bir matematikçinin okuyabileceği bir ispatla aynı şey değil.',
        },
        {
          type: 'p',
          text: 'İnsanın okuyabileceği bir ispat ya da resmi bir inceleme çıktığında bu yazıyı güncelleyeceğim.',
        },
      ],
    },
  },
  {
    slug: 'gta-6-leak-files-are-not-a-game',
    date: '2026-11-23',
    readingMinutes: 7,
    en: {
      title: 'A leaked game is a pile of files. What AI changed is everything that comes after.',
      summary:
        'A group says it has released the Xbox build of GTA 6 and its executable. Whether the files are real is unverified, but one thing about the community around them I could check: it works with AI tools, and the pace shows.',
      blocks: [
        {
          type: 'p',
          text: 'GTA 6 launched on consoles on 19 November. The same day, a leaker known as Cyberleek (spelled Cyberleak in some outlets) said it had a full Xbox build of the game and was sharing it. On 23 November, [KeenGamer reports](https://www.keengamer.com/articles/news/gta-6-leaker-cyberleek-releases-xbox-executable-file-completing-alleged-leak/), citing GameGPU, the group released the main executable it had been holding back, about three hours before its own deadline. I haven\'t touched any of this material and I\'m not linking to it. This post is not about the leak itself. It is about what happens to a leak in a world where AI tools exist, and I\'ve tried to keep what is reported apart from what is claimed and from what I could measure.',
        },
        {
          type: 'p',
          text: 'The news below rests on two articles I could read in full, KeenGamer\'s and [Gamereactor\'s](https://www.gamereactor.eu/gta-6-cyberleak-emulation-wall/) from 21 November. Other outlets cover the story too; I couldn\'t open them, so I haven\'t used them.',
        },
        { type: 'h2', text: 'Reported, claimed, unverified' },
        {
          type: 'ul',
          items: [
            'Reported: the group released an archive of about 209 GB and later an executable, for Xbox build 1.0.2.1, with SHA-256 checksums.',
            'Unverified: whether any of it is authentic. KeenGamer says checksums prove nothing about where files come from, and that Rockstar hasn\'t authenticated them. Gamereactor relays early impressions from members of the hacking community that the build looks genuine but lacked its launcher, and a social media post from a malware-research archive saying the files contain real GTA 6 assets. Those are impressions, not confirmation.',
            'Rockstar: neither article quotes a statement from Rockstar or Take-Two about this build.',
            'Claimed by the group: that PC players could have the game running within a week. Gamereactor calls this doubtful, and KeenGamer says no independently verified playable PC build has appeared.',
            'Safety: KeenGamer notes that researchers have already found fake sites using the group\'s name to spread malware disguised as GTA 6 files. An executable from an anonymous group, tied to a cryptocurrency token, should be treated as hostile.',
          ],
        },
        { type: 'h2', text: 'Files are not a game' },
        {
          type: 'p',
          text: 'The files are for the Xbox Series X|S. According to Gamereactor there is no working Xbox Series X|S emulator, so there is no ready-made way to run them on a PC. The remaining route is recompilation: translating the console\'s code so it runs natively on a PC, which the article describes as far slower and less certain.',
        },
        {
          type: 'p',
          text: 'Why would that route be thinkable at all? Microsoft describes the console as an [8-core Zen 2 CPU with an RDNA 2 GPU](https://news.xbox.com/en-us/2020/03/16/xbox-series-x-tech/), the same AMD families that sit in PCs. That is my reading, not a claim from the reports: the processor already speaks a PC\'s instruction set, so the hard part is not a new CPU but everything around it, the console\'s system calls and its graphics path. That is exactly the kind of tedious, well-defined translation work that AI coding tools are good at, and exactly the kind that is very hard to check.',
        },
        { type: 'h2', text: 'The emulator community builds with AI. That part is checkable' },
        {
          type: 'p',
          text: 'To be precise about the claim: it is not that the leak group used AI, and nothing I read says so. It is about the community that builds emulators and recompilation tools once files like these exist. Gamereactor points the same way, attributing to a former Rockstar technical director the view that the studio would benefit from an early PC port, given the rise of AI-assisted ports. That is an opinion. Here is something measurable.',
        },
        {
          type: 'p',
          text: 'AnyPS5 is an open-source project that relinks PS5 programs into native PC programs. It is one example, not the whole scene, but its repository is public, so on 23 November I could measure three things:',
        },
        {
          type: 'ul',
          items: [
            'About 9,200 of its about 49,300 commits (roughly 19%) carry a Co-authored-by line naming a Claude model, according to GitHub\'s commit search. The earliest I found is from 25 September; the newest is from today. A trailer shows an AI was involved in a commit, not how much of the code it wrote, and search counts are approximate.',
            'Its [contributing guide](https://github.com/boykopovar/AnyPS5/blob/main/CONTRIBUTING.md) tells contributors to say whether a change was written with AI assistance, and that the author is responsible for every line. A project that needs that rule is a project where it happens.',
            'The pace is large. Its [own history page](https://boykopovar.github.io/AnyPS5/history.html) shows 568 of 1,693 known system library functions implemented on 15 September (33.55%) and 18,015 of 39,306 on 23 November (45.83%). The implemented count grew about 32 times in ten weeks, and the list of known functions about 23 times. As the project\'s [progress page](https://boykopovar.github.io/AnyPS5/progress.html) says, that counts source code, not whether games run.',
          ],
        },
        { type: 'h2', text: 'What I take from this' },
        {
          type: 'p',
          text: 'This is opinion, built on one measured project, and I\'d rather say so than dress it up. A few years ago, relinking a console\'s executables into native programs was something you would expect from a funded team over years. Now a volunteer project is doing it in public, with AI tools involved in a large share of the commits, and in ten weeks it went from a third of a known list to nearly half of a list twenty times longer. Something that was not realistic for a small group has become something a small group attempts. That, more than any single leak, is the change.',
        },
        {
          type: 'p',
          text: 'What I can\'t show is that AI causes more leaks. Leaks of this kind long predate AI coding tools: in 2022, [Rockstar confirmed](https://variety.com/2022/digital/news/grand-theft-auto-6-leak-rockstar-games-hack-1235376727) it had been hacked and that early GTA 6 footage had leaked. What I think AI lowers is the cost of what comes after: understanding, translating and rebuilding. And the cost of checking whether the result is right has not fallen with it, which is the point of the [first post of this series](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap).',
        },
        { type: 'h2', text: 'A claim that can be checked' },
        {
          type: 'p',
          text: 'The group said a PC build would be running within a week. That is a testable claim with a date: 30 November. If a verified, playable PC build exists by then, the claim held, and it would be a striking data point for everything above; the reports I read say none exists today. I will add an update to this post either way.',
        },
        { type: 'h2', text: 'Update, 24 November: Leonida disappears' },
        {
          type: 'p',
          text: 'Since I wrote this, one of the PC-port projects has stopped. Leonida, which set out to recompile the leaked Xbox build into a native Windows program, lost its Discord server and its public GitHub repository on 23 November. [VGTimes reports](https://vgtimes.com/gaming-news/175543-gta-6-reaches-the-boot-stage-on-pc-as-leonida-creator-quits.html) that the creator announced on X that he was quitting, and said in a follow-up that Rockstar having his Discord server taken down was only one of his reasons. The same report says Rockstar has not commented. It is the only outlet on this I could read; several others would not open.',
        },
        {
          type: 'p',
          text: 'What I could check myself: the repository\'s address returns "not found" on GitHub. When I first looked, GitHub\'s public list of copyright notices showed no entry naming Leonida, and I wrote that; it was not the full picture, because the notice was published on 24 November. [GitHub\'s record of it](https://github.com/github/dmca/blob/master/2026/11/2026-11-24-take-two.md) shows Take-Two, Rockstar\'s parent company, asking GitHub to disable the Leonida repository and its forks, and GitHub applying the notice to a network of 3,007 repositories. So on the GitHub side the takedown is documented, and it was a copyright notice. Take-Two\'s argument, as the notice states it, is that the project is a derivative work of GTA VI, that it breaks Rockstar\'s terms of service, and that "bring your own files" does not change that. Those are Take-Two\'s claims, not findings. On the Discord side I still have no primary source, only the creator\'s account as VGTimes relays it.',
        },
        {
          type: 'p',
          text: 'On how far it got, the same report says Leonida reached a black screen with cutting-out audio on 23 November, and that its lead developer estimated the game was at least a week from playable. That fits the claim I am watching on 30 November. Nobody I read says the game ran. The report does not mention AI in connection with this project either, so I am not claiming it.',
        },
        {
          type: 'p',
          text: 'Copies and continuations of the project have already appeared on GitHub. I have not looked inside them and I am not linking to them, and search results are also showing sites that advertise Leonida downloads, which I have not visited. Given the malware warnings KeenGamer reported, I would treat those as hostile. One thing I will say as opinion: code that exists in the open does not vanish when its maintainer does.',
        },
        { type: 'h2', text: 'Update, 1 December: the one-week claim' },
        {
          type: 'p',
          text: 'The group said a PC build would be running within a week. That week is up. My test was a verified, playable PC build, and by that test the claim did not hold: nothing I read says a build is playable. A looser reading does better. [Notebookcheck reports](https://www.notebookcheck.net/GTA-6-PC-ports-reach-gameplay-despite-Take-Two-s-GitHub-DMCA.1459752.0.html), citing a community tracker, that at least six community builds had reached interactive gameplay, the furthest past the opening prologue and into a first mission, at about 2 to 5 frames per second, with broken lighting and frequent crashes, and it calls them far from playable. Those figures come from the tracker and from clips people posted, not from anything I could check.',
        },
        {
          type: 'p',
          text: 'In short: something now runs on PCs, slowly and badly, and nothing playable has been verified. Notebookcheck does not mention AI in connection with these builds, so what I can say about AI is still the one project measured above. I have not looked at the builds themselves and I am not linking to them.',
        },
        { type: 'h2', text: 'Where I stand' },
        {
          type: 'p',
          text: 'Studying how software works is one thing. Passing around a studio\'s unreleased game is another, and it harms the people who spent years making it. That is why this post has no download links, no instructions and no pointers to where the files are, and why I would advise against running anything from a source like this.',
        },
      ],
    },
    tr: {
      title: 'Sızdırılan bir oyun bir dosya yığınıdır. Yapay zekanın değiştirdiği, sonrasında gelen her şeydir.',
      summary:
        'Bir grup GTA 6\'nın Xbox sürümünü ve çalıştırılabilir dosyasını yayınladığını söylüyor. Dosyaların gerçek olup olmadığı doğrulanmadı, ama etraflarındaki topluluk hakkında kontrol edebildiğim bir şey var: yapay zeka araçlarıyla çalışıyor ve hızı bunu gösteriyor.',
      blocks: [
        {
          type: 'p',
          text: 'GTA 6 19 Kasım\'da konsollarda çıktı. Aynı gün Cyberleek adıyla bilinen bir sızdırıcı (bazı yayınlarda Cyberleak yazılıyor) oyunun eksiksiz bir Xbox yapısına sahip olduğunu ve paylaştığını söyledi. 23 Kasım\'da, [KeenGamer\'ın bildirdiğine göre](https://www.keengamer.com/articles/news/gta-6-leaker-cyberleek-releases-xbox-executable-file-completing-alleged-leak/) ve GameGPU\'ya dayanarak, grup elinde tuttuğu ana çalıştırılabilir dosyayı kendi son tarihinden yaklaşık üç saat önce yayınladı. Bu materyale dokunmadım ve ona link vermiyorum. Bu yazı sızıntının kendisi hakkında değil. Yapay zeka araçlarının olduğu bir dünyada bir sızıntıya ne olduğu hakkında ve bildirilenleri, sadece iddia edilenlerden ve ölçebildiklerimden ayrı tutmaya çalıştım.',
        },
        {
          type: 'p',
          text: 'Aşağıdaki haber, tam olarak okuyabildiğim iki yazıya dayanıyor: KeenGamer\'ın ve 21 Kasım tarihli [Gamereactor\'ın](https://www.gamereactor.eu/gta-6-cyberleak-emulation-wall/) yazısı. Haberi başka yayınlar da veriyor; onları açamadım, bu yüzden kullanmadım.',
        },
        { type: 'h2', text: 'Bildirilen, iddia edilen, doğrulanmamış' },
        {
          type: 'ul',
          items: [
            'Bildirilen: grup yaklaşık 209 GB\'lık bir arşiv ve sonra Xbox yapısı 1.0.2.1 için SHA-256 özet değerleriyle birlikte bir çalıştırılabilir dosya yayınladı.',
            'Doğrulanmamış: bunların hiçbirinin gerçek olup olmadığı. KeenGamer özet değerlerinin dosyaların nereden geldiği hakkında bir şey kanıtlamadığını ve Rockstar\'ın dosyaları doğrulamadığını söylüyor. Gamereactor, hacker topluluğundan kişilerin yapının gerçek göründüğü ama başlatıcısının eksik olduğu yönündeki ilk izlenimlerini ve bir kötü amaçlı yazılım araştırma arşivinin sosyal medyada dosyaların gerçek GTA 6 varlıkları içerdiğini söyleyen paylaşımını aktarıyor. Bunlar izlenim, teyit değil.',
            'Rockstar: iki yazı da Rockstar ya da Take-Two\'dan bu yapı hakkında bir açıklamadan alıntı yapmıyor.',
            'Grubun iddiası: PC oyuncularının oyunu bir hafta içinde çalıştırabileceği. Gamereactor bunu şüpheli buluyor ve KeenGamer bağımsız olarak doğrulanmış oynanabilir bir PC yapısının ortaya çıkmadığını söylüyor.',
            'Güvenlik: KeenGamer, araştırmacıların grubun adını kullanıp GTA 6 dosyası görünümünde kötü amaçlı yazılım yayan sahte siteler bulduğunu not ediyor. Anonim bir gruptan gelen, kripto para birimine bağlı bir çalıştırılabilir dosyaya düşman gözüyle bakılmalı.',
          ],
        },
        { type: 'h2', text: 'Dosyalar oyun değildir' },
        {
          type: 'p',
          text: 'Dosyalar Xbox Series X|S için. Gamereactor\'a göre çalışan bir Xbox Series X|S emülatörü yok, dolayısıyla bunları bir PC\'de çalıştırmanın hazır bir yolu yok. Geriye kalan yol yeniden derleme: konsolun kodunu bir PC\'de yerel olarak çalışacak biçimde çevirmek; yazı bunu çok daha yavaş ve daha belirsiz diye tanımlıyor.',
        },
        {
          type: 'p',
          text: 'Bu yol neden akla bile geliyor? Microsoft konsolu [8 çekirdekli bir Zen 2 işlemci ve RDNA 2 ekran kartı](https://news.xbox.com/en-us/2020/03/16/xbox-series-x-tech/) olarak tanımlıyor; yani PC\'lerde de bulunan AMD aileleri. Bu benim yorumum, raporların iddiası değil: işlemci zaten bir PC\'nin komut setini konuşuyor, dolayısıyla zor kısım yeni bir işlemci değil, onun etrafındaki her şey, yani konsolun sistem çağrıları ve grafik yolu. Bu, yapay zeka kodlama araçlarının iyi olduğu türden sıkıcı ve iyi tanımlı çeviri işi, ve aynı zamanda doğruluğunu kontrol etmenin çok zor olduğu türden.',
        },
        { type: 'h2', text: 'Emülatör topluluğu yapay zekayla geliştiriyor. Bu kısım kontrol edilebilir' },
        {
          type: 'p',
          text: 'İddiayı net koyayım: sızıntı grubunun yapay zeka kullandığı değil; okuduğum hiçbir şey bunu söylemiyor. İddia, bunun gibi dosyalar ortaya çıktığında emülatör ve yeniden derleme araçlarını geliştiren topluluk hakkında. Gamereactor da aynı yöne işaret ediyor: eski bir Rockstar teknik direktörüne, yapay zeka destekli port\'ların yükseldiği düşünülünce stüdyonun erken bir PC port\'undan fayda göreceği görüşünü atfediyor. Bu bir görüş. Ölçülebilir olan şey şu.',
        },
        {
          type: 'p',
          text: 'AnyPS5, PS5 programlarını yerel PC programlarına dönüştüren açık kaynaklı bir proje. Tüm sahne değil, tek bir örnek; ama deposu herkese açık olduğu için 23 Kasım\'da üç şeyi ölçebildim:',
        },
        {
          type: 'ul',
          items: [
            'GitHub\'ın commit aramasına göre yaklaşık 49.300 commit\'inin yaklaşık 9.200\'ünde (kabaca %19) bir Claude modelini ortak yazar olarak gösteren bir Co-authored-by satırı var. Bulduğum en eskisi 25 Eylül\'den, en yenisi bugünden. Bu satır, bir commit\'te yapay zekanın rol aldığını gösterir; kodun ne kadarını yazdığını değil, ve arama sayıları yaklaşıktır.',
            '[Katkı rehberi](https://github.com/boykopovar/AnyPS5/blob/main/CONTRIBUTING.md) katılımcılara bir değişikliğin yapay zeka yardımıyla yazılıp yazılmadığını söylemelerini ve her satırdan yazarın sorumlu olduğunu belirtiyor. Böyle bir kurala ihtiyaç duyan bir proje, bunun yaşandığı bir proje.',
            'Hız büyük. [Kendi geçmiş sayfası](https://boykopovar.github.io/AnyPS5/history.html) 15 Eylül\'de bilinen 1.693 sistem kütüphanesi fonksiyonunun 568\'inin yapıldığını (%33,55), 23 Kasım\'da ise 39.306\'nın 18.015\'inin yapıldığını (%45,83) gösteriyor. Yapılan sayısı on haftada yaklaşık 32 kat, bilinen fonksiyonların listesi yaklaşık 23 kat büyüdü. Projenin [ilerleme sayfasının](https://boykopovar.github.io/AnyPS5/progress.html) söylediği gibi, bu kaynak kodu sayıyor; oyunların çalışıp çalışmadığını değil.',
          ],
        },
        { type: 'h2', text: 'Bundan çıkardığım' },
        {
          type: 'p',
          text: 'Bu bir görüş ve tek bir ölçülmüş projeye dayanıyor; bunu süslemek yerine söylemeyi tercih ederim. Birkaç yıl önce bir konsolun çalıştırılabilir dosyalarını yerel programlara dönüştürmek, yıllar süren, finanse edilen bir ekipten beklenecek bir iş olurdu. Şimdi bir gönüllü proje bunu herkesin gözü önünde yapıyor, commit\'lerin büyük bir kısmında yapay zeka araçları rol alıyor ve on haftada bilinen listenin üçte birinden, yirmi kat uzayan bir listenin neredeyse yarısına geçti. Küçük bir grup için gerçekçi olmayan bir şey, küçük bir grubun denediği bir şey haline geldi. Değişim, herhangi bir tekil sızıntıdan çok bu.',
        },
        {
          type: 'p',
          text: 'Gösteremediğim şey yapay zekanın daha fazla sızıntıya yol açtığı. Bu türden sızıntılar yapay zeka kodlama araçlarından çok önce de oluyordu: 2022\'de [Rockstar](https://variety.com/2022/digital/news/grand-theft-auto-6-leak-rockstar-games-hack-1235376727) hacklendiğini ve erken GTA 6 görüntülerinin sızdığını doğruladı. Bence yapay zekanın düşürdüğü şey sonrasında gelenin maliyeti: anlamak, çevirmek ve yeniden kurmak. Sonucun doğru olup olmadığını kontrol etmenin maliyeti ise onunla birlikte düşmedi; bu serinin [ilk yazısının](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap) konusu da bu.',
        },
        { type: 'h2', text: 'Kontrol edilebilir bir iddia' },
        {
          type: 'p',
          text: 'Grup bir hafta içinde bir PC yapısının çalışacağını söyledi. Bu tarihi olan sınanabilir bir iddia: 30 Kasım. O tarihe kadar doğrulanmış, oynanabilir bir PC yapısı ortaya çıkarsa iddia tutmuş demektir ve yukarıdakilerin hepsi için çarpıcı bir veri noktası olur; okuduğum raporlar bugün böyle bir şey olmadığını söylüyor. Her iki durumda da bu yazıya bir güncelleme ekleyeceğim.',
        },
        { type: 'h2', text: 'Güncelleme, 24 Kasım: Leonida ortadan kayboldu' },
        {
          type: 'p',
          text: 'Bu yazıyı yazdıktan sonra PC port projelerinden biri durdu. Sızdırılan Xbox yapısını yerel bir Windows programına yeniden derlemeyi hedefleyen Leonida, 23 Kasım\'da Discord sunucusunu ve herkese açık GitHub deposunu kaybetti. [VGTimes\'ın bildirdiğine göre](https://vgtimes.com/gaming-news/175543-gta-6-reaches-the-boot-stage-on-pc-as-leonida-creator-quits.html) yaratıcısı X\'te bıraktığını duyurdu ve sonraki bir paylaşımda Rockstar\'ın Discord sunucusunu kapattırmasının sebeplerinden sadece biri olduğunu söyledi. Aynı haber Rockstar\'ın yorum yapmadığını belirtiyor. Bu konuda okuyabildiğim tek yayın bu; diğerlerinin birçoğu açılmadı.',
        },
        {
          type: 'p',
          text: 'Kendim kontrol edebildiklerim: deponun adresi GitHub\'da "bulunamadı" veriyor. İlk baktığımda GitHub\'ın herkese açık telif bildirimi listesinde Leonida\'yı anan bir kayıt yoktu ve bunu yazmıştım; bu tablonun tamamı değildi, çünkü bildirim 24 Kasım\'da yayınlandı. [GitHub\'ın kaydı](https://github.com/github/dmca/blob/master/2026/11/2026-11-24-take-two.md), Rockstar\'ın ana şirketi Take-Two\'nun GitHub\'dan Leonida deposunu ve çatallarını devre dışı bırakmasını istediğini ve GitHub\'ın bildirimi 3.007 depodan oluşan bir ağa uyguladığını gösteriyor. Yani GitHub tarafında kaldırma belgeli ve bir telif bildirimi. Take-Two\'nun gerekçesi, bildirimin kendi ifadesiyle, projenin GTA VI\'nın türev bir eseri olduğu, Rockstar\'ın hizmet şartlarını ihlal ettiği ve "kendi dosyanı getir" yaklaşımının bunu değiştirmediği. Bunlar Take-Two\'nun iddiaları, bulgu değil. Discord tarafında hâlâ birincil kaynağım yok, sadece VGTimes\'ın aktardığı yaratıcının anlatımı var.',
        },
        {
          type: 'p',
          text: 'Ne kadar ilerlediğine gelince, aynı haber Leonida\'nın 23 Kasım\'da siyah ekrana ve kesilen sese ulaştığını, baş geliştiricinin oyunun oynanabilir olmasına en az bir hafta olduğunu tahmin ettiğini söylüyor. Bu, 30 Kasım\'da izlediğim iddiayla uyuşuyor. Okuduğum hiç kimse oyunun çalıştığını söylemiyor. Haber bu projeyle bağlantılı olarak yapay zekadan da söz etmiyor, bu yüzden ben de iddia etmiyorum.',
        },
        {
          type: 'p',
          text: 'Projenin kopyaları ve devamları GitHub\'da şimdiden belirdi. İçlerine bakmadım ve link vermiyorum; arama sonuçlarında ayrıca Leonida indirmesi vaat eden siteler de çıkıyor, onlara da girmedim. KeenGamer\'ın bildirdiği kötü amaçlı yazılım uyarıları düşünülünce bunlara düşman gözüyle bakardım. Görüş olarak şunu söyleyeceğim: açıkta var olan kod, bakımcısı kaybolunca yok olmaz.',
        },
        { type: 'h2', text: 'Güncelleme, 1 Aralık: bir haftalık iddia' },
        {
          type: 'p',
          text: 'Grup bir hafta içinde bir PC yapısının çalışacağını söylemişti. O hafta doldu. Benim ölçütüm doğrulanmış, oynanabilir bir PC yapısıydı ve bu ölçüte göre iddia tutmadı: okuduğum hiçbir şey bir yapının oynanabilir olduğunu söylemiyor. Daha gevşek bir okuma daha iyi sonuç veriyor. [Notebookcheck](https://www.notebookcheck.net/GTA-6-PC-ports-reach-gameplay-despite-Take-Two-s-GitHub-DMCA.1459752.0.html), bir topluluk takipçisine dayanarak, en az altı topluluk yapısının etkileşimli oynanışa ulaştığını, en ileridekinin açılış bölümünü geçip ilk göreve girdiğini, saniyede yaklaşık 2 ila 5 kare hızıyla, bozuk ışıklandırma ve sık çökmelerle çalıştığını bildiriyor ve bunları oynanabilir olmaktan çok uzak diye tanımlıyor. Bu rakamlar takipçiden ve insanların paylaştığı kliplerden geliyor, benim kontrol edebildiğim bir şeyden değil.',
        },
        {
          type: 'p',
          text: 'Kısacası: artık bir şey PC\'lerde çalışıyor, yavaş ve kötü, ve oynanabilir olduğu doğrulanmış bir şey yok. Notebookcheck bu yapılarla bağlantılı olarak yapay zekadan söz etmiyor, bu yüzden yapay zeka hakkında söyleyebildiğim şey hâlâ yukarıda ölçtüğüm tek proje. Yapıların kendisine bakmadım ve link vermiyorum.',
        },
        { type: 'h2', text: 'Nerede duruyorum' },
        {
          type: 'p',
          text: 'Bir yazılımın nasıl çalıştığını incelemek başka bir şey. Bir stüdyonun yayınlanmamış oyununu elden ele dolaştırmak başka bir şey ve oyunu yıllarca emek vererek yapan insanlara zarar veriyor. Bu yüzden bu yazıda indirme linki, talimat ya da dosyaların nerede olduğuna dair bir işaret yok ve bunun gibi bir kaynaktan gelen hiçbir şeyi çalıştırmamanızı öneririm.',
        },
      ],
    },
  },
  {
    slug: 'blind-test-rebuilding-a-program-i-never-saw',
    date: '2026-10-13',
    readingMinutes: 7,
    en: {
      title: 'Part 2: a blind test on a program I had never seen',
      summary:
        'Another AI wrote a program and its tests; my assistant got only the obfuscated jar. The rebuild matched on all 30 hidden tests, and found three bugs that the program\'s own tests had walked past.',
      blocks: [
        {
          type: 'p',
          text: 'The [first experiment](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap) had an obvious weakness: the programs were mine, they were small, and the assistant had seen their file names. A fair test needs a program nobody on the reverse-engineering side has seen, and tests that side never sees either. So I set one up.',
        },
        { type: 'h2', text: 'The setup' },
        {
          type: 'ul',
          items: [
            'I asked another AI assistant, not Claude, for a deterministic Java console program and 30 test inputs. It wrote a store management system: categories, products, customer tiers, coupons and orders, in 13 classes and 1,772 lines.',
            'I kept the source on my machine and ran a script that compiled it without debug information, renamed every class, field and method with ProGuard (the entry class too), and left only the obfuscated jar where Claude could see it. The source, the original jar and the name map went into a private folder.',
            'Claude decompiled the jar, rebuilt readable Java from it, and tested the rebuild against the jar with inputs it generated itself.',
            'Then I ran my 30 hidden tests on both versions. Claude saw only the final count.',
          ],
        },
        { type: 'h2', text: 'Results' },
        {
          type: 'ul',
          items: [
            'All 30 hidden tests produced byte-identical output from the original and the rebuild.',
            'So did 200 randomly generated command scripts (39,820 commands) and 150 targeted scenarios.',
            'From opening the jar to a working rebuild took about 7 minutes of the assistant\'s time, by the system clock.',
            'Every one of the 204 text strings in the rebuild matches the original exactly. That was checked by a script this time, because in the first experiment the assistant had silently "fixed" a typo while retyping.',
          ],
        },
        { type: 'h2', text: '"200 out of 200" almost hid a gap' },
        {
          type: 'p',
          text: 'The random scripts all passed, and a quick count of what they had actually exercised showed that the loyalty bonus had never been triggered once. It needs one customer to complete five orders before a sixth, and random scripts spread orders across too many customers. So the 200 identical runs said nothing about that part of the program. Targeted scenarios then hit the loyalty bonus 35 times, a rejected coupon 80 times and the quantity discount 131 times, all identical. A passing comparison only vouches for the code it reached.',
        },
        { type: 'h2', text: 'Names: easier than it looks' },
        {
          type: 'p',
          text: '10 of the 13 classes got exactly their original names. That sounds impressive until you notice that six of those names were sitting in the program\'s own text: its toString methods print things like Category{id=...}. The other three differ only in wording, such as DiscountEngine versus PricingEngine. Across 181 fields and methods, 34% came back with the exact original name and half once getter prefixes and capitalisation are ignored. Only 12 of those 181 names appear anywhere in the program\'s strings, so most of the meaning was recovered from what the code does.',
        },
        { type: 'h2', text: 'Three bugs, and why its tests missed them' },
        {
          type: 'ul',
          items: [
            'A category can be given an extra bulk discount. The command answers "OK" and the setting shows up in the category list, but it is never applied: a 2,000 TL order still costs 2,000 TL. The class\'s own documentation promises "an extra 5% on orders of 500+ TL".',
            'When a single-use coupon has already been used, the error says the order does not meet the minimum amount, even when the order is 300 TL and the minimum is 50.',
            'Viewing an order that has not been finalized yet shows a total of 0.00, although a comment in the code says that summary only makes sense for finished orders.',
          ],
        },
        {
          type: 'p',
          text: 'The tests that came with the program wrote their expected results as comments, like "expected: 950.00", but never checked them. I checked them: all 18 expected amounts appear in the output. The only test that sets a bulk discount writes no expectation for it. The bug lives exactly in the one place the tests never looked at. An AI wrote the program and an AI wrote its tests, and both looked complete. It took a check from outside, reading the compiled program with no access to its source, to show what neither had covered.',
        },
        { type: 'h2', text: 'What this doesn\'t show' },
        {
          type: 'ul',
          items: [
            'The program describes itself. Its messages and toString formats name most of its concepts, which made recovering meaning much easier. Commercial software often encrypts or strips those strings.',
            'I tried adding string encryption with Skidfuscator, but on a program whose behaviour I already knew, its output crashed after the first line. Testing the tool first saved the blind test from a broken jar.',
            'The decompiler wasn\'t perfect: it printed both enum constructors as possibly corrupted, and they had to be rewritten from the logic.',
            'It is one program of under 2,000 lines, rebuilt by one assistant.',
          ],
        },
        { type: 'h2', text: 'Check it yourself' },
        {
          type: 'p',
          text: 'The obfuscated jar, the name map, the decompiled code, the original (its comments translated to English, with a check that the compiled classes are byte-identical), the rebuild, the 30 tests and every script are in the [blog-experiments repository](https://github.com/SuleymanKilincc/blog-experiments/tree/main/reverse-engineering/part2-blind-test). The full name-by-name comparison is in [names.md](https://github.com/SuleymanKilincc/blog-experiments/blob/main/reverse-engineering/part2-blind-test/names.md).',
        },
      ],
    },
    tr: {
      title: 'Bölüm 2: hiç görmediğim bir program üzerinde kör test',
      summary:
        'Başka bir yapay zeka bir program ve testlerini yazdı; asistanım sadece karıştırılmış jar dosyasını aldı. Yeniden kurulan program 30 gizli testin hepsinde aynı çıktıyı verdi ve programın kendi testlerinin kaçırdığı üç hatayı buldu.',
      blocks: [
        {
          type: 'p',
          text: '[İlk deneyin](https://suleymankilinc.com/blog/ai-made-reverse-engineering-cheap) bariz bir zayıflığı vardı: programlar benimdi, küçüktü ve asistan dosya adlarını görmüştü. Adil bir test için tersine mühendislik tarafında kimsenin görmediği bir program ve o tarafın hiç görmeyeceği testler gerekiyor. Ben de bunu kurdum.',
        },
        { type: 'h2', text: 'Düzenek' },
        {
          type: 'ul',
          items: [
            'Claude olmayan başka bir yapay zeka asistanından deterministik bir Java konsol programı ve 30 test girdisi istedim. Bir mağaza yönetim sistemi yazdı: kategoriler, ürünler, müşteri katmanları, kuponlar ve siparişler; 13 sınıf ve 1.772 satır.',
            'Kaynak kodu kendi bilgisayarımda tuttum ve onu debug bilgisi olmadan derleyen, ProGuard ile tüm sınıf, alan ve metot isimlerini (giriş sınıfı dahil) değiştiren ve Claude\'un görebileceği yere sadece karıştırılmış jar dosyasını bırakan bir script çalıştırdım. Kaynak kod, orijinal jar ve isim eşleşmeleri gizli bir klasörde kaldı.',
            'Claude jar dosyasını decompile etti, ondan okunabilir Java kodunu yeniden kurdu ve yeniden kurulan programı kendi ürettiği girdilerle jar dosyasına karşı test etti.',
            'Sonra 30 gizli testimi iki sürümde de çalıştırdım. Claude sadece son sayıyı gördü.',
          ],
        },
        { type: 'h2', text: 'Sonuçlar' },
        {
          type: 'ul',
          items: [
            '30 gizli testin hepsi orijinal ve yeniden kurulan sürümde bayt bayt aynı çıktıyı verdi.',
            'Rastgele üretilen 200 komut senaryosu (39.820 komut) ve 150 hedefli senaryo da aynı.',
            'Jar dosyasını açmaktan çalışan bir yeniden kuruluma kadar, sistem saatine göre asistanın yaklaşık 7 dakikası.',
            'Yeniden kurulan koddaki 204 metnin her biri orijinalle birebir aynı. Bunu bu sefer bir script kontrol etti, çünkü ilk deneyde asistan bir satırı yeniden yazarken bir yazım hatasını sessizce "düzeltmişti".',
          ],
        },
        { type: 'h2', text: '"200\'de 200" neredeyse bir boşluğu saklıyordu' },
        {
          type: 'p',
          text: 'Rastgele senaryoların hepsi geçti; ama gerçekte neyi çalıştırdıklarını sayınca sadakat bonusunun bir kez bile tetiklenmediği ortaya çıktı. Bonus için tek bir müşterinin altıncı siparişten önce beş siparişi tamamlaması gerekiyor; rastgele senaryolar siparişleri çok fazla müşteriye dağıtıyordu. Yani 200 aynı sonuç programın o kısmı hakkında hiçbir şey söylemiyordu. Ardından hedefli senaryolar sadakat bonusunu 35 kez, reddedilen kuponu 80 kez, toplu alım indirimini 131 kez çalıştırdı; hepsi aynı. Başarılı bir karşılaştırma sadece ulaştığı kod için kefil olur.',
        },
        { type: 'h2', text: 'İsimler: göründüğünden kolay' },
        {
          type: 'p',
          text: '13 sınıfın 10\'u birebir orijinal ismini aldı. Bu, isimlerin altısının programın kendi metninde durduğunu fark edene kadar etkileyici görünüyor: toString metotları Category{id=...} gibi şeyler basıyor. Kalan üçü sadece kelime seçimiyle farklı, örneğin DiscountEngine yerine PricingEngine. 181 alan ve metodun %34\'ü birebir orijinal ismiyle, getter önekleri ve büyük/küçük harf yok sayılınca yarısı aynı geldi. Bu 181 ismin sadece 12\'si programın metinlerinde geçiyor; yani anlamın çoğu kodun yaptığı işten çıkarıldı.',
        },
        { type: 'h2', text: 'Üç hata ve testlerin bunları neden kaçırdığı' },
        {
          type: 'ul',
          items: [
            'Bir kategoriye ek toplu indirim tanımlanabiliyor. Komut "OK" diyor ve ayar kategori listesinde görünüyor, ama hiç uygulanmıyor: 2.000 TL\'lik sipariş yine 2.000 TL. Sınıfın kendi açıklaması "500+ TL siparişte ek %5" vaat ediyor.',
            'Tek kullanımlık bir kupon zaten kullanılmışsa, sipariş 300 TL ve minimum 50 TL olsa bile hata mesajı siparişin minimum tutarı karşılamadığını söylüyor.',
            'Henüz tamamlanmamış bir siparişin detayı toplamı 0,00 gösteriyor; oysa koddaki bir yorum o özetin sadece tamamlanmış siparişlerde anlamlı olduğunu söylüyor.',
          ],
        },
        {
          type: 'p',
          text: 'Programla gelen testler beklenen sonuçları "beklenen: 950.00" gibi yorumlar olarak yazmış ama hiç kontrol etmiyor. Ben kontrol ettim: beklenen 18 tutarın 18\'i de çıktıda var. Toplu indirim tanımlayan tek test ise bunun için hiçbir beklenti yazmamış. Hata, testlerin hiç bakmadığı tek yerde yaşıyor. Programı da testlerini de bir yapay zeka yazdı ve ikisi de eksiksiz göründü. Hiçbirinin kapsamadığı şeyi göstermek için dışarıdan bir kontrol gerekti: derlenmiş programı, kaynağına erişmeden okumak.',
        },
        { type: 'h2', text: 'Bunun göstermedikleri' },
        {
          type: 'ul',
          items: [
            'Program kendini anlatıyor. Mesajları ve toString biçimleri kavramlarının çoğunun adını veriyor; bu da anlamı geri çıkarmayı çok kolaylaştırdı. Ticari yazılımlar bu metinleri genellikle şifreler ya da siler.',
            'Skidfuscator ile metin şifreleme eklemeyi denedim; ama davranışını zaten bildiğim bir programda çıktısı ilk satırdan sonra çöktü. Aracı önce test etmek, kör testi bozuk bir jar dosyasıyla harcamaktan kurtardı.',
            'Decompiler kusursuz değildi: iki enum yapıcısını bozulmuş olabilir diye bastı ve bunların mantıktan yeniden yazılması gerekti.',
            '2.000 satırın altında tek bir program ve onu yeniden kuran tek bir asistan.',
          ],
        },
        { type: 'h2', text: 'Kendiniz kontrol edin' },
        {
          type: 'p',
          text: 'Karıştırılmış jar dosyası, isim eşleşmeleri, decompile edilmiş kod, orijinal kod (yorumları İngilizceye çevrildi; derlenmiş sınıfların bayt bayt aynı olduğu da kontrol edildi), yeniden kurulan kod, 30 test ve bütün scriptler [blog-experiments reposunda](https://github.com/SuleymanKilincc/blog-experiments/tree/main/reverse-engineering/part2-blind-test). İsim isim karşılaştırmanın tamamı [names.md](https://github.com/SuleymanKilincc/blog-experiments/blob/main/reverse-engineering/part2-blind-test/names.md) dosyasında.',
        },
      ],
    },
  },
  {
    slug: 'ai-made-reverse-engineering-cheap',
    date: '2026-10-13',
    readingMinutes: 8,
    en: {
      title: 'AI made reverse engineering cheap. Checking it didn\'t get cheaper.',
      summary:
        'Game mashups, PS5 games relinked for PC, vulnerabilities found in closed binaries: reverse engineering has sped up. I ran a small experiment on two of my own Java programs to see what that speed is made of, and what it still costs.',
      blocks: [
        {
          type: 'p',
          text: 'Things we used to only imagine are being built now, and in days rather than years: one game\'s mechanics inside another, console games running natively on a PC, security holes found in software whose source nobody outside the company has seen. A lot of that speed comes from AI. It also has a price, and the growing dependence on AI is making parts of the industry question how much of this work anyone actually understands. Games and hardware are where my interests lie, so I wanted to look at it closely, and then try it on my own code.',
        },
        { type: 'h2', text: 'What\'s happening in games' },
        {
          type: 'ul',
          items: [
            'ArkWeb puts Spider-Man Remastered\'s web-swinging into Batman: Arkham Knight\'s Gotham. Viral posts said AI had "fused two games". What it actually does is run both games side by side and pass data between them through shared memory, with Arkham Knight as the visible host. Four of the project\'s six commits are co-authored by Claude, and its setup guide tells you to let an AI agent install it.',
            'Many of the other viral mashups, such as a block of Minecraft TNT sitting in Red Dead Redemption 2\'s Valentine, use the same trick: two games running at once, with AI writing the glue between them.',
            'AnyPS5 relinks PS5 executables into native Windows and Linux programs, without emulating the console. In October 2026 it reported translating every GPU shader instruction on its tracking list, and about 88% of the system library functions it has declared so far. News coverage lists only one game, a simple 2D platformer, as verified to run. You supply a game dumped from your own console; the project distributes none. Some of its commits are co-authored by Claude models too.',
            'Projects that turn old console games into native PC ports have accelerated with AI, and the community has split over it. A Smash Bros. PC port reportedly written entirely by AI in about 25 days turned out to have physics that were off in places, and some projects now state outright that they accept no AI-generated code.',
          ],
        },
        {
          type: 'p',
          text: 'Update, 23 November 2026: the AnyPS5 figure above has moved, and the reason matters more than the number. On 13 October the project\'s [own history page](https://boykopovar.github.io/AnyPS5/history.html) shows 3,158 of 3,599 declared system library functions implemented (87.75%). On 23 November it shows 18,015 of 39,306 (45.83%). The implemented count grew almost sixfold, but the list of declared functions grew about eleven times, mostly between 18 and 30 October, when the total went from 3,967 to 27,663. The README says the percentage covers the functions known so far and that the total grows. A percentage is only as stable as its denominator. The shader figure has the same property: against its own RDNA 2 table it decodes 1,460 of 1,460 instructions, while against a pinned gfx1013 reference of 1,560 instruction forms it decodes 1,484 (95.1%). The [progress page](https://boykopovar.github.io/AnyPS5/progress.html) calls it "a source-count estimate, not a compatibility measure". I left the original text above as I wrote it.',
        },
        { type: 'h2', text: 'What\'s happening in software and security' },
        {
          type: 'ul',
          items: [
            'Wiz used an AI-assisted reverse-engineering setup built on IDA to find a critical remote code execution bug in GitHub Enterprise Server\'s closed-source binaries. GitHub validated and patched it within about two hours.',
            'Google\'s Big Sleep agent has reported its first 20 vulnerabilities, in widely used open-source software such as FFmpeg and ImageMagick.',
            'The same speed is available to attackers. If reading a binary takes minutes instead of weeks, hiding things inside it buys much less time than it used to.',
          ],
        },
        { type: 'h2', text: 'What actually got cheaper' },
        {
          type: 'p',
          text: 'Reverse engineering always had two halves. One is tedious: reading assembly or decompiled code, guessing what a variable means, giving functions names, writing the glue that connects two systems. The other is checking: is this reconstruction actually equivalent to the original? AI collapsed the cost of the first half. It did very little for the second.',
        },
        {
          type: 'p',
          text: 'That explains the split in the port community. Projects that rebuild a game\'s source byte by byte have a built-in check: the compiler either reproduces the original binary exactly or it doesn\'t, so a wrong answer is rejected without anyone needing to trust it. Ports and mods built on top have no such check, and that is exactly where the quality arguments start.',
        },
        { type: 'h2', text: 'My experiment' },
        {
          type: 'p',
          text: 'I took two of my own early Java programs: a console Monopoly I wrote in my first year (291 lines) and a hardware scorer that rates a CPU and GPU pair and estimates FPS, which came before PerfHub (504 lines). Because the code is mine, there is no legal question. I compiled both without debug information, ran them through ProGuard so every class, field and method name became a, b, c, and decompiled the result with CFR. That is roughly what a released Java program looks like to someone who wants to understand it.',
        },
        {
          type: 'p',
          text: 'Then I had Claude, the assistant I build with, rewrite readable source from the decompiled code alone. The rule was that the original source stayed closed until the end. It had seen the file names when the repositories were cloned, so class names were not scored. Finally, both versions ran on the same inputs and their output was compared byte for byte. Monopoly rolls dice, so a small harness gave both versions the same random seed.',
        },
        { type: 'h2', text: 'Results' },
        {
          type: 'ul',
          items: [
            'Behaviour: 300 of 300 input cases produced identical output for the hardware scorer, and 60 of 60 seeded Monopoly games were identical, move for move. A control run with different inputs showed the comparison could tell them apart.',
            'Names: of 64 fields and methods, only 3 came back with exactly the original identifier, but nearly all came back with the same meaning: watDegeri became powerWatts, isParcacigisayisi became threadCount, kiraBedeli became rent.',
            'Time: a few minutes of the assistant\'s working time per program, by the system clock. For a person reading obfuscated code by hand, this would be an afternoon at least.',
          ],
        },
        { type: 'h2', text: 'What those numbers hide' },
        {
          type: 'ul',
          items: [
            'The meaning came from my own strings. Every field was printed next to a Turkish label, like "Bellek türü " followed by the value, so the program described itself. Commercial software often encrypts or strips those strings, and that would make this much harder.',
            'The decompiler\'s output for Monopoly did not even compile. CFR had mixed up variable types, so turning it into working code needed reasoning, not just renaming.',
            'The first comparison failed on every single case, and the reason is the most useful finding of the whole experiment. While retyping one line, the assistant had silently corrected a typo of mine, "sırasısyla" to "sırasıyla". A helpful change, and a wrong one, because the goal was the same program. Only the byte-for-byte comparison caught it. Without that test, the "fix" would have shipped.',
          ],
        },
        { type: 'h2', text: 'It found bugs I hadn\'t noticed' },
        {
          type: 'p',
          text: 'Reading my own program from the outside showed problems I had missed, and running the original binary confirmed each one:',
        },
        {
          type: 'ul',
          items: [
            'None of the 22 Intel CPUs in the hardware scorer can be selected. The program converts the input to upper case, so "i7" becomes "I7", but the keys were stored with a lower-case "i". All 14 Ryzen models work, which is why I never saw it.',
            'Typing "RED DEAD REDEMPTION 2" with an ordinary I is rejected, because the key was saved with the Turkish İ.',
            'The RX 9070 XT is displayed as an RX 9700 XT, and Cities: Skylines II recommends -32 GB of RAM. I had meant "32-64", and Java read it as a subtraction.',
          ],
        },
        {
          type: 'p',
          text: 'All of these are fixed now ([commit 1db52dd](https://github.com/SuleymanKilincc/Donanim-ve-Oyun-Benchmark-Hesaplamasi/commit/1db52dd)). Every listed CPU, GPU and game is accepted however it is typed, and on 150 inputs the old version already handled, only the lines I meant to change are different.',
        },
        { type: 'h2', text: 'Where I land' },
        {
          type: 'p',
          text: 'The costs are real. There is a line between interoperability, preservation and security research on one side and piracy on the other, and faster tools make it easier to cross. I won\'t write about cracking. The other cost is quieter: when AI writes the glue and nobody checks it, you get a port with the wrong physics, or a "fix" that changes what a program does.',
        },
        {
          type: 'quote',
          text: 'Understanding a binary is no longer the expensive part. Proving that your understanding is right still is.',
        },
        {
          type: 'p',
          text: 'Next I want to repeat the experiment with the strings encrypted, the way much commercial software ships, and see how much of the meaning survives.',
        },
        {
          type: 'p',
          text: 'Everything behind these numbers, including the rebuilt code, the comparison scripts and the checksum-pinned tools, is in the [blog-experiments repository](https://github.com/SuleymanKilincc/blog-experiments/tree/main/reverse-engineering), so you can rerun it yourself. Part 2 is a blind test on a program I had never seen: [Part 2: a blind test](https://suleymankilinc.com/blog/blind-test-rebuilding-a-program-i-never-saw).',
        },
      ],
    },
    tr: {
      title: 'Yapay zeka tersine mühendisliği ucuzlattı. Doğrulamayı değil.',
      summary:
        'Oyun karışımları, PC için yeniden bağlanan PS5 oyunları, kaynağı kapalı programlarda bulunan güvenlik açıkları: tersine mühendislik hızlandı. Bu hızın neyden oluştuğunu ve hâlâ neye mal olduğunu görmek için kendi iki Java programımda küçük bir deney yaptım.',
      blocks: [
        {
          type: 'p',
          text: 'Eskiden sadece hayal ettiğimiz şeyler artık yapılıyor, hem de yıllar değil günler içinde: bir oyunun mekaniği başka bir oyunun içinde, konsol oyunları PC\'de yerel olarak çalışıyor, kaynak kodunu şirket dışından kimsenin görmediği yazılımlarda güvenlik açıkları bulunuyor. Bu hızın büyük kısmı yapay zekadan geliyor. Ama bir bedeli de var ve yapay zekaya artan bağımlılık, sektörün bir kısmına bu işin ne kadarını gerçekten anladığımızı sorgulatıyor. İlgi alanlarım oyunlar ve donanım; bu yüzden konuya yakından bakmak, sonra da kendi kodumda denemek istedim.',
        },
        { type: 'h2', text: 'Oyunlarda neler oluyor' },
        {
          type: 'ul',
          items: [
            'ArkWeb, Spider-Man Remastered\'ın ağ atarak sallanma mekaniğini Batman: Arkham Knight\'ın Gotham\'ına taşıyor. Viral paylaşımlar yapay zekanın "iki oyunu birleştirdiğini" söyledi. Aslında yaptığı şey, iki oyunu yan yana çalıştırmak ve aralarındaki veriyi paylaşılan bellek üzerinden taşımak; görünen oyun Arkham Knight. Projenin altı commit\'inin dördü Claude ile ortak yazılmış ve kurulum rehberi, kurulumu bir yapay zeka ajanına yaptırmanızı söylüyor.',
            'Red Dead Redemption 2\'nin Valentine kasabasında duran bir Minecraft TNT\'si gibi diğer viral karışımların çoğu da aynı yöntemi kullanıyor: iki oyun aynı anda çalışıyor, aradaki yapıştırıcı kodu yapay zeka yazıyor.',
            'AnyPS5, PS5 programlarını konsolu emüle etmeden yerel Windows ve Linux programlarına dönüştürüyor. Ekim 2026\'da takip listesindeki tüm GPU shader komutlarını çevirdiğini ve şimdiye kadar tanımladığı sistem kütüphanesi fonksiyonlarının yaklaşık %88\'ini karşıladığını duyurdu. Haberlere göre çalıştığı doğrulanan tek oyun basit, 2D bir platform oyunu. Oyunu kendi konsolunuzdan siz çıkarıyorsunuz; proje hiçbir oyun dağıtmıyor. Bazı commit\'lerinde Claude modelleri ortak yazar olarak görünüyor.',
            'Eski konsol oyunlarını yerel PC port\'larına çeviren projeler yapay zekayla hızlandı ve topluluk bu konuda bölündü. Bildirildiğine göre yaklaşık 25 günde tamamen yapay zekayla yazılan bir Smash Bros. PC port\'unun fiziğinin yer yer hatalı olduğu ortaya çıktı; bazı projeler artık yapay zeka kodu kabul etmediklerini açıkça yazıyor.',
          ],
        },
        {
          type: 'p',
          text: 'Güncelleme, 23 Kasım 2026: Yukarıdaki AnyPS5 rakamı değişti ve sebebi rakamın kendisinden daha önemli. 13 Ekim\'de projenin [kendi geçmiş sayfası](https://boykopovar.github.io/AnyPS5/history.html) tanımlanmış 3.599 sistem kütüphanesi fonksiyonunun 3.158\'inin yapıldığını gösteriyordu (%87,75). 23 Kasım\'da 39.306\'nın 18.015\'i (%45,83). Yapılan fonksiyon sayısı neredeyse altı katına çıktı, ama tanımlanan fonksiyonların listesi yaklaşık on bir katına çıktı; bunun çoğu 18 ile 30 Ekim arasında oldu, toplam 3.967\'den 27.663\'e sıçradı. README yüzdenin şimdiye kadar bilinen fonksiyonları kapsadığını ve toplamın büyüdüğünü söylüyor. Bir yüzde, paydası kadar kararlıdır. Gölge (shader) rakamı da aynı özelliği taşıyor: kendi RDNA 2 tablosuna karşı 1.460 komutun 1.460\'ını çözüyor; 1.560 komut biçiminden oluşan sabitlenmiş bir gfx1013 referansına karşı ise 1.484\'ünü (%95,1). [İlerleme sayfası](https://boykopovar.github.io/AnyPS5/progress.html) bunu "bir kaynak sayımı tahmini, uyumluluk ölçüsü değil" diye tanımlıyor. Yukarıdaki orijinal metni yazdığım gibi bıraktım.',
        },
        { type: 'h2', text: 'Yazılımda ve güvenlikte neler oluyor' },
        {
          type: 'ul',
          items: [
            'Wiz, IDA üzerine kurulu, yapay zeka destekli bir tersine mühendislik düzeniyle GitHub Enterprise Server\'ın kaynağı kapalı programlarında kritik bir uzaktan kod çalıştırma açığı buldu. GitHub açığı yaklaşık iki saat içinde doğrulayıp kapattı.',
            'Google\'ın Big Sleep ajanı ilk 20 güvenlik açığını raporladı; bunlar FFmpeg ve ImageMagick gibi yaygın açık kaynaklı yazılımlarda.',
            'Aynı hız saldırganlar için de geçerli. Bir programı okumak haftalar yerine dakikalar sürüyorsa, içine bir şey saklamak eskisi kadar zaman kazandırmıyor.',
          ],
        },
        { type: 'h2', text: 'Gerçekte ne ucuzladı' },
        {
          type: 'p',
          text: 'Tersine mühendisliğin her zaman iki yarısı vardı. Biri sıkıcı kısım: assembly ya da decompile edilmiş kodu okumak, bir değişkenin ne anlama geldiğini tahmin etmek, fonksiyonlara isim vermek, iki sistemi birbirine bağlayan yapıştırıcı kodu yazmak. Diğeri doğrulama: bu yeniden kurulum gerçekten orijinaliyle aynı mı? Yapay zeka ilk yarının maliyetini çökertti. İkinci yarıya ise çok az şey yaptı.',
        },
        {
          type: 'p',
          text: 'Port topluluğundaki bölünmeyi de bu açıklıyor. Bir oyunun kaynağını bayt bayt yeniden kuran projelerde yerleşik bir kontrol var: derleyici ya orijinal dosyayı birebir üretir ya da üretemez; yanlış cevap, kimsenin ona güvenmesine gerek kalmadan elenir. Bunun üstüne kurulan port\'larda ve modlarda böyle bir kontrol yok ve kalite tartışmaları tam da orada başlıyor.',
        },
        { type: 'h2', text: 'Deneyim' },
        {
          type: 'p',
          text: 'Kendi erken dönem Java programlarımdan ikisini aldım: 1. sınıfta yazdığım konsol Monopoly\'si (291 satır) ve bir işlemci-ekran kartı eşleşmesini puanlayıp FPS tahmin eden, PerfHub\'dan önce yazdığım donanım programı (504 satır). Kod benim olduğu için hukuki bir soru yok. İkisini de debug bilgisi olmadan derledim, ProGuard\'dan geçirip tüm sınıf, alan ve metot isimlerini a, b, c\'ye çevirdim ve sonucu CFR ile decompile ettim. Yayımlanmış bir Java programı, onu anlamak isteyen birine kabaca böyle görünür.',
        },
        {
          type: 'p',
          text: 'Sonra birlikte çalıştığım asistan Claude\'a sadece decompile edilmiş koddan okunabilir kaynak kodu yeniden yazdırdım. Kural şuydu: orijinal kaynak sona kadar kapalı kalacak. Repolar klonlanırken dosya adlarını gördüğü için sınıf isimleri puanlanmadı. En sonunda iki sürüm aynı girdilerle çalıştırıldı ve çıktıları bayt bayt karşılaştırıldı. Monopoly zar attığı için küçük bir test düzeneği iki sürüme de aynı rastgelelik tohumunu (seed) verdi.',
        },
        { type: 'h2', text: 'Sonuçlar' },
        {
          type: 'ul',
          items: [
            'Davranış: donanım programında 300 girdi durumunun 300\'ü birebir aynı çıktıyı verdi; Monopoly\'de aynı tohumla oynanan 60 oyunun 60\'ı hamle hamle aynıydı. Farklı girdilerle yapılan kontrol çalıştırması, karşılaştırmanın farkı yakalayabildiğini gösterdi.',
            'İsimler: 64 alan ve metodun sadece 3\'ü birebir orijinal isimle geri geldi, ama neredeyse hepsi aynı anlamla geldi: watDegeri powerWatts oldu, isParcacigisayisi threadCount oldu, kiraBedeli rent oldu.',
            'Süre: sistem saatine göre program başına asistanın birkaç dakikalık çalışması. Karıştırılmış kodu elle okuyan biri için bu en az bir öğleden sonra sürerdi.',
          ],
        },
        { type: 'h2', text: 'Bu rakamların gizledikleri' },
        {
          type: 'ul',
          items: [
            'Anlam benim kendi metinlerimden geldi. Her alan, ekrana Türkçe bir etiketle birlikte basılıyordu, örneğin "Bellek türü " ve ardından değer; yani program kendini anlatıyordu. Ticari yazılımlar bu metinleri genellikle şifreler ya da siler ve bu, işi çok daha zorlaştırır.',
            'Decompiler\'ın Monopoly için ürettiği kod derlenmiyordu bile. CFR değişken tiplerini karıştırmıştı; çalışan koda çevirmek sadece yeniden adlandırma değil, akıl yürütme gerektirdi.',
            'İlk karşılaştırma bütün durumlarda başarısız oldu ve sebebi deneyin en faydalı bulgusu. Asistan bir satırı yeniden yazarken benim bir yazım hatamı, "sırasısyla"yı "sırasıyla" olarak sessizce düzeltmişti. Yardımsever bir değişiklik ama yanlış, çünkü amaç aynı programdı. Bunu sadece bayt bayt karşılaştırma yakaladı. O test olmasa "düzeltme" öylece yayına çıkardı.',
          ],
        },
        { type: 'h2', text: 'Fark etmediğim hataları buldu' },
        {
          type: 'p',
          text: 'Kendi programımı dışarıdan okumak, kaçırdığım sorunları gösterdi; orijinal programı çalıştırmak da her birini doğruladı:',
        },
        {
          type: 'ul',
          items: [
            'Donanım programındaki 22 Intel işlemcinin hiçbiri seçilemiyor. Program girişi büyük harfe çeviriyor, "i7" "I7" oluyor, ama anahtarlar küçük "i" ile kaydedilmiş. 14 Ryzen modelinin hepsi çalışıyor; bu yüzden hiç fark etmemişim.',
            '"RED DEAD REDEMPTION 2" normal I ile yazılınca reddediliyor, çünkü anahtar Türkçe İ ile kaydedilmiş.',
            'RX 9070 XT ekranda RX 9700 XT olarak görünüyor ve Cities: Skylines II için önerilen RAM -32 GB. Aslında "32-64" yazmak istemiştim; Java bunu çıkarma işlemi olarak okudu.',
          ],
        },
        {
          type: 'p',
          text: 'Bunların hepsi artık düzeltildi ([1db52dd commit\'i](https://github.com/SuleymanKilincc/Donanim-ve-Oyun-Benchmark-Hesaplamasi/commit/1db52dd)). Listelenen her işlemci, ekran kartı ve oyun nasıl yazılırsa yazılsın kabul ediliyor; eski sürümün zaten işleyebildiği 150 girdide de sadece değiştirmek istediğim satırlar farklı.',
        },
        { type: 'h2', text: 'Vardığım yer' },
        {
          type: 'p',
          text: 'Bedeller gerçek. Bir yanda birlikte çalışabilirlik, arşivleme ve güvenlik araştırması, diğer yanda korsanlık var ve aradaki çizgiyi daha hızlı araçlarla aşmak kolaylaşıyor. Crack yapmak hakkında yazmayacağım. Diğer bedel daha sessiz: yapıştırıcı kodu yapay zeka yazıp kimse kontrol etmediğinde ortaya fiziği yanlış bir port ya da programın davranışını değiştiren bir "düzeltme" çıkıyor.',
        },
        {
          type: 'quote',
          text: 'Bir programı anlamak artık pahalı kısım değil. Anladığının doğru olduğunu kanıtlamak hâlâ öyle.',
        },
        {
          type: 'p',
          text: 'Sırada deneyi metinler şifrelenmiş hâlde, yani çoğu ticari yazılımın yayımlandığı gibi tekrarlamak ve anlamın ne kadarının ayakta kaldığını görmek var.',
        },
        {
          type: 'p',
          text: 'Bu rakamların arkasındaki her şey, yani yeniden kurulan kod, karşılaştırma scriptleri ve özetleriyle sabitlenmiş araçlar, [blog-experiments reposunda](https://github.com/SuleymanKilincc/blog-experiments/tree/main/reverse-engineering); kendiniz yeniden çalıştırabilirsiniz. Bölüm 2, hiç görmediğim bir program üzerinde yapılan kör test: [Bölüm 2: kör test](https://suleymankilinc.com/blog/blind-test-rebuilding-a-program-i-never-saw).',
        },
      ],
    },
  },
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
