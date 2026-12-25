export default function Loading() {
  return (
    <main
      className="flex min-h-[60vh] items-center justify-center px-4"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex w-full max-w-xs flex-col items-center gap-5 text-center">
        <div
          role="status"
          aria-label="Loading CaterPro"
          className="relative flex h-14 w-14 items-center justify-center"
        >
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-[#e5e9e5] border-t-[#176b45]" />
          <span className="h-3 w-3 rounded-full bg-[#176b45]" />
        </div>

        <div className="space-y-2">
          <p className="text-base font-bold text-[#17251f]">
            Loading CaterPro
          </p>
          <p className="text-sm text-gray-500">
            Preparing your experience. Please wait...
          </p>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e9f3ed]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#176b45]" />
        </div>
      </div>
    </main>
  );
}