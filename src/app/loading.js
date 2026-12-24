export default function Loading() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <div
          className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600"
          role="status"
          aria-label="Loading"
        />
        <p className="text-sm font-medium text-gray-600">
          Loading CaterPro...
        </p>
      </div>
    </main>
  );
}