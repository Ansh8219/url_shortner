const n = Number(import.meta.env.VITE_FREE_PLAN_LINK_LIMIT)
export const FREE_PLAN_LINK_LIMIT = Number.isFinite(n) && n > 0 ? n : 10
