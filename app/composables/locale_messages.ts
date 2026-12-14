/**
 * Reads a message that is a list of strings, such as a headline split into
 * lines or the bullets of a phase.
 *
 * `tm()` hands back the raw message tree on the server but the compiled
 * messages on the client, so a leaf is either a string or a message function.
 * Unwrapping both is what keeps the rendered lines identical on both sides.
 */
export const useLocaleList = (key: string) => {
    const { tm, rt, locale } = useI18n();

    return computed<string[]>(() => {
        /* Reading the locale keeps the computed tied to the active language. */
        void locale.value;
        const value = tm(key);
        if (!Array.isArray(value)) return [];

        return value.map((item) => (typeof item === "string" ? item : String(rt(item as never))));
    });
};

/**
 * Reads a message that is a list of records, such as the FAQ or the phases.
 * Leaves are unwrapped so a caller gets plain strings, never compiled message
 * functions.
 */
export const useLocaleRecords = <T>(key: string) => {
    const { tm, rt, locale } = useI18n();

    return computed<T[]>(() => {
        void locale.value;
        const value = tm(key);
        if (!Array.isArray(value)) return [];

        return value.map((entry) => {
            if (!entry || typeof entry !== "object" || Array.isArray(entry)) return entry as T;

            const record: Record<string, unknown> = {};
            for (const [field, leaf] of Object.entries(entry as Record<string, unknown>)) {
                record[field] = typeof leaf === "string" ? leaf : rt(leaf as never);
            }
            return record as T;
        });
    });
};
