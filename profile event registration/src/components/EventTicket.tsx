import { QrCode, MapPin, Calendar, User, Building2, Home } from 'lucide-react';

interface EventTicketProps {
  name: string;
  email: string;
  mobile: string;
  registrationId: string;
  institute_name?: string;
  place_town?: string;
  category_name?: string;
}

export default function EventTicket({
  name,
  email,
  mobile,
  registrationId,
  institute_name,
  place_town,
  category_name
}: EventTicketProps) {
  const last4Digits = registrationId.slice(-4).toUpperCase();

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      <div className="absolute -inset-1 bg-gradient-to-r from-electric-teal via-subtle-magenta to-electric-teal rounded-2xl blur opacity-30 animate-pulse"></div>

      <div className="relative bg-gradient-to-br from-deep-charcoal to-dark-navy rounded-2xl overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,123,255,0.1),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_48%,rgba(0,123,255,0.05)_49%,rgba(0,123,255,0.05)_51%,transparent_52%)] bg-[length:20px_20px]"></div>
        </div>

        <div className="relative">
          <div className="bg-gradient-to-r from-electric-teal to-electric-blue p-6 md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">PROFILE</h1>
                <p className="text-white/90 text-sm md:text-base font-medium">Connecting Professional Students</p>
                <p className="text-white/70 text-xs md:text-sm mt-1">MSM-IGM Kerala</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 md:p-4">
                <QrCode className="text-white" size={48} />
              </div>
            </div>
          </div>

          <div className="relative p-6 md:p-8">
            <div className="absolute top-0 left-6 w-6 h-6 bg-deep-charcoal rounded-full -translate-y-3"></div>
            <div className="absolute top-0 right-6 w-6 h-6 bg-deep-charcoal rounded-full -translate-y-3"></div>

            <div className="border-t-2 border-dashed border-electric-teal/30 mb-6"></div>

            <div className="space-y-6">
              <div className="bg-deep-space/50 rounded-xl p-6 border border-electric-teal/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-electric-teal/10 rounded-lg">
                    <User className="text-electric-teal" size={20} />
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-white">{name}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[#E0E0E0]/60 text-xs mb-1">Registration ID</p>
                    <p className="text-electric-teal font-mono font-semibold text-lg">{last4Digits}</p>
                  </div>
                  <div>
                    <p className="text-[#E0E0E0]/60 text-xs mb-1">Mobile</p>
                    <p className="text-[#E0E0E0] font-medium">{mobile}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-[#E0E0E0]/60 text-xs mb-1">Email</p>
                    <p className="text-[#E0E0E0] font-medium break-all">{email}</p>
                  </div>
                </div>
              </div>

              {(institute_name || place_town || category_name) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {institute_name && (
                    <div className="bg-deep-space/30 rounded-lg p-4 border border-electric-teal/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="text-electric-teal" size={16} />
                        <p className="text-[#E0E0E0]/60 text-xs">Institution</p>
                      </div>
                      <p className="text-[#E0E0E0] text-sm font-medium">{institute_name}</p>
                    </div>
                  )}

                  {place_town && (
                    <div className="bg-deep-space/30 rounded-lg p-4 border border-electric-teal/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Home className="text-electric-teal" size={16} />
                        <p className="text-[#E0E0E0]/60 text-xs">Place</p>
                      </div>
                      <p className="text-[#E0E0E0] text-sm font-medium">{place_town}</p>
                    </div>
                  )}

                  {category_name && (
                    <div className="bg-deep-space/30 rounded-lg p-4 border border-electric-teal/10 md:col-span-2">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="text-electric-teal" size={16} />
                        <p className="text-[#E0E0E0]/60 text-xs">Category</p>
                      </div>
                      <p className="text-[#E0E0E0] text-sm font-medium">{category_name}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-gradient-to-r from-electric-teal/10 to-subtle-magenta/10 rounded-lg p-4 border border-electric-teal/20">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-electric-teal/10 rounded-lg">
                      <Calendar className="text-electric-teal" size={18} />
                    </div>
                    <div>
                      <p className="text-[#E0E0E0]/60 text-xs mb-1">Date</p>
                      <p className="text-[#E0E0E0] font-semibold text-sm">Jan 18, 2026</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-electric-teal/10 rounded-lg">
                      <MapPin className="text-electric-teal" size={18} />
                    </div>
                    <div>
                      <p className="text-[#E0E0E0]/60 text-xs mb-1">Venue</p>
                      <p className="text-[#E0E0E0] font-semibold text-sm">Parappan Square, Tirurangadi</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-electric-teal/20 text-center">
              <p className="text-[#E0E0E0]/60 text-xs mb-2">
                Present this ticket at the event entrance
              </p>
              <div className="flex items-center justify-center gap-2">
                <div className="h-1 w-12 bg-electric-teal/50 rounded-full"></div>
                <p className="text-electric-teal font-semibold text-sm">ADMIT ONE</p>
                <div className="h-1 w-12 bg-electric-teal/50 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-electric-teal via-subtle-magenta to-electric-teal"></div>
      </div>
    </div>
  );
}
