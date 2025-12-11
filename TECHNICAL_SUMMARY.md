# 💡 Technical Summary & Architectural Decisions

This document outlines the key architectural choices made in the TaskFlow application, demonstrating best practices in full-stack development.

## 1. Key Architectural Decisions

### A. Performance & Apollo Cache Management

- **Optimized Status Updates (Nice-to-Have implemented):** For the critical task drag-and-drop feature (`UPDATE_TASK_STATUS` mutation), I implemented Apollo Client's **`update` function with `cache.modify`**. This is superior to using `refetchQueries` because it allows for an **instantaneous (optimistic) UI update** by directly patching the cache, avoiding network latency and large data re-downloads.
- **Custom GraphQL Resolvers:** The `ProjectType` uses custom Graphene resolvers (`taskCount`, `completedTaskCount`) to offload calculation to the backend and expose simple, aggregated statistics without over-fetching task data.

### B. Backend Data Modeling & Multi-Tenancy

- **Abstract Base Class (DRY Principle):** The `TimeStampedModel` abstraction was used. All core models inherit from it to automatically gain `created_at` and `updated_at` fields, ensuring data consistency and cleaner code.
- **Multi-Tenancy:** Data isolation is enforced in the GraphQL query (`projectsByOrg`) by strictly filtering projects based on the unique `organization__slug`. The `CreateProject` mutation also explicitly requires this slug for context.

### C. Frontend User Experience

- **Drag-and-Drop Kanban:** The tasks are organized using the popular `@hello-pangea/dnd` library, providing a modern, intuitive **Kanban Board** experience.
- **Client-Side Filtering & Sorting (Bonus):** Projects are filtered by search text and status, and sorted by progress and name directly in the React `App.tsx` component, providing an immediate and highly responsive user experience.
