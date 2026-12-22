'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { analytics } from '@/lib/analytics';
import { Button } from '@/components/ui/Button';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Select } from './Select';
import { Checkbox } from './Checkbox';
import { Check } from 'lucide-react';

interface ConditionalLogic {
  enabled: boolean;
  actionType: 'show' | 'hide';
  logicType: 'all' | 'any';
  rules: Array<{
    fieldId: string;
    operator: string;
    value: string;
  }>;
}

interface GravityFormField {
  id: number;
  type: string;
  label: string;
  isRequired: boolean;
  placeholder?: string;
  description?: string;
  choices?: Array<{ text: string; value: string }>;
  inputs?: Array<{ id: string; label: string }>;
  conditionalLogic?: ConditionalLogic | null;
}

interface GravityFormData {
  id: number;
  title: string;
  description: string;
  fields: GravityFormField[];
  button: {
    text: string;
  };
  confirmations: {
    message?: string;
  };
}

interface GravityFormRendererProps {
  formId: number | string;
  className?: string;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

/**
 * GravityFormRenderer - Renders Gravity Forms using custom React components
 *
 * This fetches the form structure from WordPress but renders it using your
 * own styled components, giving you full control over the appearance.
 */
export function GravityFormRenderer({
  formId,
  className,
  onSuccess,
  onError
}: GravityFormRendererProps) {
  const [formData, setFormData] = useState<GravityFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm();

  // Fetch form structure from WordPress
  useEffect(() => {
    const fetchForm = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`/api/gravity-forms/${formId}/structure`);

        if (!response.ok) {
          throw new Error(`Failed to load form: ${response.statusText}`);
        }

        const data = await response.json();
        setFormData(data);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load form';
        setError(errorMessage);
        onError?.(err instanceof Error ? err : new Error(errorMessage));
      } finally {
        setIsLoading(false);
      }
    };

