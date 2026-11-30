"use client";

import dynamic from "next/dynamic";

const Calendar = dynamic(() => import("./index"), {
  ssr: false,
  loading: () => (
    <div
      className="flex min-h-96 items-center justify-center rounded-2xl border border-gray-200 bg-white text-sm text-gray-500 dark:border-gray-800 dark:bg-white/3 dark:text-gray-400"
      role="status"
    >
      Carregando calendário…
    </div>
  ),
});

export default Calendar;
