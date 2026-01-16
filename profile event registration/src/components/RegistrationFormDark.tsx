import { useState, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { RegistrationFormData } from '../types/registration';
import {
  INDIAN_STATES,
  KERALA_DISTRICTS,
  PROFESSIONAL_DISTRICTS,
  KERALA_COLLEGES_BY_DISTRICT,
  CATEGORIES,
  COURSE_MAP,
  HEAR_ABOUT_OPTIONS,
  GENDER_OPTIONS
} from '../data/formData';

export default function RegistrationFormDark() {
  const [formData, setFormData] = useState<RegistrationFormData>({
    name: '',
    mobile: '',
    email: '',
    dob: '',
    gender: '',
    hear_about_us: '',
    institution_state: '',
    institute_district: '',
    institute_name: '',
    category_name: '',
    course_name: '',
    year_of_graduation: '',
    native_dist: '',
    native_zone: '',
    place_town: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [customState, setCustomState] = useState('');
  const [customInstitution, setCustomInstitution] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const state = e.target.value;
    setFormData(prev => ({
      ...prev,
      institution_state: state,
      institute_district: '',
      institute_name: '',
      category_name: '',
      course_name: ''
    }));
    if (state !== 'Other State') {
      setCustomState('');
    }
  };

  const handleInstituteDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const district = e.target.value;
    setFormData(prev => ({
      ...prev,
      institute_district: district,
      institute_name: ''
    }));
    setCustomInstitution('');
  };

  const handleInstituteChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, institute_name: value }));
    if (value !== 'Other (Specify)') {
      setCustomInstitution('');
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const category = e.target.value;
    setFormData(prev => ({
      ...prev,
      category_name: category,
      course_name: ''
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const finalState = formData.institution_state === 'Other State' && customState
        ? customState
        : formData.institution_state;

      const finalInstitution = formData.institute_name === 'Other (Specify)' && customInstitution
        ? customInstitution
        : formData.institute_name;

      const dataToInsert = {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        dob: formData.dob || null,
        gender: formData.gender || null,
        hear_about_us: formData.hear_about_us || null,
        institution_state: finalState || null,
        institute_district: formData.institute_district || null,
        institute_name: finalInstitution || null,
        category_name: formData.category_name || null,
        course_name: formData.course_name || null,
        year_of_graduation: formData.year_of_graduation ? parseInt(formData.year_of_graduation) : null,
        native_dist: formData.native_dist || null,
        native_zone: null,
        place_town: formData.place_town || null
      };

      const { error } = await supabase
        .from('profile_registrations')
        .insert([dataToInsert]);

      if (error) {
        console.error('Supabase error details:', error);
        if (error.code === '23505') {
          throw new Error('This email address is already registered.');
        }
        if (error.message) {
          throw new Error(`Registration failed: ${error.message}`);
        }
        throw error;
      }

      const userName = formData.name;
      window.location.href = `/thank-you?name=${encodeURIComponent(userName)}`;
    } catch (error) {
      console.error('Registration error:', error);
      setSubmitMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Registration failed. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInstituteOptions = () => {
    if (formData.institution_state === 'Kerala' && formData.institute_district) {
      return KERALA_COLLEGES_BY_DISTRICT[formData.institute_district] || [];
    }
    return [];
  };

  const getCourseOptions = () => {
    if (formData.category_name && COURSE_MAP[formData.category_name]) {
      return COURSE_MAP[formData.category_name];
    }
    if (formData.category_name === 'Other') {
      return ['Other'];
    }
    return [];
  };

  const showConditionalFields = formData.institution_state !== '';
  const showInstituteDistrict = formData.institution_state === 'Kerala';

  return (
      <div className="glass-card rounded-xl p-8 glow-border hover:glow-border-magenta transition-all duration-300">
        <div className="mb-8">
          <h3 className="text-3xl font-bold text-electric-teal mb-2">Complete Your Registration</h3>
          <p className="text-[#E0E0E0]/70">Fill in your details to join PROFILE on January 18, 2026</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {submitMessage && submitMessage.type === 'error' && (
            <div className="p-3 rounded-lg text-sm bg-red-500/20 text-red-300 border border-red-500/30">
              {submitMessage.text}
            </div>
          )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-[#E0E0E0] mb-1">
            Name <span className="text-electric-teal">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="mobile" className="block text-sm font-medium text-[#E0E0E0] mb-1">
              Mobile <span className="text-electric-teal">*</span>
            </label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              value={formData.mobile}
              onChange={handleInputChange}
              pattern="[0-9]{10}"
              title="10 digit mobile number"
              required
              className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
            />
          </div>

          <div>
            <label htmlFor="dob" className="block text-sm font-medium text-[#E0E0E0] mb-1">
              DOB <span className="text-electric-teal">*</span>
            </label>
            <input
              type="date"
              id="dob"
              name="dob"
              value={formData.dob}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[#E0E0E0] mb-1">
            Email <span className="text-electric-teal">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
          />
        </div>

        <div>
          <label htmlFor="gender" className="block text-sm font-medium text-[#E0E0E0] mb-1">
            Gender <span className="text-electric-teal">*</span>
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
          >
            <option value="">Select</option>
            {GENDER_OPTIONS.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="hear_about_us" className="block text-sm font-medium text-[#E0E0E0] mb-1">
            How did you hear about us? <span className="text-electric-teal">*</span>
          </label>
          <select
            id="hear_about_us"
            name="hear_about_us"
            value={formData.hear_about_us}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
          >
            <option value="">Select</option>
            {HEAR_ABOUT_OPTIONS.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div className="border-t border-electric-teal/20 pt-4 mt-4">
          <h3 className="text-sm font-semibold text-electric-teal mb-3">Professional Details</h3>

          <div className="space-y-3">
            <div>
              <label htmlFor="institution_state" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                State <span className="text-electric-teal">*</span>
              </label>
              <select
                id="institution_state"
                name="institution_state"
                value={formData.institution_state}
                onChange={handleStateChange}
                required
                className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
              >
                <option value="">Select State</option>
                {INDIAN_STATES.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {formData.institution_state === 'Other State' && (
              <div>
                <label htmlFor="custom_state" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                  Specify State <span className="text-electric-teal">*</span>
                </label>
                <input
                  type="text"
                  id="custom_state"
                  value={customState}
                  onChange={(e) => setCustomState(e.target.value)}
                  required
                  placeholder="Enter state name"
                  className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
                />
              </div>
            )}

            {showConditionalFields && (
              <>
                {showInstituteDistrict && (
                  <div>
                    <label htmlFor="institute_district" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                      District <span className="text-electric-teal">*</span>
                    </label>
                    <select
                      id="institute_district"
                      name="institute_district"
                      value={formData.institute_district}
                      onChange={handleInstituteDistrictChange}
                      required
                      className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
                    >
                      <option value="">Select District</option>
                      {PROFESSIONAL_DISTRICTS.map(district => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="institute_name" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                    Organization/Institution <span className="text-electric-teal">*</span>
                  </label>
                  {showInstituteDistrict ? (
                    <select
                      id="institute_name"
                      name="institute_name"
                      value={formData.institute_name}
                      onChange={handleInstituteChange}
                      required
                      disabled={!formData.institute_district}
                      className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Select Institute</option>
                      {getInstituteOptions().map((inst) => (
                        <option key={inst} value={inst}>{inst}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      id="institute_name"
                      name="institute_name"
                      value={formData.institute_name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter organization/institution name"
                      className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
                    />
                  )}
                </div>

                {formData.institute_name === 'Other (Specify)' && (
                  <div>
                    <label htmlFor="custom_institution" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                      Specify Organization/Institution <span className="text-electric-teal">*</span>
                    </label>
                    <input
                      type="text"
                      id="custom_institution"
                      value={customInstitution}
                      onChange={(e) => setCustomInstitution(e.target.value)}
                      required
                      placeholder="Enter organization/institution name"
                      className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="category_name" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                    Category <span className="text-electric-teal">*</span>
                  </label>
                  <select
                    id="category_name"
                    name="category_name"
                    value={formData.category_name}
                    onChange={handleCategoryChange}
                    required
                    className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="course_name" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                    Course <span className="text-electric-teal">*</span>
                  </label>
                  <select
                    id="course_name"
                    name="course_name"
                    value={formData.course_name}
                    onChange={handleInputChange}
                    required
                    disabled={!formData.category_name}
                    className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">Select Course</option>
                    {getCourseOptions().map(course => (
                      <option key={course} value={course}>{course}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="year_of_graduation" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                    Year of Graduation <span className="text-electric-teal">*</span>
                  </label>
                  <input
                    type="text"
                    id="year_of_graduation"
                    name="year_of_graduation"
                    value={formData.year_of_graduation}
                    onChange={handleInputChange}
                    pattern="[0-9]{4}"
                    title="Four-digit year"
                    required
                    placeholder="e.g., 2025"
                    className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-electric-teal/20 pt-4 mt-4">
          <h3 className="text-sm font-semibold text-electric-teal mb-3">Native Location</h3>

          <div className="space-y-3">
            <div>
              <label htmlFor="native_dist" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                District (Kerala) <span className="text-electric-teal">*</span>
              </label>
              <select
                id="native_dist"
                name="native_dist"
                value={formData.native_dist}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
              >
                <option value="">Select District</option>
                {KERALA_DISTRICTS.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="place_town" className="block text-sm font-medium text-[#E0E0E0] mb-1">
                Place/Town <span className="text-electric-teal">*</span>
              </label>
              <input
                type="text"
                id="place_town"
                name="place_town"
                value={formData.place_town}
                onChange={handleInputChange}
                required
                placeholder="Enter place or town"
                className="w-full px-3 py-2 bg-deep-charcoal/50 border border-electric-teal/30 rounded-lg text-[#E0E0E0] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-teal focus:border-transparent transition"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-electric-teal to-subtle-magenta text-[#E0E0E0] font-semibold py-3 px-6 rounded-lg hover:shadow-lg hover:shadow-electric-teal/50 focus:ring-4 focus:ring-electric-teal/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6 fingerprint-overlay"
        >
          {isSubmitting ? 'Registering...' : 'Register for PROFILE'}
        </button>
      </form>
    </div>
  );
}