    fetchForm();
  }, [formId, onError]);

  // Submit form to WordPress
  const onSubmit = async (data: any) => {
    try {
      const response = await fetch(`/api/gravity-forms/${formId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Form submission failed');
      }

      const result = await response.json();

      analytics.formSubmit('gravity_form', {
        form_id: String(formId),
        form_title: formData?.title,
      });

      setIsSubmitted(true);
      setConfirmationMessage(
        result.confirmation_message ||
        formData?.confirmations?.message ||
        'Thank you for your submission!'
      );

      reset();
      onSuccess?.(result);

      // Redirect to thank you page after a short delay
      setTimeout(() => {
        window.location.href = '/thank-you';
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Submission failed';
      setError(errorMessage);
      onError?.(err instanceof Error ? err : new Error(errorMessage));
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={cn('flex items-center justify-center py-12', className)}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-gold"></div>
      </div>
    );
  }

  // Error state
  if (error || !formData) {
    return (
      <div className={cn('text-center py-12', className)}>
        <p className="text-red-600 mb-4">{error || 'Form not found'}</p>
        <p className="text-gray-600 text-sm">
          Please check that the form ID is correct and try again.
        </p>
      </div>
    );
  }

  // Success state
  if (isSubmitted) {
    return (
      <div className={cn('text-center py-12', className)}>
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="font-heading text-2xl font-medium text-primary-dark mb-2">
          Message Sent
        </h3>
        <div
          className="text-gray-700 mb-6"
          dangerouslySetInnerHTML={{ __html: confirmationMessage }}
        />
        <Button onClick={() => setIsSubmitted(false)} variant="outline">
          Send Another Message
        </Button>
      </div>
    );
  }

  // Helper function to generate smart placeholders
  const getPlaceholder = (field: GravityFormField): string => {
    if (field.placeholder) return field.placeholder;

    const label = field.label.toLowerCase();

    if (label.includes('full name')) return 'e.g. John Smith';
    if (label.includes('name')) return 'e.g. John Smith';
    if (label.includes('email')) return 'example@email.com';
    if (label.includes('phone')) return '+27 00 000 0000';
    if (label.includes('message')) return 'Tell us about your enquiry...';
    if (label.includes('nationality')) return 'Select your nationality';
    if (label.includes('subject')) return 'Select a subject';
    if (label.includes('adults')) return 'Number of adults';
    if (label.includes('children')) return 'Number of children';
    if (label.includes('special') || label.includes('request')) return 'Any special requests or requirements...';

    return '';
  };

  // Helper function to determine if field should be required
  const shouldBeRequired = (field: GravityFormField): boolean => {
    if (field.isRequired) return true;

    const label = field.label.toLowerCase();

    // Make these important fields required
    if (label.includes('name') && !label.includes('surname')) return true;
    if (label.includes('email')) return true;
    if (label.includes('arrival') || label.includes('check-in')) return true;
    if (label.includes('departure') || label.includes('check-out')) return true;

    return false;
  };

  // Render field based on type
  const renderField = (field: GravityFormField) => {
    const fieldName = `input_${field.id}`;
    const isRequired = shouldBeRequired(field);

    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'number':
        return (
          <Input
            key={field.id}
            type={field.type}
            label={field.label}
            placeholder={getPlaceholder(field)}
            {...register(fieldName, {
              required: isRequired ? `${field.label} is required` : false,
              ...(field.type === 'email' && {
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              }),
            })}
            error={errors[fieldName]?.message as string}
            required={isRequired}
          />
        );

      case 'textarea':
        return (
          <Textarea
            key={field.id}
            label={field.label}
            placeholder={getPlaceholder(field)}
            {...register(fieldName, {
              required: isRequired ? `${field.label} is required` : false,
            })}
            error={errors[fieldName]?.message as string}
            required={isRequired}
          />
        );

      case 'select':
        return (
          <Select
            key={field.id}
            label={field.label}
            placeholder={getPlaceholder(field) || 'Select...'}
            options={field.choices?.map(choice => ({
              value: choice.value,
              label: choice.text,
            })) || []}
            {...register(fieldName, {
              required: isRequired ? `Please select ${field.label.toLowerCase()}` : false,
            })}
            error={errors[fieldName]?.message as string}
            required={isRequired}
          />
        );

      case 'checkbox':
        // Special handling for newsletter checkbox
        const isNewsletterField = field.label.toLowerCase().includes('newsletter');

        if (isNewsletterField) {
          return (
            <div key={field.id} className="space-y-2">
              <Checkbox
                label="Yes, I'd like to receive updates and special offers from Manyoni Ridge"
                defaultChecked
                {...register(`${fieldName}.0`)}
              />
              {errors[fieldName] && (
                <p className="text-red-600 text-sm">{errors[fieldName]?.message as string}</p>
              )}
            </div>
          );
        }

        return (
          <div key={field.id} className="space-y-2">
            <label className="text-sm font-medium text-gray-700 block">
              {field.label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            {field.choices?.map((choice, index) => (
              <Checkbox
                key={`${field.id}_${index}`}
                label={choice.text}
                {...register(`${fieldName}.${index}`)}
              />
            ))}
            {errors[fieldName] && (
              <p className="text-red-600 text-sm">{errors[fieldName]?.message as string}</p>
            )}
          </div>
        );

      case 'name':
        return (
          <div key={field.id} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {field.inputs?.map((input) => (
              <Input
                key={input.id}
                label={input.label}
                {...register(`${fieldName}_${input.id}`, {
                  required: isRequired ? `${input.label} is required` : false,
                })}
                error={errors[`${fieldName}_${input.id}`]?.message as string}
                required={isRequired}
              />
            ))}
          </div>
        );

      case 'date':
        const isDepartureDate = field.label.toLowerCase().includes('departure') ||
                                field.label.toLowerCase().includes('check-out') ||
                                field.label.toLowerCase().includes('checkout');
        const isArrivalDate = field.label.toLowerCase().includes('arrival') ||
                              field.label.toLowerCase().includes('check-in') ||
                              field.label.toLowerCase().includes('checkin');

        // Get the arrival date value for validation
        const arrivalFieldId = formData?.fields.find(f =>
          f.label.toLowerCase().includes('arrival') ||
          f.label.toLowerCase().includes('check-in')
        )?.id;
        const arrivalDate = arrivalFieldId ? watch(`input_${arrivalFieldId}`) : null;

        // Minimum booking date: first bookable date in 2027
        const minBookingDate = '2027-05-01';

        // For departure, use the later of: arrival date or min booking date
        const getMinDate = () => {
          if (isDepartureDate && arrivalDate) {
            return arrivalDate > minBookingDate ? arrivalDate : minBookingDate;
          }
          return minBookingDate;
        };

        return (
          <Input
            key={field.id}
            type="date"
            label={field.label}
            min={getMinDate()}
            {...register(fieldName, {
              required: isRequired ? `${field.label} is required` : false,
              validate: isDepartureDate ? (value) => {
                if (!arrivalDate || !value) return true;
                return new Date(value) > new Date(arrivalDate) ||
                       'Departure date must be after arrival date';
              } : undefined,
            })}
            error={errors[fieldName]?.message as string}
            required={isRequired}
          />
        );

      default:
        return null;
    }
  };

  // Group fields into rows for better layout
  const groupFields = (fields: GravityFormField[]) => {
    const rows: GravityFormField[][] = [];
    const shortTypes = ['text', 'email', 'phone', 'number', 'select'];
    const canPair = (a: GravityFormField, b: GravityFormField) => {
      if (shortTypes.includes(a.type) && shortTypes.includes(b.type)) return true;
      // Pair consecutive date fields (e.g. Arrival + Departure)
      if (a.type === 'date' && b.type === 'date') return true;
      return false;
    };

    let i = 0;
    while (i < fields.length) {
      const current = fields[i];
      const next = fields[i + 1];
      if (next && canPair(current, next)) {
        rows.push([current, next]);
        i += 2;
      } else {
        rows.push([current]);
        i += 1;
      }
    }

    return rows;
  };

  // Get all watched values for conditional logic
  const watchedValues = watch();

  // Evaluate conditional logic for a field
  const shouldShowField = (field: GravityFormField): boolean => {
    const logic = field.conditionalLogic;

    if (!logic || !logic.enabled || !logic.rules) return true;

    const evaluateRule = (rule: { fieldId: string; operator: string; value: string }) => {
      const fieldValue = watchedValues[`input_${rule.fieldId}`] || '';
      switch (rule.operator) {
        case 'is':
          return fieldValue === rule.value;
        case 'isnot':
          return fieldValue !== rule.value;
        case '>':
          return Number(fieldValue) > Number(rule.value);
        case '<':
          return Number(fieldValue) < Number(rule.value);
        case 'contains':
          return String(fieldValue).includes(rule.value);
        default:
          return false;
      }
    };

    const ruleResults = logic.rules.map(evaluateRule);
    const conditionMet = logic.logicType === 'all'
      ? ruleResults.every(Boolean)
      : ruleResults.some(Boolean);

    return logic.actionType === 'show' ? conditionMet : !conditionMet;
  };

  // Filter fields based on conditional logic
  const visibleFields = formData.fields.filter(shouldShowField);

  const fieldRows = groupFields(visibleFields);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={cn('space-y-6', className)}>
      {formData.description && (
        <div className="text-gray-600 mb-6">{formData.description}</div>
      )}

      {fieldRows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={cn(
            'grid gap-6',
            row.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {row.map(field => renderField(field))}
        </div>
      ))}

      <Button type="submit" isLoading={isSubmitting} className="w-full md:w-auto">
        {formData.button?.text || 'Submit'}
      </Button>
    </form>
  );
}
