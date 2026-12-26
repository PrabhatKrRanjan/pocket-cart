import { useState, type FormEvent } from 'react';
import { CheckCircleIcon, CircleNotchIcon, MapPinIcon } from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { getCountryMeta, SUPPORTED_COUNTRIES } from '@/config/currencies';
import { usePincodeLookup } from '@/hooks/usePincodeLookup';
import type { Address } from '../authStorage';

export interface AddressFormWithPincodeProps {
  readonly initialAddress?: Address;
  readonly defaultFullName?: string;
  readonly defaultPhone?: string;
  readonly isSubmitting?: boolean;
  readonly onCancel?: () => void;
  readonly onSubmit: (values: Omit<Address, 'id'>) => void | Promise<void>;
}

export function AddressFormWithPincode({
  initialAddress,
  defaultFullName = '',
  defaultPhone = '',
  isSubmitting = false,
  onCancel,
  onSubmit,
}: AddressFormWithPincodeProps) {
  const userCountryCode = useAppSelector((s) => s.preferences.country);
  const initialCountryMeta = getCountryMeta(userCountryCode);
  const matchedInitialCountry = initialAddress
    ? SUPPORTED_COUNTRIES.find(
        (c) => c.name.toLowerCase() === initialAddress.country.toLowerCase(),
      )
    : undefined;

  const [fields, setFields] = useState({
    label: initialAddress?.label ?? 'Home',
    fullName: initialAddress?.fullName ?? defaultFullName,
    phone: initialAddress?.phone ?? defaultPhone,
    countryCode: (matchedInitialCountry?.code ?? initialCountryMeta.code) as string,
    country: (initialAddress?.country ?? initialCountryMeta.name) as string,
    postalCode: initialAddress?.postalCode ?? '',
    state: initialAddress?.state ?? '',
    district: initialAddress?.district ?? '',
    city: initialAddress?.city ?? '',
    line1: initialAddress?.line1 ?? '',
    line2: initialAddress?.line2 ?? '',
    isDefault: initialAddress?.isDefault ?? true,
  });
  const [formError, setFormError] = useState<string | null>(null);

  const setField = <K extends keyof typeof fields>(key: K, value: (typeof fields)[K]) =>
    setFields((prev) => ({ ...prev, [key]: value }));

  const { localities, lookupNote, isLookingUp, resetLookup } = usePincodeLookup(
    fields.postalCode,
    fields.countryCode,
    (info) =>
      setFields((prev) => ({
        ...prev,
        country: info.country || prev.country,
        state: info.state || prev.state,
        district: info.district || prev.district,
        city: info.city || info.district || prev.city,
        line2: prev.line2 || info.localities[0] || '',
      })),
  );

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setFormError(null);
    if (fields.fullName.trim().length < 2) return setFormError('Recipient name is required.');
    if (fields.phone.trim().length < 6) return setFormError('Valid phone number is required.');
    if (fields.postalCode.trim().length < 3) return setFormError('Enter a valid PIN / postal code.');
    if (fields.line1.trim().length < 4) return setFormError('Enter your house/flat number and street address.');
    if (fields.city.trim().length < 2 || fields.state.trim().length < 2) {
      return setFormError('City and state are required.');
    }

    await onSubmit({
      label: fields.label.trim() || 'Home',
      fullName: fields.fullName.trim(),
      phone: fields.phone.trim(),
      line1: fields.line1.trim(),
      line2: fields.line2.trim(),
      city: fields.city.trim(),
      district: fields.district.trim(),
      state: fields.state.trim(),
      postalCode: fields.postalCode.trim(),
      country: fields.country.trim() || 'India',
      isDefault: fields.isDefault,
    });
  };

  return (
    <form onSubmit={(ev) => void handleSubmit(ev)} className="space-y-4">
      {formError && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
          {formError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input id="addr-label" label="Address label" placeholder="Home / Work" value={fields.label} onChange={(e) => setField('label', e.target.value)} />
        <Input id="addr-name" label="Full name" placeholder="Recipient name" value={fields.fullName} onChange={(e) => setField('fullName', e.target.value)} required />
        <Input id="addr-phone" label="Phone number" placeholder="+91 98765 43210" value={fields.phone} onChange={(e) => setField('phone', e.target.value)} required />
        <Select
          id="addr-country-code"
          label="Country"
          value={fields.countryCode}
          options={SUPPORTED_COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
          onChange={(e) => {
            const next = e.target.value;
            setFields((prev) => ({ ...prev, countryCode: next, country: getCountryMeta(next).name }));
            resetLookup();
          }}
        />

        <div className="md:col-span-2">
          <div className="relative">
            <Input
              id="addr-pincode"
              label={fields.countryCode === 'IN' ? 'PIN code (auto-fills state, district & area)' : 'Postal / ZIP code (auto-fills address)'}
              placeholder={fields.countryCode === 'IN' ? 'e.g. 560038, 110001, 400001' : 'e.g. 90210'}
              value={fields.postalCode}
              onChange={(e) => setField('postalCode', e.target.value)}
              required
            />
            {isLookingUp && (
              <span className="pointer-events-none absolute top-[37px] right-3 inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                <CircleNotchIcon className="h-4 w-4 animate-spin" weight="bold" />
                Looking up...
              </span>
            )}
          </div>

          {lookupNote && (
            <p className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium ${lookupNote.tone === 'ok' ? 'text-emerald-700' : 'text-amber-700'}`}>
              {lookupNote.tone === 'ok' ? (
                <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" weight="fill" />
              ) : (
                <MapPinIcon className="h-3.5 w-3.5 shrink-0" weight="fill" />
              )}
              {lookupNote.text}
            </p>
          )}

          {localities.length > 0 && (
            <div className="mt-2 space-y-1.5">
              <p className="text-[11px] font-semibold text-ink-muted">Tap a locality to fill Area / Landmark:</p>
              <div className="flex flex-wrap gap-1.5">
                {localities.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setField('line2', loc)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                      fields.line2 === loc
                        ? 'bg-brand-600 text-white'
                        : 'bg-surface-subtle text-ink-secondary hover:bg-brand-50 hover:text-brand-700'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <Input id="addr-district" label="District" placeholder="Auto-filled from PIN" value={fields.district} onChange={(e) => setField('district', e.target.value)} />
        <Input id="addr-city" label="City / Town" placeholder="Bengaluru" value={fields.city} onChange={(e) => setField('city', e.target.value)} required />
        <Input id="addr-state" label="State / Region" placeholder="Karnataka" value={fields.state} onChange={(e) => setField('state', e.target.value)} required />
        <Input id="addr-country" label="Country name" value={fields.country} onChange={(e) => setField('country', e.target.value)} required />
        <div className="md:col-span-2">
          <Input id="addr-line1" label="Flat / House No., Building, Street" placeholder="42 Indiranagar 12th Main Road" value={fields.line1} onChange={(e) => setField('line1', e.target.value)} required />
        </div>
        <div className="md:col-span-2">
          <Input id="addr-line2" label="Area / Locality / Landmark" placeholder="Auto-filled from PIN code locality or type manually" value={fields.line2} onChange={(e) => setField('line2', e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <Checkbox id="addr-default" label="Set as default delivery address" checked={fields.isDefault} onChange={(e) => setField('isDefault', e.target.checked)} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="brand" isLoading={isSubmitting}>
          {initialAddress ? 'Update address' : 'Save address'}
        </Button>
      </div>
    </form>
  );
}
