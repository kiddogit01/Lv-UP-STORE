import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { heroSlides } from '../data/homeData.js'
import { t } from '../i18n.js'
import { theme } from '../theme.js'

// PageView + SmoothPageIndicator (ExpandingDotsEffect) reproduits 1:1
// + autoplay 4.5s (pause au toucher) — Flutter n'avait que le swipe manuel
export default function HeroCarousel() {
  const [[index, dir], setIndex] = useState([0, 0])
  const [paused, setPaused] = useState(false)
  const timer = useRef(null)

  const paginate = (d) => setIndex(([i]) => [(i + d + heroSlides.length) % heroSlides.length, d])
  const goTo = (i) => setIndex(([cur]) => [i, i > cur ? 1 : -1])

  useEffect(() => {
    if (paused) return
    timer.current = setInterval(() => paginate(1), 4500)
    return () => clearInterval(timer.current)
  }, [paused, index])

  const slide = heroSlides[index]

  return (
    <div
      className="relative w-full"
      style={{ height: 250 }}
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
      onPointerLeave={() => setPaused(false)}
    >
      {/* PageView : padding bottom 40 */}
      <div className="absolute inset-0 pb-10">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={slide.id}
            custom={dir}
            initial={{ x: dir >= 0 ? 320 : -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir >= 0 ? -320 : 320, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => { if (info.offset.x < -60) paginate(1); else if (info.offset.x > 60) paginate(-1) }}
            className="absolute inset-0 p-3 pb-0 cursor-grab active:cursor-grabbing"
          >
            <div
              className="relative w-full h-[190px] overflow-hidden"
              style={{
                borderRadius: slide.radius,
                background: theme.colors.secondaryBackground,
                boxShadow: '0 0 4px rgba(0,0,0,.2), 0 0 1px rgba(0,0,0,.2)',
              }}
            >
              <div className="absolute inset-[5px] overflow-hidden" style={{ borderRadius: slide.innerRadius }}>
                <motion.img
                  src={slide.image} alt={slide.title}
                  initial={{ scale: 1.12 }} animate={{ scale: 1 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </div>
              {/* Overlay dégradé */}
              <div className="absolute inset-[5px]" style={{ borderRadius: slide.innerRadius, background: slide.overlay }} />
              {/* Textes : left 20, bottom 35 */}
              <div className="absolute left-5 right-4 bottom-[35px]">
                <motion.h2
                  initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}
                  style={{ fontFamily: theme.fonts.montserrat }}
                  className="text-white font-extrabold text-[25px] leading-tight"
                >{slide.title}</motion.h2>
                <motion.p
                  initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}
                  className="text-white text-[15px] mt-0.5"
                >{t(slide.subtitle)}</motion.p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* SmoothPageIndicator : dot 18x5, radius 8, spacing 8, expansion 3 */}
      <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-2">
        {heroSlides.map((s, i) => (
          <button
            key={s.id} onClick={() => goTo(i)} aria-label={`Slide ${i + 1}`}
            className="h-[5px] rounded-full transition-all duration-500 ease-out"
            style={{
              width: i === index ? 18 * 3 : 18,
              background: i === index ? theme.colors.primary : theme.colors.accent1,
            }}
          />
        ))}
      </div>
    </div>
  )
}
