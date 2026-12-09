
import { api } from "./client"
import { localizeMember } from "../data/rwandaMembers"

const FIELDS = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "age",
  "gender",
  "company",
  "address",
].join(",")

const normalize = (value) =>
  String(value ?? "").trim().toLowerCase()

function compareMembers(a, b, sortBy, order) {
  const getValue = (member) =>
    sortBy === "company"
      ? member.company?.name
      : member[sortBy]

  const first = getValue(a)
  const second = getValue(b)

  let result

  if (
    typeof first === "number" &&
    typeof second === "number"
  ) {
    result = first - second
  } else {
    result = String(first ?? "").localeCompare(
      String(second ?? ""),
      undefined,
      {
        numeric: true,
        sensitivity: "base",
      }
    )
  }

  return order === "desc" ? -result : result
}

export async function fetchUsers({
  page = 1,
  pageSize = 10,
  sortBy = "firstName",
  order = "asc",
  q = "",
  gender = "",
}) {
  const skip = (page - 1) * pageSize
  const searchTerm = normalize(q)

  // Fetch all sample records so sorting matches
  // the localized names and emails displayed in the table.
  const { data } = await api.get("/users", {
    params: {
      limit: 208,
      skip: 0,
      select: FIELDS,
    },
  })

  // Localize the records first.
  let members = data.users.map(localizeMember)

  // Apply search.
  if (searchTerm) {
    members = members.filter((user) => {
      const searchableValues = [
        user.firstName,
        user.lastName,
        `${user.firstName} ${user.lastName}`,
        user.email,
        user.phone,
        user.company?.name,
        user.age,
        user.gender,
      ]

      return searchableValues.some((value) =>
        normalize(value).includes(searchTerm)
      )
    })
  }

  // Apply gender filter.
  if (gender) {
    members = members.filter(
      (user) => normalize(user.gender) === normalize(gender)
    )
  }

  // Sort the complete filtered collection before pagination.
  members.sort((a, b) =>
    compareMembers(a, b, sortBy, order)
  )

  const total = members.length

  // Return only the requested page.
  return {
    users: members.slice(skip, skip + pageSize),
    total,
    skip,
    limit: pageSize,
  }
}

export async function fetchUserById(id) {
  const { data } = await api.get(`/users/${id}`)
  return data
}
