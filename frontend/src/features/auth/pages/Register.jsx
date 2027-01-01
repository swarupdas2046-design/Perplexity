import { useForm } from "react-hook-form";
import { Link } from "react-router";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import SocialAuthButtons from "../components/SocialAuthButtons";
import useAuth from "../hooks/useAuth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
  const { handleRegister } = useAuth();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  // Frontend-only validation handler; wire backend register API here in a later step.
  const onSubmit = async (data) => {
    console.log("Form Data:--->", data);
    const { username, email, confirmPassword } = data;
    await handleRegister({
      username,
      email,
      password: confirmPassword,
    });
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start exploring a smarter way to discover information."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="register-username"
            className="mb-1.5 block text-sm font-medium text-[#F4F4F5]"
          >
            Full Name
          </label>
          <input
            id="register-username"
            type="text"
            placeholder="Enter your user name"
            autoComplete="name"
            aria-invalid={Boolean(errors.username)}
            aria-describedby={
              errors.username ? "register-username-error" : undefined
            }
            className={`h-11 w-full rounded-lg border bg-[#181B20] px-3.5 text-sm text-[#F4F4F5] placeholder-[#71717A] transition-colors duration-150 focus:outline-none focus:ring-2 ${
              errors.fullName
                ? "border-red-500/70 focus:border-red-400 focus:ring-red-500/20"
                : "border-[#292D34] hover:border-[#3A404A] focus:border-[#20B8CD] focus:ring-[#20B8CD]/25"
            }`}
            {...register("username", {
              required: "user name is required",
              validate: (value) =>
                value.trim().length >= 2 ||
                "Full name must be at least 2 characters",
            })}
          />
          {errors.username && (
            <p
              id="register-username-error"
              role="alert"
              className="mt-1.5 text-xs text-red-400"
            >
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Email Address */}
        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-sm font-medium text-[#F4F4F5]"
          >
            Email Address
          </label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={`h-11 w-full rounded-lg border bg-[#181B20] px-3.5 text-sm text-[#F4F4F5] placeholder-[#71717A] transition-colors duration-150 focus:outline-none focus:ring-2 ${
              errors.email
                ? "border-red-500/70 focus:border-red-400 focus:ring-red-500/20"
                : "border-[#292D34] hover:border-[#3A404A] focus:border-[#20B8CD] focus:ring-[#20B8CD]/25"
            }`}
            {...register("email", {
              required: "Email address is required",
              pattern: {
                value: EMAIL_PATTERN,
                message: "Please enter a valid email address",
              },
            })}
          />
          {errors.email && (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1.5 text-xs text-red-400"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="register-password"
          label="Password"
          placeholder="Create a strong password"
          autoComplete="new-password"
          error={errors.password}
          registration={register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters long",
            },
          })}
        />

        {/* Confirm Password */}
        <PasswordInput
          id="register-confirm-password"
          label="Confirm Password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          registration={register("confirmPassword", {
            required: "Please confirm your password",
            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
        />

        {/* Terms of Service & Privacy Policy */}
        <div className="pt-1">
          <label
            htmlFor="register-terms"
            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#A1A1AA] select-none cursor-pointer"
          >
            <input
              id="register-terms"
              type="checkbox"
              aria-invalid={Boolean(errors.acceptTerms)}
              aria-describedby={
                errors.acceptTerms ? "register-terms-error" : undefined
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded border border-[#292D34] bg-[#181B20] accent-[#20B8CD] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8CD]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] cursor-pointer"
              {...register("acceptTerms", {
                required:
                  "You must accept the Terms of Service and Privacy Policy",
              })}
            />
            <span>
              I agree to the{" "}
              <span className="font-medium text-[#F4F4F5] underline decoration-[#292D34] underline-offset-2">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="font-medium text-[#F4F4F5] underline decoration-[#292D34] underline-offset-2">
                Privacy Policy
              </span>
              .
            </span>
          </label>
          {errors.acceptTerms && (
            <p
              id="register-terms-error"
              role="alert"
              className="mt-1.5 text-xs text-red-400"
            >
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-11 w-full rounded-lg bg-[#20B8CD] px-4 text-sm font-semibold text-[#061316] shadow-[0_0_24px_rgba(32,184,205,0.2)] transition-all duration-150 hover:bg-[#38C9DC] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8CD]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          Create account
        </button>
      </form>

      <SocialAuthButtons dividerText="OR SIGN UP WITH" />

      <p className="mt-7 text-center text-sm text-[#A1A1AA]">
        Already have an account?{" "}
        <Link
          to="/"
          className="font-medium text-[#20B8CD] transition-colors duration-150 hover:text-[#4AD2E3] focus-visible:outline-none focus-visible:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
