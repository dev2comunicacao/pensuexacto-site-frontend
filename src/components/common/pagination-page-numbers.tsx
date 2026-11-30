type PaginationPageNumbersProps = {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function PaginationPageNumbers({
  currentPage,
  pageCount,
  onPageChange,
}: PaginationPageNumbersProps) {
  const pages: (number | "ellipsis-left" | "ellipsis-right")[] =
    pageCount <= 7
      ? Array.from({ length: pageCount }, (_, index) => index + 1)
      : currentPage <= 4
        ? [...Array.from({ length: 5 }, (_, index) => index + 1), "ellipsis-right", pageCount]
        : currentPage >= pageCount - 3
          ? [1, "ellipsis-left", ...Array.from({ length: 5 }, (_, index) => pageCount - 4 + index)]
          : [1, "ellipsis-left", currentPage - 1, currentPage, currentPage + 1, "ellipsis-right", pageCount];

  return pages.map((page) =>
    typeof page === "number" ? (
      <button
        key={page}
        type="button"
        onClick={() => onPageChange(page)}
        aria-current={currentPage === page ? "page" : undefined}
        className={`size-9 rounded-lg border text-sm ${currentPage === page ? "border-brand-500 bg-brand-500 text-white" : "border-gray-300 text-gray-600 dark:border-gray-700 dark:text-gray-300"}`}
      >
        {page}
      </button>
    ) : (
      <span key={page} aria-hidden="true" className="px-1 text-gray-500">
        …
      </span>
    ),
  );
}
