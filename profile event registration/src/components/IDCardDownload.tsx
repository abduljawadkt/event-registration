import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Download, Mail, AlertCircle, CheckCircle, Loader, Sparkles } from 'lucide-react';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import IDCardVisual from './IDCardVisual';
import AnimatedBackground from './AnimatedBackground';
import Navigation from './Navigation';
import WhatsAppAssistant from './WhatsAppAssistant';
import FingerprintButton from './FingerprintButton';
import { useMetaTags } from '../hooks/useMetaTags';

export default function IDCardDownload() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useMetaTags({
    title: 'My Profile - PROFILE 2026',
    description: 'Generate and download your PROFILE 2026 profile card. Enter your registered email to access your personalized event credentials.',
    ogTitle: 'My Profile - PROFILE 2026',
    ogDescription: 'Generate and download your PROFILE 2026 profile card. Enter your registered email to access your personalized event credentials.',
    ogImage: `${window.location.origin}/profile_logo_white.png`,
    twitterTitle: 'My Profile - PROFILE 2026',
    twitterDescription: 'Generate and download your PROFILE 2026 profile card. Enter your registered email to access your personalized event credentials.',
    twitterImage: `${window.location.origin}/profile_logo_white.png`,
  });

  const handleGenerateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    setName('');
    setRegistrationId('');

    try {
      const { data, error: fetchError } = await supabase
        .from('profile_registrations')
        .select('name, id')
        .eq('email', email.trim().toLowerCase())
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      if (!data) {
        setError('not_registered');
        return;
      }

      setName(data.name);
      setRegistrationId(data.id);
      setSuccess(true);
      setImageLoaded(false);
    } catch (err) {
      console.error('Error fetching registration:', err);
      setError('Failed to fetch registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    const element = document.getElementById('id-card-capture');
    if (!element) return;

    setDownloading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 100));

      const img = element.querySelector('img') as HTMLImageElement;
      if (!img) {
        throw new Error('Image not found');
      }

      const width = img.naturalWidth;
      const height = img.naturalHeight;

      const dataUrl = await toPng(element, {
        canvasWidth: width,
        canvasHeight: height,
        pixelRatio: 1,
        cacheBust: true,
      });

      download(dataUrl, 'Official-ID-Card.png');
    } catch (err) {
      console.error('Error generating image:', err);
      setError('Failed to download profile card. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-deep-charcoal overflow-x-hidden">
      <AnimatedBackground />

      <Navigation />

      <main className="relative z-10 py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 pt-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-electric-teal via-subtle-magenta to-electric-teal bg-clip-text text-transparent animate-gradient">
              My Profile
            </h1>
            <p className="text-lg md:text-xl text-[#E0E0E0]/80">
              Enter your registered email to generate and download your profile card
            </p>
          </div>

          <div className="glass-card glow-border p-8 mb-8">
            <form onSubmit={handleGenerateCard} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[#E0E0E0] mb-2">
                  Registered Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-electric-teal/60" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    required
                    className="block w-full pl-10 pr-3 py-3 bg-deep-space/50 border border-electric-teal/30 rounded-lg focus:ring-2 focus:ring-electric-teal focus:border-electric-teal text-[#E0E0E0] placeholder-[#E0E0E0]/40 transition-all duration-300"
                  />
                </div>
              </div>

              <FingerprintButton
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader className="h-5 w-5 animate-spin" />
                    <span>Generating...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    <span>Generate My Profile</span>
                  </span>
                )}
              </FingerprintButton>
            </form>

            {error && (
              <div className="mt-6">
                {error === 'not_registered' ? (
                  <div className="flex flex-col items-center gap-6 p-8 bg-gradient-to-br from-electric-teal/20 to-subtle-magenta/20 border-2 border-electric-teal/40 rounded-lg backdrop-blur-sm">
                    <Sparkles className="h-16 w-16 text-electric-teal animate-pulse" />
                    <div className="text-center space-y-4">
                      <div className="mb-4 p-3 bg-amber-500/20 border border-amber-500/40 rounded-lg">
                        <p className="text-amber-300 font-semibold">You haven't registered for PROFILE yet</p>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">Join PROFILE 2026 Today</h3>
                      <p className="text-lg text-electric-teal font-semibold">
                        Get Your Exclusive Profile Card
                      </p>
                      <div className="space-y-2 text-[#E0E0E0]/90">
                        <p className="flex items-center justify-center gap-2">
                          <CheckCircle className="h-5 w-5 text-electric-teal" />
                          <span>Personalized digital profile card</span>
                        </p>
                        <p className="flex items-center justify-center gap-2">
                          <CheckCircle className="h-5 w-5 text-electric-teal" />
                          <span>Connect with professional students</span>
                        </p>
                        <p className="flex items-center justify-center gap-2">
                          <CheckCircle className="h-5 w-5 text-electric-teal" />
                          <span>Secure your spot at Kerala's premier student event</span>
                        </p>
                        <p className="flex items-center justify-center gap-2">
                          <CheckCircle className="h-5 w-5 text-electric-teal" />
                          <span>Event participation on January 18, 2026</span>
                        </p>
                      </div>
                      <div className="pt-2">
                        <FingerprintButton
                          onClick={() => window.location.href = '/#register'}
                          variant="primary"
                          className="px-8 py-3 text-lg"
                        >
                          Claim Your Spot
                        </FingerprintButton>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg backdrop-blur-sm">
                    <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-red-400">Error</h3>
                      <p className="text-sm text-[#E0E0E0]/80 mt-1">{error}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {success && (
              <div className="mt-6 flex items-start gap-3 p-4 bg-electric-teal/10 border border-electric-teal/30 rounded-lg backdrop-blur-sm">
                <CheckCircle className="h-5 w-5 text-electric-teal flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-electric-teal">Registration Found!</h3>
                  <p className="text-sm text-[#E0E0E0]/80 mt-1">Your profile is ready for preview and download.</p>
                </div>
              </div>
            )}
          </div>

          {success && name && (
            <div className="space-y-6">
              <div className="glass-card glow-border p-8">
                <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 bg-gradient-to-r from-electric-teal to-subtle-magenta bg-clip-text text-transparent">
                  Preview My Profile
                </h2>

                <IDCardVisual name={name} registrationId={registrationId} onImageLoad={() => setImageLoaded(true)} />

                <div className="mt-8 flex justify-center">
                  <FingerprintButton
                    onClick={handleDownload}
                    disabled={downloading || !imageLoaded}
                    variant="secondary"
                    className="px-8 py-4"
                  >
                    {downloading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader className="h-6 w-6 animate-spin" />
                        <span>Generating PNG...</span>
                      </span>
                    ) : !imageLoaded ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader className="h-6 w-6 animate-spin" />
                        <span>Loading Image...</span>
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Download className="h-6 w-6" />
                        <span>Download PNG</span>
                      </span>
                    )}
                  </FingerprintButton>
                </div>

                <p className="text-sm text-[#E0E0E0]/60 text-center mt-4">
                  Your profile card will be downloaded as a high-quality PNG image
                </p>
              </div>

              <div className="glass-card border border-electric-teal/20 p-6">
                <h3 className="font-semibold text-electric-teal mb-2">Need a different email?</h3>
                <p className="text-sm text-[#E0E0E0]/70">
                  Simply enter a new email address above and click "Generate My Profile" again.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 bg-deep-charcoal/50 border-t border-electric-teal/20 py-8 mt-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-8 justify-center">
              <img
                src="/96f2d633-0917-4e83-9b2d-da076f8d1adf_(1).png"
                alt="Organization Logo 1"
                className="h-16 w-auto object-contain"
              />
              <img
                src="/d_logo_(1).png"
                alt="Organization Logo 2"
                className="h-12 w-auto object-contain rounded-lg"
              />
            </div>

            <div className="text-center">
              <p className="text-[#E0E0E0]/70 text-sm">
                Organized by <span className="text-electric-teal font-semibold">MSM-IGM Kerala</span>
              </p>
              <p className="text-[#E0E0E0]/60 text-xs mt-2">
                &copy; 2026 PROFILE. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppAssistant />
    </div>
  );
}
