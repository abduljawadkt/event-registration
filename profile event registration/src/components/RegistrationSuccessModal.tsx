import { motion, AnimatePresence } from 'framer-motion';
import FingerprintLogo from './FingerprintLogo';
import { CheckCircle } from 'lucide-react';

interface RegistrationSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RegistrationSuccessModal({ isOpen, onClose }: RegistrationSuccessModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: "spring", duration: 0.6, bounce: 0.4 }}
            className="relative max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="glass-card rounded-2xl p-8 text-center space-y-6 glow-border-magenta shadow-2xl shadow-electric-teal/30">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", duration: 0.8, bounce: 0.5 }}
                className="relative mx-auto w-32 h-32"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-electric-teal to-subtle-magenta rounded-full blur-xl opacity-60 animate-pulse"></div>
                <div className="relative">
                  <FingerprintLogo className="w-32 h-32" />
                </div>
              </motion.div>

              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: "spring", duration: 0.6 }}
                className="flex justify-center"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-green-400 rounded-full blur-lg opacity-50"></div>
                  <CheckCircle className="w-16 h-16 text-green-400 relative" strokeWidth={2.5} />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="space-y-3"
              >
                <h2 className="text-3xl font-bold bg-gradient-to-r from-electric-teal via-green-400 to-subtle-magenta bg-clip-text text-transparent">
                  Registration Successful!
                </h2>
                <p className="text-[#E0E0E0] text-lg">
                  Thank you for registering!
                </p>
                <p className="text-[#E0E0E0] text-lg">
                  Let's Profile together.
                </p>
                <p className="text-[#E0E0E0]/70">
                  Looking forward. :)
                </p>
                <div className="mt-4 pt-4 border-t border-electric-teal/20">
                  <p className="text-sm text-electric-teal font-semibold">
                    Next Step: Generate Your Profile Card
                  </p>
                  <p className="text-sm text-[#E0E0E0]/70 mt-1">
                    Visit "My Profile" page to generate and download your personalized profile card
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="pt-4"
              >
                <button
                  onClick={onClose}
                  className="w-full bg-gradient-to-r from-electric-teal to-subtle-magenta text-white font-semibold py-3 px-8 rounded-lg hover:shadow-lg hover:shadow-electric-teal/50 focus:ring-4 focus:ring-electric-teal/30 transition-all fingerprint-overlay"
                >
                  Close
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ delay: 0.7, duration: 2, repeat: Infinity }}
                className="absolute -top-10 -right-10 w-32 h-32 bg-electric-teal/20 rounded-full blur-2xl"
              />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ delay: 0.9, duration: 2.5, repeat: Infinity }}
                className="absolute -bottom-10 -left-10 w-32 h-32 bg-subtle-magenta/20 rounded-full blur-2xl"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
