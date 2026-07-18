'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Hexagon, Terminal, Code, Menu, X, ChevronDown, ChevronRight, Activity, Radio, Wifi,
  Target, MessageSquare, FileText, Users, Award, TrendingUp, Shield, Globe
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Toaster } from '@/components/ui/toaster'

export default function MUNWebsite() {
  const [isLoading, setIsLoading] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [currentView, setCurrentView] = useState('home')
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2500)
    return () => clearTimeout(timer)
  }, [])
  
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  useEffect(() => {
    const handleMouseMove = (e) => setMousePosition({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])
  
  if (isLoading) {
    return <CyberpunkLoadingScreen />
  }
  
  return (
    <div className="relative min-h-screen bg-black text-cyan-400 overflow-x-hidden scanlines" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
      <div className="fixed inset-0 cyber-grid opacity-30 pointer-events-none" />
      <MatrixRain />
      
      <div 
        className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(0, 255, 255, 0.15), transparent 40%)`
        }}
      />
      
      <div className="fixed top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-cyan-500 to-transparent opacity-50" style={{ boxShadow: '0 0 10px #00ffff' }} />
      <div className="fixed top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-magenta-500 to-transparent opacity-50" style={{ boxShadow: '0 0 10px #ff00ff' }} />
      
      <Navigation scrolled={scrolled} menuOpen={menuOpen} setMenuOpen={setMenuOpen} setCurrentView={setCurrentView} />
      
      {currentView === 'home' ? (
        <>
          <CyberpunkHero />
          <AboutSection />
          <CommitteesSection />
        </>
      ) : currentView === 'registration' ? (
        <div className="min-h-screen pt-32 text-center text-cyan-400" style={{ fontFamily: "'Orbitron', sans-serif" }}>
          <h1 className="text-6xl font-black neon-cyan mb-4">REGISTRATION_SYSTEM</h1>
          <p>Under Construction</p>
        </div>
      ) : (
        <div className="min-h-screen pt-32 text-center text-magenta-400" style={{ fontFamily: "'Orbitron', sans-serif" }}>
          <h1 className="text-6xl font-black neon-magenta mb-4">ADMIN_PANEL</h1>
          <p>Under Construction</p>
        </div>
      )}
      
      <CyberpunkFooter />
      <Toaster />
    </div>
  )
}

function CyberpunkLoadingScreen() {
  const [loadText, setLoadText] = useState('INITIALIZING')
  
  useEffect(() => {
    const texts = ['INITIALIZING', 'LOADING SYSTEMS', 'CONNECTING', 'READY']
    let index = 0
    const interval = setInterval(() => {
      index = (index + 1) % texts.length
      setLoadText(texts[index])
    }, 500)
    return () => clearInterval(interval)
  }, [])
  
  return (
    <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black">
      <div className="cyber-grid absolute inset-0 opacity-20" />
      
      <motion.div
        animate={{ rotate: 360, scale: [1, 1.2, 1] }}
        transition={{ rotate: { duration: 3, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}
        className="relative mb-8"
      >
        <Hexagon className="w-24 h-24 text-cyan-400" strokeWidth={1} style={{ filter: 'drop-shadow(0 0 20px #00ffff)' }} />
      </motion.div>
      
      <div className="text-2xl font-bold text-cyan-400 neon-cyan mb-4 tracking-widest" style={{ fontFamily: "'Orbitron', sans-serif" }}>
        {loadText}
      </div>
      <div className="flex gap-2 justify-center">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ scaleY: [1, 2, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
            className="w-1 h-4 bg-cyan-400"
            style={{ boxShadow: '0 0 5px #00ffff' }}
          />
        ))}
      </div>
      
      <div className="absolute bottom-10 text-xs text-cyan-400 tracking-widest font-mono">
        &gt; LOADING MUN PROTOCOL 2026_
      </div>
    </motion.div>
  )
}

function MatrixRain() {
  const chars = '01ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-10">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-sm font-mono text-green-500"
          style={{ left: `${i * 5}%`, top: `-${Math.random() * 100}%` }}
          animate={{ y: ['0vh', '120vh'] }}
          transition={{ duration: 5 + Math.random() * 5, repeat: Infinity, delay: Math.random() * 5 }}
        >
          {chars.charAt(Math.floor(Math.random() * chars.length))}
        </motion.div>
      ))}
    </div>
  )
}

function Navigation({ scrolled, menuOpen, setMenuOpen, setCurrentView }) {
  const navItems = [
    { name: '// HOME', view: 'home', href: '#home' },
    { name: '// ABOUT', view: 'home', href: '#about' },
    { name: '// COMMITTEES', view: 'home', href: '#committees' },
  ]
  
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? 'bg-black/90 border-b-2 border-cyan-500/50' : 'bg-transparent'}`}
      style={scrolled ? { boxShadow: '0 0 20px rgba(0,255,255,0.3)' } : {}}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <motion.div whileHover={{ scale: 1.05 }} className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('home')}>
            <div className="relative">
              <Hexagon className="w-10 h-10 text-cyan-400" strokeWidth={2} />
              <div className="absolute inset-0 blur-lg bg-cyan-400/50 animate-pulse" />
            </div>
            <div>
              <div className="text-xl font-black tracking-wider text-cyan-400 neon-cyan" style={{ fontFamily: "'Orbitron', sans-serif" }}>
                MUN://2026
              </div>
              <div className="text-xs text-magenta-500 tracking-widest font-mono">CYBER_PROTOCOL</div>
            </div>
          </motion.div>
          
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map((item, i) => (
              <motion.a
                key={i}
                href={item.href}
                className="relative px-4 py-2 text-sm font-bold tracking-wider text-cyan-300 hover:text-cyan-400 transition-colors group"
                onClick={() => setCurrentView(item.view)}
              >
                {item.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-cyan-400 group-hover:w-full transition-all duration-300" style={{ boxShadow: '0 0 5px #00ffff' }} />
              </motion.a>
            ))}
            
            <Button
              onClick={() => setCurrentView('registration')}
              className="ml-4 bg-transparent border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black font-bold tracking-wider"
              style={{ fontFamily: "'Orbitron', sans-serif", boxShadow: '0 0 10px rgba(0,255,255,0.5)' }}
            >
              <Terminal className="w-4 h-4 mr-2" />
              REGISTER
            </Button>
            
            <Button
              onClick={() => setCurrentView('admin')}
              className="border-2 border-magenta-500 text-magenta-400 bg-transparent hover:bg-magenta-500 hover:text-black font-bold tracking-wider"
              style={{ fontFamily: "'Orbitron', sans-serif", boxShadow: '0 0 10px rgba(255,0,255,0.5)' }}
            >
              <Code className="w-4 h-4 mr-2" />
              ADMIN
            </Button>
          </div>
          
          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden text-cyan-400 p-2 border-2 border-cyan-400" style={{ boxShadow: '0 0 10px rgba(0,255,255,0.5)' }}>
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </motion.nav>
  )
}

