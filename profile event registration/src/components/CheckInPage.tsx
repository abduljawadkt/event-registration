import { useState, useRef, useEffect } from 'react';
import { Search, CheckCircle, Download, ArrowLeft, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import AnimatedBackground from './AnimatedBackground';
import Navigation from './Navigation';
import EventTicket from './EventTicket';

interface Registration {
  id: string;
  name: string;
  email: string;
  mobile: string;
  institute_name: string;
  place_town: string;
  category_name: string;
  attended: boolean;
  attended_at: string | null;
}

export default function CheckInPage() {
  const [step, setStep] = useState<'search' | 'verify' | 'success'>('search');
  const [email, setEmail] = useState('');
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step === 'success') {
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const confetti = () => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) return;

        const particleCount = 3;

        for (let i = 0; i < particleCount; i++) {
          const particle = document.createElement('div');
          particle.style.position = 'fixed';
          particle.style.width = '10px';
          particle.style.height = '10px';
          particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
          particle.style.left = Math.random() * window.innerWidth + 'px';
          particle.style.top = '-10px';
          particle.style.borderRadius = '50%';
          particle.style.pointerEvents = 'none';
          particle.style.zIndex = '9999';
          document.body.appendChild(particle);

          const fall = particle.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${window.innerHeight + 10}px) rotate(${randomInRange(0, 360)}deg)`, opacity: 0 }
          ], {
            duration: randomInRange(2000, 4000),
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
          });

          fall.onfinish = () => particle.remove();
        }

        requestAnimationFrame(confetti);
      };

      confetti();
    }
  }, [step]);

  const searchRegistration = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profile_registrations')
        .select('id, name, email, mobile, institute_name, place_town, category_name, attended, attended_at')
        .eq('email', email.toLowerCase().trim())
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        toast.error('Registration not found. Please check your email.');
        return;
      }

      if (data.attended) {
        toast.error('You have already checked in!');
        setRegistration(data);
        setStep('verify');
        return;
      }

      setRegistration(data);
      setStep('verify');
      setVerified(false);
    } catch (error) {
      console.error('Error searching registration:', error);
      toast.error('Failed to search registration');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!registration || !verified) return;

    setChecking(true);
    try {
      const { error } = await supabase
        .from('profile_registrations')
        .update({
          attended: true,
          attended_at: new Date().toISOString(),
          attended_by: 'self-checkin'
        })
        .eq('id', registration.id);

      if (error) throw error;

      setRegistration({ ...registration, attended: true });
      setStep('success');
      toast.success('Check-in successful!');
    } catch (error) {
      console.error('Error checking in:', error);
      toast.error('Failed to check in');
    } finally {
      setChecking(false);
    }
  };

  const downloadTicket = async () => {
    if (!ticketRef.current) return;

    try {
      const dataUrl = await toPng(ticketRef.current, {
        quality: 1.0,
        pixelRatio: 3,
      });
      download(dataUrl, `profile-ticket-${registration?.name.replace(/\s+/g, '_')}.png`);
      toast.success('Ticket downloaded!');
    } catch (error) {
      console.error('Error downloading ticket:', error);
      toast.error('Failed to download ticket');
    }
  };

  const reset = () => {
    setStep('search');
    setEmail('');
    setRegistration(null);
    setVerified(false);
  };

  return (
    <div className="min-h-screen bg-deep-charcoal overflow-x-hidden">
      <AnimatedBackground />
      <Navigation />

      <div className="relative z-10 pt-32 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {step === 'search' && (
            <>
              <div className="text-center mb-12 animate-fade-in">
                <div className="inline-flex items-center justify-center mb-4">
                  <div className="p-4 bg-electric-teal/10 rounded-2xl border border-electric-teal/20">
                    <Sparkles className="text-electric-teal" size={48} />
                  </div>
                </div>
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
                  Event Check-In
                </h1>
                <p className="text-[#E0E0E0]/80 text-lg md:text-xl">
                  Enter your registered email to check in and generate your ticket
                </p>
              </div>

              <div className="glass-card rounded-2xl p-8 md:p-12 animate-slide-up border border-electric-teal/20">
                <form onSubmit={searchRegistration} className="space-y-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-[#E0E0E0]/80 mb-2">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className="w-full px-5 py-4 bg-deep-space/50 border border-electric-teal/30 rounded-xl text-white placeholder-[#E0E0E0]/40 focus:ring-2 focus:ring-electric-teal focus:border-transparent transition text-lg"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-electric-teal to-electric-blue text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-electric-teal/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search size={20} />
                        Find My Registration
                      </>
                    )}
                  </button>
                </form>
              </div>
            </>
          )}

          {step === 'verify' && registration && (
            <div className="space-y-6 animate-fade-in">
              <button
                onClick={reset}
                className="text-[#E0E0E0] flex items-center gap-2 hover:text-electric-teal transition mb-4"
              >
                <ArrowLeft size={20} />
                Back to search
              </button>

              {registration.attended ? (
                <div className="glass-card border border-yellow-500/30 rounded-xl p-6 mb-6">
                  <div className="flex items-center gap-3 text-soft-gold">
                    <AlertCircle size={24} />
                    <div>
                      <h3 className="font-semibold text-lg text-white">Already Checked In</h3>
                      <p className="text-sm text-[#E0E0E0]/70">You checked in on {new Date(registration.attended_at!).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-center mb-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Verify Your Details</h2>
                    <p className="text-[#E0E0E0]/70">Please confirm these details are correct</p>
                  </div>

                  <div className="glass-card rounded-2xl p-8 space-y-6 border border-electric-teal/20">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-[#E0E0E0]/60 mb-1">Full Name</label>
                        <p className="text-lg font-semibold text-white">{registration.name}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#E0E0E0]/60 mb-1">Mobile Number</label>
                        <p className="text-lg font-semibold text-white">{registration.mobile}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#E0E0E0]/60 mb-1">Campus</label>
                        <p className="text-lg font-semibold text-white">{registration.institute_name || 'N/A'}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#E0E0E0]/60 mb-1">Place</label>
                        <p className="text-lg font-semibold text-white">{registration.place_town || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="border-t border-electric-teal/20 pt-6">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={verified}
                          onChange={(e) => setVerified(e.target.checked)}
                          className="mt-1 w-5 h-5 text-electric-teal border-electric-teal/30 rounded focus:ring-electric-teal bg-deep-space/50"
                        />
                        <span className="text-[#E0E0E0]/80 group-hover:text-white transition">
                          I verify that these details are correct and I am checking in for the event
                        </span>
                      </label>
                    </div>

                    <button
                      onClick={handleCheckIn}
                      disabled={!verified || checking}
                      className="w-full bg-gradient-to-r from-green-600 to-green-500 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-green-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {checking ? (
                        <>
                          <Loader2 className="animate-spin" size={20} />
                          Checking In...
                        </>
                      ) : (
                        <>
                          <CheckCircle size={20} />
                          Check-in & Generate Ticket
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}

              {registration.attended && (
                <div className="glass-card rounded-2xl p-8 border border-electric-teal/20">
                  <button
                    onClick={() => setStep('success')}
                    className="w-full bg-gradient-to-r from-electric-teal to-electric-blue text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-electric-teal/50 transition-all flex items-center justify-center gap-2"
                  >
                    View My Ticket
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 'success' && registration && (
            <div className="space-y-8 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-600 to-green-500 rounded-full mb-6 animate-pulse">
                  <CheckCircle className="text-white" size={40} />
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-3">Check-in Successful!</h2>
                <p className="text-[#E0E0E0]/70 text-lg">Your ticket is ready for the event</p>
              </div>

              <div ref={ticketRef}>
                <EventTicket
                  name={registration.name}
                  email={registration.email}
                  mobile={registration.mobile}
                  registrationId={registration.id}
                  institute_name={registration.institute_name}
                  place_town={registration.place_town}
                  category_name={registration.category_name}
                />
              </div>

              <div className="glass-card rounded-2xl p-8 space-y-4 border border-electric-teal/20">
                <p className="text-center text-[#E0E0E0]/70 text-lg mb-4">
                  Save your ticket for event entry
                </p>

                <button
                  onClick={downloadTicket}
                  className="w-full bg-gradient-to-r from-electric-teal to-electric-blue text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-electric-teal/50 transition-all flex items-center justify-center gap-2"
                >
                  <Download size={20} />
                  Download Ticket
                </button>

                <div className="text-center text-sm text-[#E0E0E0]/50">
                  Or take a screenshot of your ticket
                </div>

                <button
                  onClick={reset}
                  className="w-full border-2 border-electric-teal/30 text-[#E0E0E0] py-4 rounded-xl font-semibold text-lg hover:bg-electric-teal/10 hover:border-electric-teal/50 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={20} />
                  Finish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
