'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

export default function PerfHubSection() {
  const { t } = useLanguage()
  
  return (
    <section id="perfhub" className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 relative overflow-hidden bg-gradient-to-br from-[#1a0a2e] via-[#0a0a0f] to-[#1a0a2e]">
      {/* Animated background glow */}
      <motion.div 
        className="absolute top-1/2 left-1/2 w-[400px] sm:w-[600px] md:w-[800px] h-[400px] sm:h-[600px] md:h-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-20"
        animate={{
          background: [
            'radial-gradient(circle, #00ffff 0%, transparent 70%)',
            'radial-gradient(circle, #ff00ff 0%, transparent 70%)',
            'radial-gradient(circle, #9d00ff 0%, transparent 70%)',
            'radial-gradient(circle, #00ffff 0%, transparent 70%)',
          ]
        }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glass-effect rounded-2xl p-6 sm:p-8 md:p-12 lg:p-16 relative z-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-12"
          >
            <motion.div 
              className="text-5xl sm:text-6xl md:text-8xl mb-4 sm:mb-6 inline-block"
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              🚀
            </motion.div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gradient mb-4 sm:mb-6 relative z-10 pb-2 drop-shadow-[0_0_30px_rgba(0,255,255,0.5)]">
              {t.projects.perfhub.title}
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              {t.projects.perfhub.desc}
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12"
          >
            {t.projects.perfhub.features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ 
                  scale: 1.03,
                  transition: { duration: 0.2 }
                }}
                className="flex items-center gap-3 sm:gap-4 bg-[#0a0a0f]/50 rounded-xl p-4 sm:p-6 cursor-pointer border border-neon-blue/20 group"
              >
                <motion.span 
                  className="text-2xl sm:text-3xl text-neon-blue flex-shrink-0"
                  whileHover={{ scale: 1.3, rotate: 360 }}
                  transition={{ duration: 0.3 }}
                >
                  ✓
                </motion.span>
                <span className="text-gray-300 font-medium text-sm sm:text-base md:text-lg group-hover:text-neon-blue transition-colors">{feature}</span>
              </motion.div>
            ))}
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex gap-4 sm:gap-6 justify-center flex-wrap"
          >
            <motion.a
              href="https://perfhub.suleymankilinc.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 sm:px-8 md:px-10 py-4 sm:py-5 rounded-lg bg-gradient-to-r from-acid-green to-neon-blue text-[#0a0a0f] font-bold text-base sm:text-lg flex items-center gap-2 sm:gap-3 shadow-xl neon-glow"
              whileHover={{
                scale: 1.08,
                y: -3
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ⚡
              </motion.span>
              {t.projects.perfhub.tryDemo}
            </motion.a>

            <motion.a
              href="https://github.com/SuleymanKilincc/perfhub-ai/releases/download/v4.0.0/PerfHub_AI_v4.0.0.zip"
              download
              className="px-6 sm:px-8 md:px-10 py-4 sm:py-5 rounded-lg bg-gradient-to-r from-neon-blue to-neon-pink text-white font-bold text-base sm:text-lg flex items-center gap-2 sm:gap-3 shadow-xl neon-glow-pink"
              whileHover={{
                scale: 1.08,
                y: -3
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.span
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                📦
              </motion.span>
              {t.projects.perfhub.downloadZip}
            </motion.a>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.7 }}
            className="text-center mt-6 sm:mt-8"
          >
            <motion.a 
              href="https://github.com/SuleymanKilincc"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neon-blue hover:text-neon-pink transition-colors font-bold text-base sm:text-lg inline-flex items-center gap-2 drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]"
              whileHover={{ x: 5 }}
            >
              {t.projects.viewGithub} →
            </motion.a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
