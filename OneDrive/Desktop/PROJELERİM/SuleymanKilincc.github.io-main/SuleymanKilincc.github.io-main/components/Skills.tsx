'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

export default function Skills() {
  const { t } = useLanguage()
  
  const skills = [
    { icon: '🎮', key: 'unity' },
    { icon: '☕', key: 'java' },
    { icon: '💻', key: 'hardware' }
  ]
  
  return (
    <section id="skills" className="py-32 px-6 relative bg-gradient-to-b from-[#0a0a0f] to-[#1a0a2e]">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-5xl md:text-6xl font-black text-center mb-20 text-gradient relative z-10 pb-2 drop-shadow-[0_0_30px_rgba(0,255,255,0.5)]"
        >
          {t.skills.title}
        </motion.h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {skills.map((skill, index) => (
            <motion.div
              key={skill.key}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ 
                delay: index * 0.2,
                duration: 0.6
              }}
              whileHover={{ 
                y: -10, 
                scale: 1.02,
                transition: { duration: 0.3 }
              }}
              className="glass-effect rounded-2xl p-8 cursor-pointer relative z-10 group"
            >
              <motion.div 
                className="text-6xl mb-6"
                whileHover={{ scale: 1.2, rotate: 10 }}
                transition={{ duration: 0.3 }}
              >
                {skill.icon}
              </motion.div>
              <h3 className="text-2xl font-bold mb-4 text-neon-blue drop-shadow-[0_0_10px_rgba(0,255,255,0.8)] pb-1">
                {(t.skills[skill.key as keyof typeof t.skills] as any).title}
              </h3>
              <p className="text-gray-400 leading-relaxed">
                {(t.skills[skill.key as keyof typeof t.skills] as any).desc}
              </p>
              
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-neon-blue opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-neon-pink opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-neon-pink opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-neon-blue opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
