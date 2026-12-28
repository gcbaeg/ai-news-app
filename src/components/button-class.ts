// ui.md 5장의 버튼 스타일
const base =
  "cursor-pointer rounded-full text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const outline =
  "border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800";

export const buttonClass = {
  primary: `${base} bg-blue-600 px-4 py-2 text-white hover:bg-blue-700`,
  secondary: `${base} ${outline} px-4 py-2`,
  small: `${base} ${outline} px-3 py-1.5`,
};
