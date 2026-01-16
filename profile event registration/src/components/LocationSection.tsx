import { MapPin, Mail, Calendar } from 'lucide-react';

export default function LocationSection() {
  return (
    <section id="location" className="relative py-24 px-4">
      <div className="container mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold gradient-text mb-4">
            Join Us
          </h2>
          <p className="text-xl text-[#E0E0E0]/70 max-w-3xl mx-auto">
            Join us on January 18, 2026 in Tirurangadi
          </p>
          <div className="w-32 h-1 bg-gradient-to-r from-electric-teal via-subtle-magenta to-electric-teal mx-auto mt-6"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          <div className="glass-card rounded-xl p-8 glow-border space-y-6">
            <div>
              <h3 className="text-3xl font-bold text-electric-teal mb-6">Main Venue</h3>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-subtle-magenta/20 rounded-lg">
                    <Calendar className="w-6 h-6 text-subtle-magenta" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-1">Event Date</h4>
                    <p className="text-gray-300 text-2xl font-bold">January 18, 2026</p>
                    <p className="text-gray-400 text-sm mt-1">Main PROFILE Event</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-electric-teal/20 rounded-lg">
                    <MapPin className="w-6 h-6 text-electric-teal" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-1">Location</h4>
                    <p className="text-gray-300">Parappan Square</p>
                    <p className="text-gray-300">Tirurangadi</p>
                    <p className="text-gray-400 text-sm mt-1">Kerala, India</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-subtle-magenta/20 rounded-lg">
                    <Mail className="w-6 h-6 text-subtle-magenta" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-1">Email</h4>
                    <p className="text-gray-300">hello@msmkerala.org</p>
                    <p className="text-gray-400 text-sm mt-1">We'll respond within 24 hours</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-xl overflow-hidden glow-border hover:glow-border-magenta transition-all duration-300 h-full min-h-[500px]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3913.052648326373!2d75.92447607507599!3d11.242887488978567!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba65bcf71c7c6c1%3A0x9b3ee0b1e8b2f3a8!2sTirurangadi%2C%20Kerala!5e0!3m2!1sen!2sin!4v1234567890"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}
