'use client'

import { motion } from 'framer-motion'

export default function ProjectsSlider() {
  const projects = [
    {
      title: 'Java Monopoly v2.0',
      icon: '🎲',
      tags: ['Java', 'OOP', 'Algorithms'],
      link: 'https://github.com/SuleymanKilincc/Java-Monopoly-Game'
    },
    {
      title: 'Donanım Analizi v3.0',
      icon: '🔧',
      tags: ['Java', 'Hardware', 'Analysis'],
      link: 'https://github.com/SuleymanKilincc/Donanim-ve-Oyun-Benchmark-Hesaplamasi'
    },
    {
      title: 'Unity Fizik Prototipi',
      icon: '🚧',
      tags: ['Unity', 'Physics', 'C#'],
      link: 'https://github.com/SuleymanKilincc'
    },
    {
      title: 'PerfHub AI',
      icon: '🚀',
      tags: ['AI', 'Performance', 'Desktop'],
      link: '#perfhub'
    }
  ]
  
  const duplicatedProjects = [...projects, ...projects, ...projects]
  
  return (
    <section className="py-20 overflow-hidden bg-[#0a0a0f] relative">
      {/* Neon line top */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-50" />
      
      <div className="relative">
        <motion.div
          className="flex gap-6"
          animate={{
            x: [0, -1920]
          }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: 30,
              ease: "linear"
            }
          }}
        >
          {duplicatedProjects.map((project, index) => (
            <motion.a
              key={index}
              href={project.link}
              target={project.link.startsWith('http') ? '_blank' : '_self'}
              rel={project.link.startsWith('http') ? 'noopener noreferrer' : ''}
              className="flex-shrink-0 w-80 glass-effect rounded-xl p-6 cursor-pointer group"
              whileHover={{ 
                scale: 1.05, 
                y: -10
              }}
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{project.icon}</div>
              <h3 className="text-xl font-bold mb-3 text-neon-blue drop-shadow-[0_0_10px_rgba(0,255,255,0.8)] pb-1">
                {project.title}
              </h3>
              <div className="flex gap-2 flex-wrap">
                {project.tags.map(tag => (
                  <span 
                    key={tag}
                    className="px-3 py-1 rounded-md text-xs font-medium bg-neon-blue/10 text-neon-blue border border-neon-blue/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.a>
          ))}
        </motion.div>
      </div>
      
      {/* Neon line bottom */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-neon-pink to-transparent opacity-50" />
    </section>
  )
}
