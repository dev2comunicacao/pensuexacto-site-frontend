export default function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex min-h-dvh items-center justify-center bg-white dark:bg-gray-900">
      <div
        role="status"
        aria-label="Carregando página"
        className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-brand-500 border-t-transparent"
      />
    </div>
  );
}
