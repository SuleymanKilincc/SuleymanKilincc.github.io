'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'
import GameController3D from '@/components/GameController3D'

export default function Hero3D() {
  const { t } = useLanguage()
  const [currentRole, setCurrentRole] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRole(prev => (prev + 1) % t.hero.roles.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [t.hero.roles.length])
  
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0a0a0f] via-[#1a0a2e] to-[#0a0a0f] py-20 md:py-0">
      {/* 3D Game Controller Background - Only on desktop */}
      {!isMobile && (
        <div className="absolute inset-0 z-0">
          <GameController3D />
        </div>
      )}
      
      <div className="relative z-20 text-center px-4 sm:px-6 max-w-5xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black mb-4 sm:mb-6 text-gray-100 leading-tight"
        >
          {t.hero.greeting}<br />
          <span className="text-gradient drop-shadow-[0_0_30px_rgba(0,255,255,0.5)]">{t.hero.name}</span>
        </motion.h1>
        
        <motion.div
          key={currentRole}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="text-lg sm:text-xl md:text-2xl lg:text-4xl font-bold mb-8 sm:mb-12 min-h-[3rem] sm:min-h-[4rem] text-neon-blue drop-shadow-[0_0_20px_rgba(0,255,255,0.8)]"
        >
          {t.hero.roles[currentRole]}
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3 sm:gap-4 md:gap-6 justify-center flex-wrap"
        >
          <motion.a
            href="#skills"
            className="px-4 sm:px-6 md:px-8 py-3 md:py-4 text-sm sm:text-base rounded-lg border-2 border-neon-blue text-neon-blue font-bold bg-[#0a0a0f]/70 backdrop-blur-sm cyber-border"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t.hero.cta.skills}
          </motion.a>
          
          <motion.a
            href="#perfhub"
            className="px-4 sm:px-6 md:px-8 py-3 md:py-4 text-sm sm:text-base rounded-lg bg-gradient-to-r from-neon-blue to-neon-pink text-white font-bold shadow-lg neon-glow"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            PerfHub AI
          </motion.a>
          
          <motion.a
            href="#contact"
            className="px-4 sm:px-6 md:px-8 py-3 md:py-4 text-sm sm:text-base rounded-lg border-2 border-neon-pink text-neon-pink font-bold bg-[#0a0a0f]/70 backdrop-blur-sm"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t.hero.cta.contact}
          </motion.a>
        </motion.div>
      </div>
      
      {/* Floating particles - Fewer on mobile */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(isMobile ? 10 : 20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-neon-blue rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>
    </section>
  )
}
