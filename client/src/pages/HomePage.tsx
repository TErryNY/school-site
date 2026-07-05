import { useEffect } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Hero } from '../components/sections/Hero';
import { Announcements } from '../components/sections/Announcements';
import { About } from '../components/sections/About';
import { Curriculum } from '../components/sections/Curriculum';
import { Events } from '../components/sections/Events';
import { Reviews } from '../components/sections/Reviews';
import { Gallery } from '../components/sections/Gallery';
import { VirtualTour } from '../components/sections/VirtualTour';
import { Admissions } from '../components/sections/Admissions';
import { BookVisit } from '../components/sections/BookVisit';
import { Contact } from '../components/sections/Contact';

export const HomePage = () => {
  // Smooth-scroll to any hash target on first load.
  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div id="top" className="min-h-screen bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-brand-600 focus:px-5 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Announcements />
        <About />
        <Curriculum />
        <Events />
        <Reviews />
        <Gallery />
        <VirtualTour />
        <Admissions />
        <BookVisit />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};
