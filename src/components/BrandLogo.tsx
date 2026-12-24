interface BrandLogoProps {
  variant?: "default" | "compact" | "mark";
  className?: string;
}

export function BrandLogo({ variant = "default", className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      <svg
        width={variant === "mark" ? 40 : 34}
        height={variant === "mark" ? 40 : 34}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#FDF1EC" />
        <path
          d="M12 31C12 19.954 20.954 11 32 11C43.046 11 52 19.954 52 31V49C52 50.657 50.657 52 49 52H15C13.343 52 12 50.657 12 49V31Z"
          stroke="#B84A27"
          strokeWidth="3.5"
        />
        <path
          d="M23 36C23 30.5 27.5 26 32 23C36.5 26 41 30.5 41 36C41 41.523 36.971 46 32 46C27.029 46 23 41.523 23 36Z"
          fill="#3F6254"
        />
        <path
          d="M32 28V43M32 34C34.2 32.5 36.2 31.8 37.5 31.5M32 37.5C29.8 36 27.8 35.3 26.5 35"
          stroke="#FAF7F2"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {variant !== "mark" && (
        <span className="flex flex-col leading-none">
          <span className="text-[17px] font-bold tracking-tight text-ink whitespace-nowrap">
            خونه‌بازار
          </span>
          {variant === "default" && (
            <span className="text-[11px] font-normal text-ink-muted mt-0.5 hidden sm:inline">
              خانگی و دست‌ساز
            </span>
          )}
        </span>
      )}
    </span>
  );
}
