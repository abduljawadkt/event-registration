import { Users, Target, LogIn } from 'lucide-react';

export default function ContentSection() {
  return (
    <div className="space-y-8 py-8">
      <div className="mb-12">
        <h1 className="text-6xl md:text-7xl font-bold gradient-text mb-4 animate-float">
          PROFILE
        </h1>
        <p className="text-2xl md:text-3xl text-soft-gold font-light">
          Professional Students Meet
        </p>
        <div className="w-24 h-1 bg-gradient-to-r from-electric-blue to-soft-gold mt-6"></div>
      </div>

      <div className="space-y-6">
        <div className="glass-card rounded-xl p-6 glow-border hover:glow-border-gold transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-electric-teal/20 rounded-lg">
              <Users className="w-6 h-6 text-electric-teal" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-electric-teal mb-3">
                What is Profile?
              </h2>
              <p className="text-[#E0E0E0]/90 leading-relaxed">
                Professional Students Meet is an annual global gathering that unites professionals from diverse fields,
                focused on mutual growth, learning, and networking. The second edition of Profile offers you the chance
                to join a vibrant community committed to building a value-driven world.
              </p>
              <p className="text-[#E0E0E0]/90 leading-relaxed mt-3">
                Whether you are a student, working professional, or educator, Profile will add significant value to
                your personal and professional journey. Experience expert-led sessions designed to inspire a new beginning
                and empower your growth.
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 glow-border hover:glow-border-gold transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-subtle-magenta/20 rounded-lg">
              <Target className="w-6 h-6 text-subtle-magenta" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-subtle-magenta mb-3">
                Why Profile?
              </h2>
              <ul className="space-y-3 text-[#E0E0E0]/90">
                <li className="flex items-start gap-2">
                  <span className="text-electric-teal mt-1">•</span>
                  <span><strong className="text-[#E0E0E0]">Mutual Growth:</strong> Engage with professionals from diverse fields and backgrounds to expand your perspective and knowledge</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-electric-teal mt-1">•</span>
                  <span><strong className="text-[#E0E0E0]">Expert-Led Sessions:</strong> Participate in sessions designed by industry leaders to inspire a new beginning and empower your growth</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-electric-teal mt-1">•</span>
                  <span><strong className="text-[#E0E0E0]">Meaningful Networking:</strong> Build lasting connections with students, working professionals, and educators committed to excellence</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-electric-teal mt-1">•</span>
                  <span><strong className="text-[#E0E0E0]">Value-Driven Community:</strong> Join a vibrant community focused on building a value-driven world through collaboration and innovation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-electric-teal mt-1">•</span>
                  <span><strong className="text-[#E0E0E0]">Self-Realization:</strong> Embark on a transformative path of self-realization and professional excellence</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 glow-border hover:glow-border-gold transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-electric-teal/20 rounded-lg">
              <LogIn className="w-6 h-6 text-electric-teal" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-electric-teal mb-3">
                How do I join Profile?
              </h2>
              <p className="text-[#E0E0E0]/90 leading-relaxed mb-3">
                Joining Profile is simple and straightforward. Just follow these steps:
              </p>
              <ol className="space-y-2 text-[#E0E0E0]/90">
                <li className="flex items-start gap-2">
                  <span className="text-subtle-magenta font-semibold">1.</span>
                  <span>Fill out the registration form with your personal details and professional information</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-subtle-magenta font-semibold">2.</span>
                  <span>Ensure all information is accurate, especially your contact details and current status</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-subtle-magenta font-semibold">3.</span>
                  <span>Submit the form and you'll receive a confirmation email within 24 hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-subtle-magenta font-semibold">4.</span>
                  <span>Once confirmed, you'll receive details about the event and how to prepare for this transformative experience</span>
                </li>
              </ol>
              <div className="mt-4 p-4 bg-electric-teal/10 rounded-lg border border-electric-teal/30">
                <p className="text-sm text-[#E0E0E0]/90">
                  <strong className="text-electric-teal">Note:</strong> Registration is open to students, working professionals,
                  and educators from all fields and backgrounds. Join us on this transformative journey of mutual growth and learning.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-[#E0E0E0]/60 text-sm">
          Organized by <span className="text-electric-teal font-semibold">MSM-IGM Kerala</span>
        </p>
      </div>
    </div>
  );
}
