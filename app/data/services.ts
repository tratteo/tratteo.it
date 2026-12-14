/**
 * The AI adoption service: the structure of the page, the clients and the two
 * readings. Copy lives in `i18n/locales/*.json` under `service.*`.
 *
 * `mrr` is real: read on 14/12/2026 from the Reviy admin panel
 * (`GET /api/revenues`, `admin.reviy.app`), monthly recurring revenue run-rate,
 * one point per month. It is the sum of the recurring contracts still active in
 * that month, from the month each one started. Replace it only with a fresh
 * read of the same endpoint, never by hand.
 *
 * `timeSaved` is not measured: it carries the targets of the last path and the
 * chart badges it as such.
 */

export interface ServiceClient {
    id: string;
    name: string;
    /** Local mark in /public/logos. Missing means the name is set as a wordmark. */
    logo?: string;
    logoDark?: string;
    logoLight?: string;
    /** The mark needs its own filled tile to stay legible in both themes. */
    tile?: boolean;
    /** Show the mark and the written name together, as the brand lays it out. */
    lockup?: boolean;
}

export const clients: ServiceClient[] = [
    { id: "kcorc", name: "KCORC", logo: "/logos/clients/kcorc.png" },
    /* The gecko goes beside the name once the file is in place; until then the
       wordmark carries the client on its own. */
    { id: "3egeco", name: "3EGECO", lockup: true },
    { id: "hybrida", name: "Hybrida", logo: "/logos/hybrida.svg" },
    /* Only the mark exists for Reviy, and a bare diamond says nothing in a row
       of wordmarks: the name is set in the site's own face instead. */
    { id: "reviy", name: "Reviy" },
];

/** The phases, in order. Each one reads its copy from service.method.phases.<id>. */
export const phases = ["base", "departments", "systems"] as const;

/** The deliverables, in order. Copy sits under service.deliverables.items.<id>. */
export const deliverables = ["skill", "instructions", "sheets", "library", "policy"] as const;

/** The problem cells, in order. Copy sits under service.problem.items.<id>. */
export const problems = ["licence", "generic", "rules"] as const;

export type ChartBasis = "placeholder" | "target" | "measured";

export interface TimeRow {
    id: string;
    before: number;
    after: number;
    basis: ChartBasis;
}

/** One row of the before/after chart: minutes in, minutes out. */
export interface DeltaRow {
    id: string;
    label: string;
    before: number;
    after: number;
    /** Shown per row, so a target and a measurement can live in one chart. */
    badge?: string;
}

export const timeSaved: { basis: ChartBasis; rows: TimeRow[] } = {
    basis: "target",
    rows: [
        { id: "report", before: 180, after: 45, basis: "target" },
        { id: "offer", before: 165, after: 40, basis: "target" },
        { id: "filing", before: 120, after: 35, basis: "target" },
        { id: "notes", before: 60, after: 15, basis: "target" },
    ],
};
