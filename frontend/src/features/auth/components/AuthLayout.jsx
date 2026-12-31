import OrbitalSphereCanvas from './OrbitalSphereCanvas';

const BrandMark = ({ className = 'h-7 w-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M16 3V29"
      stroke="#20B8CD"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M7 7L16 14L25 7"
      stroke="#20B8CD"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 25L16 18L25 25"
      stroke="#20B8CD"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="5.5"
      y="11"
      width="21"
      height="10"
      rx="1.5"
      stroke="#20B8CD"
      strokeOpacity="0.85"
      strokeWidth="1.75"
    />
    <circle cx="16" cy="16" r="2" fill="#F4F4F5" />
  </svg>
);

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2 bg-[#090A0C] text-[#F4F4F5] overflow-x-hidden">
      {/* Left Brand & 3D Orbital Gyroscope Panel (Desktop Only) */}
      <aside className="hidden lg:flex relative flex-col justify-between p-10 xl:p-14 bg-[#090A0C] overflow-hidden border-r border-[#292D34]/60">
        {/* Subtle Radial Teal Illumination */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(32, 184, 205, 0.16) 0%, rgba(32, 184, 205, 0.05) 34%, rgba(9, 10, 12, 0) 68%)',
          }}
          aria-hidden="true"
        />

        {/* Faint Dot Matrix Texture with Radial Vignette Mask */}
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(rgba(244, 244, 245, 0.09) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage:
              'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 18%, rgba(0,0,0,0) 78%)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 18%, rgba(0,0,0,0) 78%)',
          }}
          aria-hidden="true"
        />

        {/* Top-Left Brand Identity */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111318] border border-[#292D34] shadow-[0_0_24px_rgba(32,184,205,0.14)]">
            <BrandMark className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-[#F4F4F5]">
            Perplexity
          </span>
        </div>

        {/* Centerpiece: Pure HTML5 Canvas 3D Orbital Gyroscope Sphere */}
        <div className="relative z-10 my-4 flex flex-1 items-center justify-center">
          <OrbitalSphereCanvas />
        </div>

        {/* Bottom-Left Brand Headline & Description */}
        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl xl:text-[34px] font-semibold tracking-tight text-[#F4F4F5] leading-[1.15]">
            Where knowledge begins.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#A1A1AA]">
            Explore ideas, discover insights, and find better answers with
            AI-powered search.
          </p>
        </div>
      </aside>

      {/* Right Panel: Authentication Form */}
      <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16 bg-[#111318]">
        {/* Subtle tonal illumination */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(32, 184, 205, 0.06) 0%, transparent 48%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-md">
          {/* Compact Mobile Brand Header (Strictly Hidden on Desktop) */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#181B20] border border-[#292D34]">
              <BrandMark className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold tracking-tight text-[#F4F4F5]">
              Perplexity
            </span>
          </div>

          <header>
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#F4F4F5]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              {subtitle}
            </p>
          </header>

          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
