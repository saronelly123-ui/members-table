# Abanyamuryango — Paginated Members Table

A responsive members directory built with React, Vite, Axios, TanStack Query, React Router and Tailwind CSS. It uses the public [DummyJSON Users API](https://dummyjson.com/docs/users).

## Features

- Server-side pagination with page sizes 10, 20 and 50
- Server-side sorting by first name, email and age
- Search with a 400ms debounce
- Gender filtering
- URL-synced table state (page, page size, sort, order, search and gender)
- TanStack Query caching, previous-page placeholder data and next-page prefetching
- Loading skeleton, updating indicator, empty state and retryable error state
- Accessible table semantics, sort labels, pagination labels and keyboard focus
- Responsive horizontal scrolling on small screens

## Responsive table decision

This project uses a horizontal scroll container on small screens. It keeps all member fields available instead of hiding information, while the table remains readable at narrow widths. The container uses `overflow-x-auto`; users can scroll horizontally on a 360px screen.

## Getting started

Install Node.js, then open this project folder in a terminal:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Verify the project

```bash
npm run build
```

## API notes

The API response shape is `{ users, total, skip, limit }`. DummyJSON uses separate endpoints for search and field filtering, so this UI clears the other control when one is activated. Search uses `/users/search`; gender uses `/users/filter`.

## Suggested manual test checklist

1. Visit the first page and confirm 10 members are displayed.
2. Change page size to 20 and 50.
3. Sort by member name, email and age.
4. Search for `em` and observe the delayed request.
5. Clear search, then filter by Female and Male.
6. Copy a URL such as `?page=3&sortBy=age&order=desc` into a new tab.
7. Use browser Back and Forward after changing the table state.
8. Search for `zzzz` and confirm the empty state appears.
9. Turn off the network and reload to see the error state, then reconnect and retry.
10. Test keyboard navigation and horizontal scrolling at 360px.

## Submission reminders

- Add both pair members' names to this README.
- Capture desktop, mobile, empty and error-state screenshots.
- Push the project to the required public GitHub repository.
- Deploy it and submit the live link and repository link in Classroom.


## Rwanda-style demo records

The table displays fictional Rwandan-style member names, `@abanyamuryango.rw` demo email addresses, Rwanda-format phone numbers, and organizations operating in Rwanda. These are presentation-layer sample identities generated deterministically from each DummyJSON user ID; they are not real cooperative members or verified employees of those organizations.

The underlying records still come from DummyJSON. Pagination, gender filtering and API search therefore operate on the original DummyJSON dataset, while the displayed names and company labels are localized for the workshop scenario.
