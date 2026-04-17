'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

export default function Navbar() {
  const { language, toggleLanguage, t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed w-full top-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/90 border-b border-neon-blue/30 shadow-lg shadow-neon-blue/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center">
        <motion.div
          className="text-xl sm:text-2xl font-black text-gradient cursor-pointer"
          whileHover={{ scale: 1.05 }}
        >
          Süleyman.Dev
        </motion.div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6 lg:gap-8">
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
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-neon-blue to-neon-pink text-white font-bold neon-glow text-sm"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {language === 'tr' ? 'EN' : 'TR'}
          </motion.button>
        </div>
        
        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-3">
          <motion.button
            onClick={toggleLanguage}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-neon-blue to-neon-pink text-white font-bold text-sm"
            whileTap={{ scale: 0.95 }}
          >
            {language === 'tr' ? 'EN' : 'TR'}
          </motion.button>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-neon-blue p-2"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-neon-blue/30 bg-[#0a0a0f]/95 backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-3">
              <a
                href="#skills"
                onClick={() => setIsOpen(false)}
                className="block text-gray-300 hover:text-neon-blue transition-colors font-medium py-2"
              >
                {t.nav.skills}
              </a>
              <a
                href="#perfhub"
                onClick={() => setIsOpen(false)}
                className="block text-gray-300 hover:text-neon-pink transition-colors font-medium py-2"
              >
                PerfHub AI
              </a>
              <a
                href="#contact"
                onClick={() => setIsOpen(false)}
                className="block text-gray-300 hover:text-neon-blue transition-colors font-medium py-2"
              >
                {t.nav.contact}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