function CyberpunkHero() {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <div className="absolute inset-0">
        <div className="absolute inset-0 cyber-grid opacity-20" />
        
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ y: [0, -30, 0], rotate: [0, 180, 360], opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 5 + Math.random() * 5, repeat: Infinity, delay: Math.random() * 2 }}
          >
            <Hexagon className="text-cyan-400" size={20 + Math.random() * 40} style={{ filter: 'drop-shadow(0 0 5px #00ffff)' }} />
          </motion.div>
        ))}
        
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-magenta-500/20 rounded-full blur-3xl" />
      </div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-block border-2 border-cyan-400 px-6 py-2 mb-8 relative" style={{ boxShadow: '0 0 20px rgba(0,255,255,0.5)' }}>
              <div className="flex items-center gap-2 text-cyan-400 font-bold tracking-widest text-sm">
                <Activity className="w-4 h-4 animate-pulse" />
                INTERNATIONAL CONFERENCE 2026
                <Wifi className="w-4 h-4 animate-pulse" />
              </div>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="mb-8">
            <h1 className="text-7xl md:text-9xl font-black leading-none" style={{ fontFamily: "'Orbitron', sans-serif" }}>
              <div className="glitch-slow text-cyan-400 neon-cyan mb-2">
                MODEL UNITED
              </div>
              <div className="holographic text-8xl md:text-[10rem]">
                NATIONS
              </div>
              <div className="text-6xl md:text-8xl">
                <span className="text-magenta-500 neon-magenta">20</span>
                <span className="text-green-400 neon-green">26</span>
              </div>
            </h1>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="mb-12 space-y-2">
            <div className="text-3xl md:text-5xl font-bold tracking-wider" style={{ fontFamily: "'Rajdhani', sans-serif" }}>
              <div className="text-cyan-300 flex items-center justify-center gap-4">
                <span>&gt;&gt;</span> DEBATE
                <span className="w-2 h-2 bg-cyan-400 animate-pulse" style={{ boxShadow: '0 0 10px #00ffff' }} />
              </div>
              <div className="text-magenta-300 flex items-center justify-center gap-4">
                <span>&gt;&gt;</span> DIPLOMACY
                <span className="w-2 h-2 bg-magenta-400 animate-pulse" style={{ boxShadow: '0 0 10px #ff00ff' }} />
              </div>
              <div className="text-green-300 flex items-center justify-center gap-4">
                <span>&gt;&gt;</span> LEADERSHIP
                <span className="w-2 h-2 bg-green-400 animate-pulse" style={{ boxShadow: '0 0 10px #39ff14' }} />
              </div>
              <div className="holographic text-4xl md:text-6xl mt-4">INNOVATION</div>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }} className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <Button size="lg" className="bg-transparent border-4 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black font-black px-12 py-8 text-xl tracking-widest"
              style={{ fontFamily: "'Orbitron', sans-serif", boxShadow: '0 0 30px rgba(0,255,255,0.6)' }}>
              <Terminal className="w-6 h-6 mr-3" />
              INITIALIZE
              <ChevronRight className="w-6 h-6 ml-3" />
            </Button>
            
            <Button size="lg" className="bg-transparent border-4 border-magenta-500 text-magenta-400 hover:bg-magenta-500 hover:text-black font-black px-12 py-8 text-xl tracking-widest"
              style={{ fontFamily: "'Orbitron', sans-serif", boxShadow: '0 0 30px rgba(255,0,255,0.6)' }}>
              <Radio className="w-6 h-6 mr-3 animate-pulse" />
              EXPLORE
            </Button>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8 }} className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { number: '500+', label: 'DELEGATES', color: '#00ffff' },
              { number: '15+', label: 'COMMITTEES', color: '#ff00ff' },
              { number: '50+', label: 'COUNTRIES', color: '#39ff14' },
              { number: '03', label: 'DAYS', color: '#ffff00' }
            ].map((stat, i) => (
              <motion.div key={i} whileHover={{ scale: 1.05, y: -5 }} className="relative cursor-pointer">
                <div className="relative bg-black/80 border-2 p-6" style={{ borderColor: stat.color, boxShadow: `0 0 20px ${stat.color}` }}>
                  <div className="text-5xl font-black mb-2" style={{ fontFamily: "'Orbitron', sans-serif", color: stat.color, textShadow: `0 0 20px ${stat.color}` }}>
                    {stat.number}
                  </div>
                  <div className="text-sm font-bold tracking-widest" style={{ fontFamily: "'Rajdhani', sans-serif", color: stat.color }}>
                    {stat.label}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
      
      <motion.div animate={{ y: [0, 15, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2">
        <div className="text-cyan-400 text-xs tracking-widest font-mono">SCROLL</div>
        <ChevronDown className="w-8 h-8 text-cyan-400" style={{ filter: 'drop-shadow(0 0 5px #00ffff)' }} />
      </motion.div>
    </section>
  )
}

function AboutSection() {
  const benefits = [
    { icon: Target, title: 'LEADERSHIP', desc: 'Command systems', color: '#00ffff' },
    { icon: MessageSquare, title: 'NEGOTIATION', desc: 'Protocol mastery', color: '#ff00ff' },
    { icon: FileText, title: 'RESEARCH', desc: 'Data mining', color: '#39ff14' },
    { icon: Users, title: 'NETWORKING', desc: 'Neural connections', color: '#ffff00' },
    { icon: Award, title: 'CERTIFICATES', desc: 'Digital credentials', color: '#00ffff' },
    { icon: TrendingUp, title: 'CAREER', desc: 'System upgrades', color: '#ff00ff' }
  ]
  
  return (
    <section id="about" className="relative py-32 px-6">
      <div className="container mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
          <div className="inline-block border-2 border-cyan-400 px-4 py-1 mb-6">
            <span className="text-cyan-400 font-bold tracking-widest text-sm">ABOUT_PROTOCOL</span>
          </div>
          <h2 className="text-6xl md:text-7xl font-black mb-6 text-cyan-400 neon-cyan" style={{ fontFamily: "'Orbitron', sans-serif" }}>
            WHAT IS <span className="holographic">MUN</span>?
          </h2>
          <p className="text-xl text-cyan-300 max-w-3xl mx-auto">
            An immersive diplomatic simulation protocol where operatives assume nation-state identities,
            engaging in strategic debate to resolve global conflicts.
          </p>
        </motion.div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {benefits.map((benefit, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -10 }}>
              <div className="relative bg-black/90 border-2 p-8 h-full" style={{ borderColor: benefit.color, boxShadow: `0 0 20px ${benefit.color}80` }}>
                <div className="w-16 h-16 border-2 flex items-center justify-center mb-6" style={{ borderColor: benefit.color, boxShadow: `0 0 15px ${benefit.color}` }}>
                  <benefit.icon className="w-8 h-8" style={{ color: benefit.color }} />
                </div>
                <h3 className="text-2xl font-black mb-3 tracking-wider" style={{ fontFamily: "'Orbitron', sans-serif", color: benefit.color }}>
                  {benefit.title}
                </h3>
                <p className="text-gray-400 font-medium">{benefit.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CommitteesSection() {
  const committees = [
    { name: 'UNSC', full: 'Security Council', difficulty: 'ADVANCED', agenda: 'Peace Protocol', emoji: '🛡️', color: '#ff0055' },
    { name: 'UNGA', full: 'General Assembly', difficulty: 'INTERMEDIATE', agenda: 'SDG Systems', emoji: '🌐', color: '#0088ff' },
    { name: 'UNHRC', full: 'Human Rights Council', difficulty: 'INTERMEDIATE', agenda: 'Rights Protocol', emoji: '⚖️', color: '#a020f0' },
    { name: 'WHO', full: 'Health Organization', difficulty: 'BEGINNER', agenda: 'Health Crisis', emoji: '🏥', color: '#00ff00' },
    { name: 'UNEP', full: 'Environment Programme', difficulty: 'BEGINNER', agenda: 'Climate Action', emoji: '🌱', color: '#00ffaa' },
    { name: 'DISEC', full: 'Disarmament & Security', difficulty: 'ADVANCED', agenda: 'Nuclear Systems', emoji: '☢️', color: '#ffff00' }
  ]
  
  return (
    <section id="committees" className="relative py-32 px-6">
      <div className="container mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
          <div className="inline-block border-2 border-magenta-400 px-4 py-1 mb-6">
            <span className="text-magenta-400 font-bold tracking-widest text-sm">COMMITTEE_SYSTEMS</span>
          </div>
          <h2 className="text-6xl md:text-7xl font-black mb-6 text-magenta-400 neon-magenta" style={{ fontFamily: "'Orbitron', sans-serif" }}>
            SELECT PROTOCOL
          </h2>
        </motion.div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {committees.map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} whileHover={{ y: -10 }}>
              <div className="relative bg-black border-2 border-cyan-500 p-6" style={{ boxShadow: '0 0 30px rgba(0,255,255,0.4)' }}>
                <div className="text-5xl mb-4">{c.emoji}</div>
                <h3 className="text-3xl font-black text-cyan-400 mb-2" style={{ fontFamily: "'Orbitron', sans-serif" }}>{c.name}</h3>
                <p className="text-sm text-gray-400 mb-4">{c.full}</p>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-500">DIFFICULTY:</span>
                    <span className="text-xs font-bold text-magenta-400">{c.difficulty}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 block mb-1">AGENDA:</span>
                    <p className="text-cyan-300">{c.agenda}</p>
                  </div>
                </div>
                <Button className="w-full bg-transparent border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black font-bold">INITIALIZE</Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CyberpunkFooter() {
  return (
    <footer className="relative py-16 px-6 border-t-2 border-cyan-500/50">
      <div className="container mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Hexagon className="w-8 h-8 text-cyan-400" />
          <span className="text-xl font-black text-cyan-400 neon-cyan" style={{ fontFamily: "'Orbitron', sans-serif" }}>MUN://2026</span>
        </div>
        <p className="text-cyan-300 mb-4">Building tomorrow's leaders through diplomacy, debate, and innovation.</p>
        <div className="text-xs text-gray-500 font-mono">© 2026 Model United Nations. All rights reserved.</div>
      </div>
    </footer>
  )
}