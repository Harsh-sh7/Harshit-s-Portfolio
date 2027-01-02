import React from 'react'
import Hero from '@/components/sections/hero'
import Statement from '@/components/sections/statement'
import Experience from '@/components/sections/experience'
import Projects from '@/components/sections/projects'
import Contact from '@/components/sections/contact'
import Quote from '@/components/sections/quote'
import Activity from '@/components/sections/activity'
import Contests from '@/components/sections/contests'
import Stack from '@/components/sections/stack'
import Elsewhere from '@/components/sections/elsewhere'
import Lanyard from '@/components/motion/lanyard'
import DotGrid from '@/components/motion/dot-grid'
import VelocityMarquee from '@/components/motion/velocity-marquee'

const MARQUEE = ['Full-stack developer', 'AI engineer', 'Competitive programmer', 'Open to work']

export default function Index() {
  return (
    <div className="relative isolate">
      <DotGrid />
      <Lanyard />
      <main id="main" className='mx-auto w-full max-w-3xl px-6 pb-16 pt-28 sm:pt-36'>
        <Hero />
        <Statement />
        <Experience />
        <VelocityMarquee items={MARQUEE} label="What I do" />
        <Projects />
        <Activity />
        <Contests />
        <Stack />
        <Contact />
        <Elsewhere />
        <Quote />
      </main>
    </div>
  )
}
