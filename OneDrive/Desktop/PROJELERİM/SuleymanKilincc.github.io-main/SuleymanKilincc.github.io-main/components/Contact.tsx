'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

export default function Contact() {
  const { t } = useLanguage()
  
  return (
    <section id="contact" className="py-32 px-6 relative bg-gradient-to-b from-[#0a0a0f] to-[#1a0a2e]">
      <div className="max-w-4xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-5xl md:text-6xl font-black mb-8 text-gradient relative z-10 pb-2 drop-shadow-[0_0_30px_rgba(0,255,255,0.5)]"
        >
          {t.contact.title}
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto"
        >
          {t.contact.desc}
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="flex gap-6 justify-center flex-wrap"
        >
          <motion.a
            href="mailto:slmklnc2008@gmail.com"
            className="px-8 py-4 rounded-lg bg-gradient-to-r from-neon-blue to-neon-pink text-white font-bold flex items-center gap-3 shadow-lg neon-glow"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>📧</span>
            {t.contact.sendEmail}
          </motion.a>
          
          <motion.a
            href="https://github.com/SuleymanKilincc"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 rounded-lg border-2 border-neon-blue text-neon-blue font-bold bg-[#0a0a0f]/70 backdrop-blur-sm"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t.contact.github}
          </motion.a>
        </motion.div>
      </div>
    </section>
  )
}
