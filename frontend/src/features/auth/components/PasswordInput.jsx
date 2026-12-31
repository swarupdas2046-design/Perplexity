import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const PasswordInput = ({
  id,
  label,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  registration,
  error,
  disabled = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const errorMessage = typeof error === 'string' ? error : error?.message;
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-[#F4F4F5]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
          className={`h-11 w-full rounded-lg border bg-[#181B20] pl-3.5 pr-11 text-sm text-[#F4F4F5] placeholder-[#71717A] transition-colors duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            errorMessage
              ? 'border-red-500/70 focus:border-red-400 focus:ring-red-500/20'
              : 'border-[#292D34] hover:border-[#3A404A] focus:border-[#20B8CD] focus:ring-[#20B8CD]/25'
          }`}
          {...registration}
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          disabled={disabled}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#A1A1AA] transition-colors duration-150 hover:text-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#20B8CD]/70 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {errorMessage && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-red-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default PasswordInput;
