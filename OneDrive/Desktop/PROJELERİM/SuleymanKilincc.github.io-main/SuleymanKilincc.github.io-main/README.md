# Süleyman Kılınç - Modern Portfolio

Ultra modern, 3D animasyonlu ve çok dilli portföy sitesi.

## Özellikler

- ✨ Next.js 14 & TypeScript
- 🎨 Tailwind CSS ile modern tasarım
- 🎭 Framer Motion ile akıcı animasyonlar
- 🌐 TR/EN dil desteği
- 🎮 3D canvas animasyonları
- 📱 Tam responsive tasarım
- 🚀 PerfHub AI indirme bölümü
- 💫 Neon glow efektleri

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Production build
npm run build
npm start
```

## Proje Yapısı

```
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── Navbar.tsx
│   ├── Hero3D.tsx
│   ├── Skills.tsx
│   ├── Projects.tsx
│   ├── PerfHubSection.tsx
│   ├── Contact.tsx
│   └── Footer.tsx
├── contexts/
│   └── LanguageContext.tsx
├── locales/
│   ├── tr.json
│   └── en.json
└── public/
```

## Özelleştirme

- `locales/` klasöründeki JSON dosyalarını düzenleyerek içerikleri değiştirebilirsiniz
- `tailwind.config.js` dosyasından renkleri özelleştirebilirsiniz
- PerfHub AI indirme linklerini `components/PerfHubSection.tsx` içinden güncelleyebilirsiniz

## Teknolojiler

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion
- Canvas API

## Lisans

MIT
