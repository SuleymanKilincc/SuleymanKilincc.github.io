'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

export default function Navbar() {
  const { language, toggleLanguage, t } = useLanguage()
  
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed w-full top-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/90 border-b border-neon-blue/30 shadow-lg shadow-neon-blue/10"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <motion.div
          className="text-2xl font-black text-gradient cursor-pointer"
          whileHover={{ scale: 1.05 }}
        >
          Süleyman.Dev
        </motion.div>
        
        <div className="flex items-center gap-8">
          <a href="#skills" className="text-gray-300 hover:text-neon-blue transition-colors font-medium hover:drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]">
            {t.nav.skills}
          </a>
          <a href="#perfhub" className="text-gray-300 hover:text-neon-pink transition-colors font-medium hover:drop-shadow-[0_0_8px_rgba(255,0,255,0.8)]">
            PerfHub AI
          </a>
          <a href="#contact" className="text-gray-300 hover:text-neon-blue transition-colors font-medium hover:drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]">
            {t.nav.contact}
          </a>
          
          <motion.button
            onClick={toggleLanguage}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-neon-blue to-neon-pink text-white font-bold neon-glow"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {language === 'tr' ? 'EN' : 'TR'}
          </motion.button>
        </div>
      </div>
    </motion.nav>
  )
}
