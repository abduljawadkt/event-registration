import RegistrationFormDark from './RegistrationFormDark';

export default function RegistrationSection() {
  return (
    <section id="registration" className="relative py-24 px-4">
      <div className="container mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold gradient-text mb-4">
            Register Now
          </h2>
          <p className="text-xl text-[#E0E0E0]/70 max-w-3xl mx-auto">
            Join PROFILE on January 18, 2026 in Tirurangadi and connect with professionals, students, and educators
          </p>
          <div className="w-32 h-1 bg-gradient-to-r from-electric-teal via-subtle-magenta to-electric-teal mx-auto mt-6"></div>
        </div>

        <div className="max-w-2xl mx-auto">
          <RegistrationFormDark />
        </div>

        <div className="mt-12 text-center">
          <p className="text-[#E0E0E0]/70 text-sm">
            By registering, you agree to our terms and conditions. Your information will be kept secure and confidential.
          </p>
          <p className="text-[#E0E0E0]/60 text-xs mt-2">
            Organized by <span className="text-electric-teal font-semibold">MSM-IGM Kerala</span>
          </p>
        </div>
      </div>
    </section>
  );
}
