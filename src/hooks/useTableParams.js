import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"

const DEFAULTS = {
  page: 1,
  pageSize: 10,
  sortBy: "firstName",
  order: "asc",
  q: "",
  gender: "",
}

const ALLOWED_PAGE_SIZES = [10, 20, 50]
const ALLOWED_SORTS = ["firstName", "lastName", "age", "email"]

export function useTableParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const params = useMemo(() => {
    const rawPage = Number(searchParams.get("page"))
    const rawSize = Number(searchParams.get("pageSize"))
    const requestedSort = searchParams.get("sortBy")
    const requestedOrder = searchParams.get("order")
    const requestedGender = searchParams.get("gender")

    return {
      page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : DEFAULTS.page,
      pageSize: ALLOWED_PAGE_SIZES.includes(rawSize) ? rawSize : DEFAULTS.pageSize,
      sortBy: ALLOWED_SORTS.includes(requestedSort) ? requestedSort : DEFAULTS.sortBy,
      order: requestedOrder === "desc" ? "desc" : "asc",
      q: searchParams.get("q") || "",
      gender: ["female", "male"].includes(requestedGender) ? requestedGender : "",
    }
  }, [searchParams])

  const update = useCallback((changes) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      const resetPage = Object.keys(changes).some((key) => key !== "page")
      if (resetPage) next.set("page", "1")

      Object.entries(changes).forEach(([key, value]) => {
        if (value === "" || value === null || value === undefined) next.delete(key)
        else next.set(key, String(value))
      })

      // Search and gender filter cannot be combined by this API.
      if (changes.q !== undefined && String(changes.q).trim()) next.delete("gender")
      if (changes.gender !== undefined && changes.gender) next.delete("q")

      // Keep URLs compact by omitting default values.
      Object.entries(DEFAULTS).forEach(([key, value]) => {
        if (next.get(key) === String(value)) next.delete(key)
      })
      return next
    })
  }, [setSearchParams])

  return { params, update }
}
