import { useEffect } from 'react';
import { Users, Target, Lightbulb, Globe } from 'lucide-react';
import { TextGradientScroll } from './ui/text-gradient-scroll';
import { Component as MorphingCardStack } from './ui/morphing-card-stack';

const cardData = [
  {
    id: "1",
    title: "Diverse Community",
    description: "Unite with professionals from diverse fields - students, working professionals, and educators - creating a rich tapestry of knowledge and experience.",
    icon: <Users className="w-6 h-6 text-electric-teal" />,
  },
  {
    id: "2",
    title: "Expert-Led Sessions",
    description: "Experience sessions designed by industry leaders to inspire a new beginning and empower your personal and professional growth journey.",
    icon: <Target className="w-6 h-6 text-subtle-magenta" />,
  },
  {
    id: "3",
    title: "Self-Realization & Excellence",
    description: "Embark on a transformative path of self-realization and professional excellence through meaningful interactions and collaborative learning.",
    icon: <Lightbulb className="w-6 h-6 text-electric-teal" />,
  },
  {
    id: "4",
    title: "Value-Driven World",
    description: "Join a vibrant community committed to building a value-driven world through mutual growth, learning, and meaningful networking.",
    icon: <Globe className="w-6 h-6 text-subtle-magenta" />,
  },
];

const AboutContent = () => {
  return (
    <div className='max-w-5xl mx-auto px-6 md:px-8 py-24'>
      <div className="mb-16 text-center">
        <h2 className='text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-electric-teal via-[#E0E0E0] to-subtle-magenta'>
          PROFILE 2026
        </h2>
        <p className='text-xl md:text-2xl mb-8 text-subtle-magenta font-medium'>
          Second Edition
        </p>
      </div>

      <div className="mb-16 min-h-[60vh] flex items-center justify-center">
        <TextGradientScroll
          text="Professional Students' Conference is an annual global gathering that unites professionals from diverse fields, focused on spiritual growth, learning, and networking. The second edition of Profile offers you the chance to join a vibrant community committed to building a value-driven world. Islamic perspectives on a fulfilling life will rebuild you for a better here and hereafter. As a professional student, Profile will add significant value to your personal and professional journey. Experience expert-led sessions designed to inspire a new beginning and empower your growth. Embark on this transformative path of self-realization and professional excellence with us."
          className="text-2xl md:text-3xl lg:text-4xl font-medium leading-relaxed"
          type="letter"
          textOpacity="soft"
        />
      </div>

      <div className="flex justify-center">
        <MorphingCardStack
          cards={cardData}
          defaultLayout="list"
          className="w-full max-w-3xl"
        />
      </div>
    </div>
  );
};

export default function AboutSection() {
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#about') {
        const section = document.getElementById('about');
        if (section) {
          section.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <section id="about" className="relative scroll-mt-20 min-h-screen bg-deep-space">
      <div className="relative z-10">
        <AboutContent />
      </div>
    </section>
  );
}
