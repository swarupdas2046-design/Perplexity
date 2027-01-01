import { useForm } from "react-hook-form";
import { Link } from "react-router";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import SocialAuthButtons from "../components/SocialAuthButtons";
import useAuth from "../hooks/useAuth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const { handleLogin } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // Frontend-only validation handler; wire backend login API here in a later step.
  const onSubmit = async(data) => {
    console.log("Form Data:--->", data);
    await handleLogin({
      email: data.email,
      password: data.password,
    });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your journey of discovery."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Email Address */}
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-[#F4F4F5]"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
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
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs text-red-400"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="login-password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
          registration={register("password", {
            required: "Password is required",
          })}
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between gap-4 pt-0.5">
          <label
            htmlFor="login-remember"
            className="inline-flex items-center gap-2.5 text-sm text-[#A1A1AA] select-none cursor-pointer"
          >
            <input
              id="login-remember"
              type="checkbox"
              className="h-4 w-4 rounded border border-[#292D34] bg-[#181B20] accent-[#20B8CD] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8CD]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] cursor-pointer"
              {...register("rememberMe")}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            className="text-sm font-medium text-[#20B8CD] transition-colors duration-150 hover:text-[#4AD2E3] focus-visible:outline-none focus-visible:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-lg bg-[#20B8CD] px-4 text-sm font-semibold text-[#061316] shadow-[0_0_24px_rgba(32,184,205,0.2)] transition-all duration-150 hover:bg-[#38C9DC] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8CD]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111318] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          Sign in
        </button>
      </form>

      <SocialAuthButtons dividerText="OR CONTINUE WITH" />

      <p className="mt-7 text-center text-sm text-[#A1A1AA]">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-[#20B8CD] transition-colors duration-150 hover:text-[#4AD2E3] focus-visible:outline-none focus-visible:underline"
        >
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
