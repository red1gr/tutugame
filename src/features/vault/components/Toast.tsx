export const Toast = ({ message }: { message: string | null }) => (
  <div
    role="status"
    className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
  >
    {message && (
      <p className="bg-ink px-4 py-3 text-sm font-semibold text-white">
        {message}
      </p>
    )}
  </div>
);
