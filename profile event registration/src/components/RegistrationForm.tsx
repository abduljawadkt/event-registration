import { useState, FormEvent, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { RegistrationFormData } from '../types/registration';
import {
  INDIAN_STATES,
  KERALA_DISTRICTS,
  PROFESSIONAL_DISTRICTS,
  KERALA_COLLEGES_BY_DISTRICT,
  NON_KERALA_INSTITUTIONS,
  CATEGORIES,
  COURSE_MAP,
  HEAR_ABOUT_OPTIONS,
  GENDER_OPTIONS
} from '../data/formData';
import RegistrationProgress from './RegistrationProgress';

export default function RegistrationForm() {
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
  const [currentStep, setCurrentStep] = useState(1);

  const progressSteps = [
    { id: 1, title: 'Personal Info', description: 'Basic details' },
    { id: 2, title: 'Institution', description: 'Academic info' },
    { id: 3, title: 'Location', description: 'Native place' },
  ];

  useEffect(() => {
    const personalComplete = formData.name && formData.mobile && formData.email && formData.dob && formData.gender && formData.hear_about_us;
    const institutionComplete = formData.institution_state && formData.institute_name && formData.category_name && formData.course_name && formData.year_of_graduation;

    if (institutionComplete) {
      setCurrentStep(3);
    } else if (personalComplete) {
      setCurrentStep(2);
    } else {
      setCurrentStep(1);
    }
  }, [formData]);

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
  };

  const handleInstituteDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const district = e.target.value;
    setFormData(prev => ({
      ...prev,
      institute_district: district,
      institute_name: ''
    }));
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

    console.log('Form submission started...');
    console.log('Form data:', formData);

    try {
      const dataToInsert = {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        dob: formData.dob || null,
        gender: formData.gender || null,
        hear_about_us: formData.hear_about_us || null,
        institution_state: formData.institution_state || null,
        institute_district: formData.institute_district || null,
        institute_name: formData.institute_name || null,
        category_name: formData.category_name || null,
        course_name: formData.course_name || null,
        year_of_graduation: formData.year_of_graduation ? parseInt(formData.year_of_graduation) : null,
        native_dist: formData.native_dist || null,
        native_zone: null,
        place_town: formData.place_town || null
      };

      console.log('Inserting data:', dataToInsert);

      const { data, error } = await supabase
        .from('profile_registrations')
        .insert([dataToInsert])
        .select();

      console.log('Supabase response - data:', data, 'error:', error);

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

      console.log('Registration successful!');

      if (typeof window !== 'undefined') {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'form_submit_success',
          form_name: 'profile_registration',
          category: formData.category_name,
          course: formData.course_name,
          institution_state: formData.institution_state,
          timestamp: new Date().toISOString()
        });
      }

      setSubmitMessage({
        type: 'success',
        text: 'Registration successful! Thank you for registering for PROFILE.'
      });

      setFormData({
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
      setCurrentStep(1);

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Registration error:', error);
      setSubmitMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Registration failed. Please try again.'
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInstituteOptions = () => {
    if (formData.institution_state === 'Kerala' && formData.institute_district) {
      return KERALA_COLLEGES_BY_DISTRICT[formData.institute_district] || [];
    }
    if (formData.institution_state && formData.institution_state !== 'Kerala') {
      return NON_KERALA_INSTITUTIONS;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">PROFILE Event Registration</h1>
            <p className="text-blue-100">MSM-IGM Kerala</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <RegistrationProgress currentStep={currentStep} steps={progressSteps} />

            {submitMessage && (
              <div className={`p-4 rounded-lg ${
                submitMessage.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {submitMessage.text}
              </div>
            )}

            <fieldset className="border border-slate-200 rounded-lg p-6 space-y-4">
              <legend className="text-lg font-semibold text-slate-800 px-2">Personal & Contact Details</legend>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mobile" className="block text-sm font-medium text-slate-700 mb-1">
                    Mobile <span className="text-red-500">*</span>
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
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dob" className="block text-sm font-medium text-slate-700 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="dob"
                    name="dob"
                    value={formData.dob}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-slate-700 mb-1">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                  >
                    <option value="">Select Gender</option>
                    {GENDER_OPTIONS.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="hear_about_us" className="block text-sm font-medium text-slate-700 mb-1">
                  Where Did You Hear About Us? <span className="text-red-500">*</span>
                </label>
                <select
                  id="hear_about_us"
                  name="hear_about_us"
                  value={formData.hear_about_us}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                >
                  <option value="">Select Option</option>
                  {HEAR_ABOUT_OPTIONS.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </fieldset>

            <fieldset className="border border-slate-200 rounded-lg p-6 space-y-4">
              <legend className="text-lg font-semibold text-slate-800 px-2">Institution Details</legend>

              <div>
                <label htmlFor="institution_state" className="block text-sm font-medium text-slate-700 mb-1">
                  Institution State (India) <span className="text-red-500">*</span>
                </label>
                <select
                  id="institution_state"
                  name="institution_state"
                  value={formData.institution_state}
                  onChange={handleStateChange}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              {showConditionalFields && (
                <div className="space-y-4 border-l-4 border-blue-500 pl-4">
                  {showInstituteDistrict && (
                    <div>
                      <label htmlFor="institute_district" className="block text-sm font-medium text-slate-700 mb-1">
                        Institute District (Filter) <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="institute_district"
                        name="institute_district"
                        value={formData.institute_district}
                        onChange={handleInstituteDistrictChange}
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                      >
                        <option value="">Select Institute District</option>
                        {PROFESSIONAL_DISTRICTS.map(district => (
                          <option key={district} value={district}>{district}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label htmlFor="institute_name" className="block text-sm font-medium text-slate-700 mb-1">
                      Institute/College <span className="text-red-500">*</span>
                    </label>
                    {showInstituteDistrict ? (
                      <select
                        id="institute_name"
                        name="institute_name"
                        value={formData.institute_name}
                        onChange={handleInputChange}
                        required
                        disabled={!formData.institute_district}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
                      >
                        <option value="">Select Institute</option>
                        {getInstituteOptions().map((inst) => (
                          <option key={typeof inst === 'string' ? inst : inst.value} value={typeof inst === 'string' ? inst : inst.value}>
                            {typeof inst === 'string' ? inst : inst.label}
                          </option>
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
                        placeholder="Enter your college/institute name"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    )}
                  </div>

                  <div>
                    <label htmlFor="category_name" className="block text-sm font-medium text-slate-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="category_name"
                      name="category_name"
                      value={formData.category_name}
                      onChange={handleCategoryChange}
                      required
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                    >
                      <option value="">Select Category</option>
                      {CATEGORIES.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="course_name" className="block text-sm font-medium text-slate-700 mb-1">
                      Course Name <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="course_name"
                      name="course_name"
                      value={formData.course_name}
                      onChange={handleInputChange}
                      required
                      disabled={!formData.category_name}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                      <option value="">Select Course Name</option>
                      {getCourseOptions().map(course => (
                        <option key={course} value={course}>{course}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="year_of_graduation" className="block text-sm font-medium text-slate-700 mb-1">
                      Year of Graduation (YYYY) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="year_of_graduation"
                      name="year_of_graduation"
                      value={formData.year_of_graduation}
                      onChange={handleInputChange}
                      pattern="[0-9]{4}"
                      title="Four-digit year (e.g., 2025)"
                      required
                      placeholder="e.g., 2025"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset className="border border-slate-200 rounded-lg p-6 space-y-4">
              <legend className="text-lg font-semibold text-slate-800 px-2">Native Location Details</legend>

              <div>
                <label htmlFor="native_dist" className="block text-sm font-medium text-slate-700 mb-1">
                  Native Dist. (Kerala) <span className="text-red-500">*</span>
                </label>
                <select
                  id="native_dist"
                  name="native_dist"
                  value={formData.native_dist}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                >
                  <option value="">Select Native District</option>
                  {KERALA_DISTRICTS.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="place_town" className="block text-sm font-medium text-slate-700 mb-1">
                  Place (Village/Town) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="place_town"
                  name="place_town"
                  value={formData.place_town}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter your place or town"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-700 hover:to-blue-800 focus:ring-4 focus:ring-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {isSubmitting ? 'Registering...' : 'Register for PROFILE'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
