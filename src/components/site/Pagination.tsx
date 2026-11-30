type PaginationProps = {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

const pageButtonClass =
  "flex min-h-[47px] min-w-[47px] items-center justify-center border border-[#162D50] px-[19px] py-[14px] font-archivo text-[15px] leading-[18px] text-[#162D50] transition-colors hover:border-[#3A65A2] hover:bg-[#3A65A2] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10A6F4] disabled:cursor-not-allowed disabled:opacity-40";

export function Pagination({ currentPage, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) return null;

  const visiblePages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav aria-label="Paginação das publicações" className="mt-5 flex justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-[15px]">
        {visiblePages.map((page) => {
          const active = page === currentPage;
          return (
            <li key={page}>
              <button
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={active ? "page" : undefined}
                className={`${pageButtonClass} rounded-tr-[10px] ${active ? "border-[#10A6F4]! bg-[#10A6F4] text-white hover:border-[#3A65A2]! hover:bg-[#3A65A2]" : ""}`}
              >
                {page}
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(pageCount, currentPage + 1))}
            disabled={currentPage >= pageCount}
            aria-label="Próxima página"
            className={`${pageButtonClass} rounded-tr-[10px] px-[17px]!`}
          >
            <span aria-hidden="true" className="text-[20px] leading-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="10.179" viewBox="0 0 11 10.179">
                <g id="Grupo_1004" data-name="Grupo 1004" transform="translate(-1008 -2128.847)">
                  <g id="Icon_ionic-ios-arrow-dropright" data-name="Icon ionic-ios-arrow-dropright" transform="translate(1008 2128.847)">
                    <path id="Caminho_169" data-name="Caminho 169" d="M14.669,10.234a.865.865,0,0,1,1.219,0l4.261,4.274a.861.861,0,0,1,.027,1.188l-4.2,4.212a.861.861,0,1,1-1.219-1.215l3.568-3.622-3.658-3.622A.852.852,0,0,1,14.669,10.234Z" transform="translate(-14.414 -9.983)" fill="currentColor" />
                  </g>
                  <g id="Icon_ionic-ios-arrow-dropright-2" data-name="Icon ionic-ios-arrow-dropright" transform="translate(1013.014 2128.847)">
                    <path id="Caminho_169-2" data-name="Caminho 169" d="M14.669,10.234a.865.865,0,0,1,1.219,0l4.261,4.274a.861.861,0,0,1,.027,1.188l-4.2,4.212a.861.861,0,1,1-1.219-1.215l3.568-3.622-3.658-3.622A.852.852,0,0,1,14.669,10.234Z" transform="translate(-14.414 -9.983)" fill="currentColor" />
                  </g>
                </g>
              </svg>
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
