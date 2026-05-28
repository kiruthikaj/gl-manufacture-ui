import React, { useEffect, useState } from 'react';

function formatDigits(digits) {
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}

function ClientPhoneInput({ defaultPhone, onValidityChange }) {
  const initialDigits = String(defaultPhone || '').replace(/\D/g, '').slice(-10);
  const [value, setValue] = useState(formatDigits(initialDigits));
  const [error, setError] = useState('');

  useEffect(() => {
    const nextDigits = String(defaultPhone || '').replace(/\D/g, '').slice(-10);
    setValue(formatDigits(nextDigits));
    setError('');
  }, [defaultPhone]);

  useEffect(() => {
    const digits = value.replace(/\D/g, '');
    onValidityChange(digits.length === 10);
  }, [value, onValidityChange]);

  return (
    <label>
      Phone
      <div className="phone-input-wrap">
        <span className="phone-prefix">+91</span>
        <input
          name="phoneDigits"
          type="text"
          inputMode="numeric"
          pattern="[0-9]{5}-[0-9]{5}"
          maxLength="11"
          placeholder="00000-00000"
          value={value}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
            const nextValue = formatDigits(digits);
            setValue(nextValue);

            const valid = digits.length === 10;
            setError(valid ? '' : 'Phone number must contain exactly 10 digits');
            e.target.setCustomValidity(valid ? '' : 'Phone number must contain exactly 10 digits');
          }}
          onBlur={(e) => {
            const digits = e.target.value.replace(/\D/g, '');
            if (digits.length !== 10) {
              setError('Phone number must contain exactly 10 digits');
            }
          }}
          required
        />
      </div>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export default ClientPhoneInput;
