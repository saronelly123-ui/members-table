
import { useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { fetchUsers } from "../../api/users"
import { EmptyState } from "../../components/EmptyState"
import { ErrorState } from "../../components/ErrorState"
import { useDebounce } from "../../hooks/useDebounce"
import { useTableParams } from "../../hooks/useTableParams"
import { SortableHeader } from "./SortableHeader"
import { TablePagination } from "./TablePagination"
import { TableToolbar } from "./TableToolbar"
import { userKeys, useUsers } from "./queries"

function SkeletonRows() {
  return Array.from({ length: 8 }, (_, row) => (
    <tr
      key={row}
      className="animate-pulse border-b border-slate-800"
    >
      {Array.from({ length: 6 }, (_, cell) => (
        <td key={cell} className="px-4 py-4">
          <div className="h-3 rounded bg-slate-700" />
        </td>
      ))}
    </tr>
  ))
}

export function UsersTable() {
  const { params, update } = useTableParams()
  const queryClient = useQueryClient()

  const [searchInput, setSearchInput] = useState(params.q)

  const debouncedSearch = useDebounce(searchInput, 400)

  useEffect(() => {
    setSearchInput(params.q)
  }, [params.q])

  useEffect(() => {
    if (debouncedSearch !== params.q) {
      update({
        q: debouncedSearch,
        page: 1,
      })
    }
  }, [debouncedSearch, params.q, update])

  const query = useUsers(params)

  // Users are already localized inside fetchUsers().
  const users = query.data?.users ?? []
  const total = query.data?.total ?? 0
  const isPlaceholder = query.isPlaceholderData

  // Prefetch the next page.
  useEffect(() => {
    const nextPage = params.page + 1

    if (
      query.data &&
      nextPage <= Math.ceil(total / params.pageSize)
    ) {
      const nextParams = {
        ...params,
        page: nextPage,
      }

      queryClient.prefetchQuery({
        queryKey: userKeys.list(nextParams),
        queryFn: () => fetchUsers(nextParams),
      })
    }
  }, [params, total, query.data, queryClient])

  const handleSort = (field) => {
    const order =
      params.sortBy === field && params.order === "asc"
        ? "desc"
        : "asc"

    update({
      sortBy: field,
      order,
      page: 1,
    })
  }

  const summary = useMemo(() => {
    if (params.q) {
      return `Search results for “${params.q}”`
    }

    if (params.gender) {
      return `${params.gender[0].toUpperCase()}${params.gender.slice(1)} members`
    }

    return "Cooperative member records"
  }, [params.q, params.gender])

  const clearFilters = () => {
    setSearchInput("")

    update({
      q: "",
      gender: "",
      page: 1,
    })
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0c1a2a] shadow-[0_18px_55px_rgba(0,0,0,0.28)]">

      {/* Table heading */}
      <div className="flex flex-col gap-2 bg-[#0c1a2a] px-4 pb-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-white">
            {summary}
          </h3>

          <span className="text-xs text-slate-500">
            Rwanda demo directory · 208 sample records
          </span>
        </div>
      </div>

      {/* Search and filters */}
      <TableToolbar
        search={searchInput}
        onSearch={setSearchInput}
        gender={params.gender}
        onGender={(gender) => {
          update({
            gender,
            page: 1,
          })
        }}
        pageSize={params.pageSize}
        onPageSize={(pageSize) => {
          update({
            pageSize,
            page: 1,
          })
        }}
        isFetching={query.isFetching && !query.isPending}
      />

      {/* Initial error */}
      {query.isError && !query.data ? (
        <ErrorState
          onRetry={() => query.refetch()}
          message={query.error?.message}
        />
      ) : (
        <>
          {/* Members table */}
          <div
            className={`overflow-x-auto transition-opacity ${
              isPlaceholder ? "opacity-60" : "opacity-100"
            }`}
          >
            <table className="min-w-[850px] w-full divide-y divide-slate-800 text-sm">
              <caption className="sr-only">
                Cooperative members with contact and demographic information
              </caption>

              <thead className="bg-[#14263a]">
                <tr>
                  <SortableHeader
                    label="Member name"
                    field="firstName"
                    sortBy={params.sortBy}
                    order={params.order}
                    onSort={handleSort}
                  />

                  <SortableHeader
                    label="Email"
                    field="email"
                    sortBy={params.sortBy}
                    order={params.order}
                    onSort={handleSort}
                  />

                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-300"
                  >
                    Phone
                  </th>

                  <SortableHeader
                    label="Age"
                    field="age"
                    sortBy={params.sortBy}
                    order={params.order}
                    onSort={handleSort}
                  />

                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-300"
                  >
                    Gender
                  </th>

                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-300"
                  >
                    Company
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800 bg-[#0c1a2a]">
                {query.isPending ? (
                  <SkeletonRows />
                ) : (
                  users.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-cyan-400/[0.06]"
                    >
                      <th
                        scope="row"
                        className="whitespace-nowrap px-4 py-4 text-left font-semibold text-slate-100"
                      >
                        {user.firstName} {user.lastName}
                      </th>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                        {user.email}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                        {user.phone}
                      </td>

                      <td className="px-4 py-4 text-slate-300">
                        {user.age}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            user.gender === "female"
                              ? "bg-fuchsia-400/10 text-fuchsia-300"
                              : "bg-sky-400/10 text-sky-300"
                          }`}
                        >
                          {user.gender}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                        {user.company?.name || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Empty state */}
          {!query.isPending && users.length === 0 && (
            <EmptyState onClear={clearFilters} />
          )}

          {/* Refresh error */}
          {query.isError && query.data && (
            <div
              role="status"
              className="m-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200"
            >
              Refresh failed. Showing previously loaded results.{" "}

              <button
                className="font-bold underline"
                onClick={() => query.refetch()}
              >
                Retry
              </button>
            </div>
          )}

          {/* Pagination */}
          <TablePagination
            page={params.page}
            pageSize={params.pageSize}
            total={total}
            onPageChange={(page) => update({ page })}
            disabled={query.isPending}
          />
        </>
      )}
    </section>
  )
}
