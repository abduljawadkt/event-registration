import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Mail, CheckCircle, Home, Share2, Download } from 'lucide-react';
import FingerprintLogo from './FingerprintLogo';
import FingerprintButton from './FingerprintButton';
import { cn } from '@/lib/utils';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function ElegantShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = 'from-electric-teal/[0.15]',
}: {
  className?: string;
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  gradient?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -150, rotate: rotate - 15 }}
      animate={{ opacity: 1, y: 0, rotate: rotate }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn('absolute', className)}
    >
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
        style={{ width, height }}
        className="relative"
      >
        <div
          className={cn(
            'absolute inset-0 rounded-full',
            'bg-gradient-to-r to-transparent',
            gradient,
            'backdrop-blur-[2px] border-2 border-white/[0.15]',
            'shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]',
            'after:absolute after:inset-0 after:rounded-full',
            'after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_70%)]'
          )}
        />
      </motion.div>
    </motion.div>
  );
}

export default function ThankYouPage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('name');
    if (name) {
      setUserName(name);
    }

    if (typeof window !== 'undefined') {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'registration_complete',
        user_name: name || 'Unknown',
        conversion_value: 1.0,
        currency: 'INR',
        page_path: window.location.pathname,
        timestamp: new Date().toISOString()
      });
    }

    const eventDate = new Date('2026-01-18T00:00:00').getTime();

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = eventDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);

  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        delay: i * 0.15,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
  };

  const handleBackHome = () => {
    window.location.href = '/';
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'PROFILE 2026 - Professional Students Meet',
        text: 'I just registered for PROFILE 2026! Join me on January 18, 2026 in Tirurangadi, Kerala.',
        url: window.location.origin,
      }).catch(() => {});
    }
  };

  const handleDownloadProfile = () => {
    window.location.href = '/my-profile';
  };

  return (
    <div className="relative min-h-screen w-full bg-[#030303] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-electric-teal/[0.05] via-transparent to-subtle-magenta/[0.05] blur-3xl" />

      <div className="absolute inset-0 overflow-hidden">
        <ElegantShape
          delay={0.3}
          width={600}
          height={140}
          rotate={12}
          gradient="from-electric-teal/[0.15]"
          className="left-[-10%] md:left-[-5%] top-[15%]"
        />
        <ElegantShape
          delay={0.5}
          width={500}
          height={120}
          rotate={-15}
          gradient="from-subtle-magenta/[0.15]"
          className="right-[-5%] md:right-[0%] top-[70%]"
        />
        <ElegantShape
          delay={0.4}
          width={300}
          height={80}
          rotate={-8}
          gradient="from-electric-teal/[0.12]"
          className="left-[5%] bottom-[5%]"
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-center mb-8"
          >
            <div className="flex justify-center mb-6">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
                className="relative"
              >
                <div className="w-24 h-24 md:w-32 md:h-32">
                  <FingerprintLogo className="w-full h-full" />
                </div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="absolute -top-2 -right-2 bg-green-500 rounded-full p-2"
                >
                  <CheckCircle className="w-8 h-8 text-white" />
                </motion.div>
              </motion.div>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-electric-teal via-[#E0E0E0] to-subtle-magenta">
                Registration Successful!
              </span>
            </h1>

            {userName && (
              <p className="text-xl md:text-2xl text-[#E0E0E0] mb-4">
                Welcome, <span className="font-semibold text-electric-teal">{userName}</span>
              </p>
            )}

            <p className="text-lg md:text-xl text-[#E0E0E0]/70 mb-6">
              Your registration for PROFILE 2026 has been confirmed.
            </p>
          </motion.div>

          <motion.div
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="glass-card rounded-2xl p-6 md:p-8 glow-border mb-8"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-2 text-electric-teal">
              Countdown to PROFILE 2026
            </h2>
            <div className="grid grid-cols-4 gap-3 md:gap-6 mt-6">
              {[
                { value: timeLeft.days, label: 'Days' },
                { value: timeLeft.hours, label: 'Hours' },
                { value: timeLeft.minutes, label: 'Minutes' },
                { value: timeLeft.seconds, label: 'Seconds' },
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                  className="relative"
                >
                  <div className="bg-gradient-to-br from-electric-teal/20 to-subtle-magenta/20 rounded-xl p-4 md:p-6 border border-white/10">
                    <motion.div
                      key={item.value}
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-electric-teal to-subtle-magenta"
                    >
                      {String(item.value).padStart(2, '0')}
                    </motion.div>
                    <div className="text-xs md:text-sm text-[#E0E0E0]/70 mt-2 uppercase tracking-wider">
                      {item.label}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 gap-6 mb-8"
          >
            <div className="glass-card rounded-xl p-6 glow-border space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-subtle-magenta/20 rounded-lg">
                  <Calendar className="w-6 h-6 text-subtle-magenta" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-1">Event Date</h4>
                  <p className="text-gray-300 text-xl font-bold">January 18, 2026</p>
                  <p className="text-gray-400 text-sm mt-1">Main PROFILE Event</p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-xl p-6 glow-border space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-electric-teal/20 rounded-lg">
                  <MapPin className="w-6 h-6 text-electric-teal" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-1">Location</h4>
                  <p className="text-gray-300 text-xl font-bold">Tirurangadi</p>
                  <p className="text-gray-400 text-sm mt-1">Kerala, India</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            custom={3}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="glass-card rounded-xl p-6 md:p-8 glow-border-magenta mb-8 text-center"
          >
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-subtle-magenta via-electric-teal to-subtle-magenta">
                See You There, Inshallah
              </span>
            </h3>
            <p className="text-[#E0E0E0]/70 text-lg">
              We're excited to have you join us for this memorable event
            </p>
          </motion.div>

          <motion.div
            custom={4}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="glass-card rounded-xl p-6 md:p-8 mb-8"
          >
            <h3 className="text-xl md:text-2xl font-bold text-white mb-4">What's Next?</h3>
            <ul className="space-y-3 text-[#E0E0E0]/80">
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-electric-teal flex-shrink-0 mt-0.5" />
                <span>You will receive a confirmation email shortly with event details</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-electric-teal flex-shrink-0 mt-0.5" />
                <span>Keep checking your email for updates and event schedule</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-electric-teal flex-shrink-0 mt-0.5" />
                <span>Follow us on social media for the latest announcements</span>
              </li>
            </ul>

            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-subtle-magenta/20 rounded-lg">
                  <Mail className="w-6 h-6 text-subtle-magenta" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-white mb-1">Questions?</h4>
                  <p className="text-gray-300">hello@msmkerala.org</p>
                  <p className="text-gray-400 text-sm mt-1">We'll respond within 24 hours</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            custom={5}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="glass-card rounded-xl p-6 md:p-8 glow-border mb-8 text-center"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-gradient-to-r from-electric-teal/20 to-subtle-magenta/20 rounded-full">
                <Download className="w-8 h-8 text-electric-teal" />
              </div>
              <div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2">
                  Get Your Profile Card
                </h3>
                <p className="text-[#E0E0E0]/70 mb-4">
                  Download your personalized PROFILE 2026 digital card
                </p>
              </div>
              <FingerprintButton onClick={handleDownloadProfile} variant="primary" className="px-8">
                <Download className="w-5 h-5 mr-2" />
                Download My Profile
              </FingerprintButton>
            </div>
          </motion.div>

          <motion.div
            custom={6}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <FingerprintButton onClick={handleBackHome} variant="secondary">
              <Home className="w-5 h-5 mr-2" />
              Back to Home
            </FingerprintButton>
            <FingerprintButton onClick={handleShare} variant="secondary">
              <Share2 className="w-5 h-5 mr-2" />
              Share Event
            </FingerprintButton>
          </motion.div>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-[#030303]/80 pointer-events-none" />
    </div>
  );
}
