/** Article dates, in the language of the page and never in the runtime's own. */
export const formatArticleDate = (value: string | Date, locale: string): string => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric" }).format(date).toUpperCase();
};
