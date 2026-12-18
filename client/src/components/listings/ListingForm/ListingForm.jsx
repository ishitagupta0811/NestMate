// ListingForm/ListingForm.jsx: the 3-step form (+ review) used by BOTH "Post a flat" and "Edit".
// It holds all the form values in ONE object (data) and passes it down to each step.
import { useState } from 'react';
import toast from 'react-hot-toast';
import StepPlace from './StepPlace';
import StepLifestyle from './StepLifestyle';
import StepPhotos from './StepPhotos';
import StepReview from './StepReview';
import { formToPayload } from './formData';
import {
  serverErrorsToObject, validateLifestyleStep, validatePhotosStep, validatePlaceStep,
} from '../../../utils/validators';

const STEPS = ['The place', 'Lifestyle', 'Photos & contact', 'Review'];

// Which step each field is on (to jump to the right step if the server rejects a field)
const FIELD_STEP = {
  title: 0, city: 0, locality: 0, bhk: 0, roomType: 0, furnishing: 0, rent: 0, deposit: 0,
  availableFrom: 0, currentFlatmates: 0, preferences: 1, amenities: 1, description: 1,
  images: 2, contactPhone: 2, whatsappAvailable: 2,
};

export default function ListingForm({ initialData, isEdit = false, submitLabel, onSubmit }) {
  const [data, setData] = useState(initialData);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field, value) => setData((d) => ({ ...d, [field]: value }));
  const updatePref = (field, value) =>
    setData((d) => ({ ...d, preferences: { ...d.preferences, [field]: value } }));

  // Checks only the current step; returns true if it is valid
  function validateStep(index) {
    const checks = [(d) => validatePlaceStep(d, { isEdit }), validateLifestyleStep, validatePhotosStep];
    const stepErrors = checks[index] ? checks[index](data) : {};
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  // Changing step (or failing validation) scrolls to the top, so the user sees the new step / the errors
  function goTo(index) {
    setStep(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function next() {
    if (validateStep(step)) goTo(step + 1);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit() {
    setSubmitting(true); // also disables the button, so a double-click can't post twice
    try {
      await onSubmit(formToPayload(data));
    } catch (err) {
      toast.error(err.message);
      if (err.details) {
        const serverErrors = serverErrorsToObject(err.details);
        setErrors(serverErrors);
        const firstField = Object.keys(serverErrors)[0].split('.')[0];
        goTo(FIELD_STEP[firstField] ?? 0);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const stepProps = { data, errors, update, updatePref };

  return (
    <div className="card p-6 md:p-8">
      {/* Progress bar */}
      <div className="flex gap-2">
        {STEPS.map((name, i) => (
          <div key={name} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-ink/10'}`} />
            <p className={`mt-1.5 hidden text-xs sm:block ${i === step ? 'font-semibold text-ink' : 'text-ink/50'}`}>{name}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-6 font-display text-2xl font-semibold">
        Step {step + 1}: {STEPS[step]}
      </h2>

      <div className="mt-6">
        {step === 0 && <StepPlace {...stepProps} />}
        {step === 1 && <StepLifestyle {...stepProps} />}
        {step === 2 && <StepPhotos {...stepProps} />}
        {step === 3 && <StepReview data={data} goToStep={goTo} />}
      </div>

      <div className="mt-8 flex justify-between">
        <button type="button" className="btn btn-outline" onClick={() => goTo(step - 1)} disabled={step === 0}>
          Back
        </button>
        {step < STEPS.length - 1 ? (
          <button type="button" className="btn btn-primary" onClick={next}>Next</button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Saving…' : submitLabel}
          </button>
        )}
      </div>
    </div>
  );
}
