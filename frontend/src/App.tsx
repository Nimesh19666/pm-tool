import { useState } from "react";
import { useQuery, useMutation, gql } from "@apollo/client";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import type { DropResult } from "@hello-pangea/dnd";
import CreateProjectForm from "./CreateProjectForm";

// --- Types ---
interface Comment {
  id: string;
  content: string;
  authorEmail: string;
}
interface Task {
  id: string;
  title: string;
  status: string;
  comments: Comment[];
}
interface Project {
  id: string;
  name: string;
  description: string;
  organization: { name: string };
  taskCount: number;
  completedTaskCount: number;
  tasks: Task[];
}
interface OrgData {
  projectsByOrg: Project[];
}

// --- GraphQL ---
const GET_ORG_DATA = gql`
  query GetOrgData($slug: String!) {
    projectsByOrg(slug: $slug) {
      id
      name
      description
      organization {
        name
      }
      taskCount
      completedTaskCount
      tasks {
        id
        title
        status
        comments {
          id
          content
          authorEmail
        }
      }
    }
  }
`;

const UPDATE_PROJECT = gql`
  mutation UpdateProject($projectId: ID!, $description: String!) {
    updateProject(projectId: $projectId, description: $description) {
      success
      project {
        id
        description
      }
    }
  }
`;

const CREATE_TASK = gql`
  mutation CreateTask($projectId: ID!, $title: String!) {
    createTask(projectId: $projectId, title: $title) {
      success
      task {
        id
        title
        status
      }
    }
  }
`;

const UPDATE_TASK_STATUS = gql`
  mutation UpdateTaskStatus($taskId: ID!, $status: String!) {
    updateTaskStatus(taskId: $taskId, status: $status) {
      success
      task {
        id
        status
      }
    }
  }
`;

const CREATE_COMMENT = gql`
  mutation CreateComment(
    $taskId: ID!
    $content: String!
    $authorEmail: String!
  ) {
    createComment(
      taskId: $taskId
      content: $content
      authorEmail: $authorEmail
    ) {
      success
      comment {
        id
        content
      }
    }
  }
`;

// --- Components ---

function TaskCard({ task, index }: { task: Task; index: number }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [addComment, { loading }] = useMutation(CREATE_COMMENT, {
    refetchQueries: ["GetOrgData"],
    onCompleted: () => setCommentText(""),
  });

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white p-3 rounded-xl border-2 mb-2 transition-all group ${
            snapshot.isDragging
              ? "shadow-lg border-primary-500 rotate-2 z-50 scale-105"
              : "shadow-sm border-white hover:border-primary-200"
          }`}
          style={{ ...provided.draggableProps.style }}
        >
          <div className="flex justify-between items-start">
            <span
              className={`text-sm font-bold ${
                task.status === "done"
                  ? "text-slate-700/50 line-through"
                  : "text-slate-900"
              }`}
            >
              {task.title}
            </span>
            <button
              onClick={() => setShowComments(!showComments)}
              className="text-info-500 hover:text-primary-600 transition-colors p-1"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </button>
          </div>

          {!showComments && task.comments.length > 0 && (
            <div className="mt-2 text-[10px] text-info-500 font-bold flex items-center gap-1 uppercase tracking-wide">
              <span className="w-2 h-2 bg-secondary-500 rounded-full"></span>
              {task.comments.length} comments
            </div>
          )}

          {showComments && (
            <div className="mt-3 pt-2 border-t-2 border-slate-100 animate-in fade-in slide-in-from-top-1">
              <div className="space-y-2 mb-2 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
                {task.comments.length === 0 && (
                  <p className="text-[10px] text-slate-700 italic">
                    No comments yet.
                  </p>
                )}
                {task.comments.map((c) => (
                  <div
                    key={c.id}
                    className="text-[11px] bg-primary-50 p-2 rounded-lg border border-primary-100"
                  >
                    <span className="font-black text-primary-600 block text-[10px] mb-0.5">
                      {c.authorEmail.split("@")[0]}
                    </span>
                    <span className="text-slate-900 font-medium">
                      {c.content}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-1">
                <input
                  className="flex-1 text-[11px] border-2 border-slate-100 rounded-lg px-2 py-1.5 focus:border-primary-500 outline-none transition-all font-medium text-slate-900"
                  placeholder="Reply..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    commentText &&
                    addComment({
                      variables: {
                        taskId: task.id,
                        content: commentText,
                        authorEmail: "user@test.com",
                      },
                    })
                  }
                />
                <button
                  disabled={loading || !commentText}
                  onClick={() =>
                    addComment({
                      variables: {
                        taskId: task.id,
                        content: commentText,
                        authorEmail: "user@test.com",
                      },
                    })
                  }
                  className="bg-primary-500 text-white text-[10px] font-bold px-3 rounded-lg hover:bg-primary-600 disabled:opacity-50"
                >
                  Post
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}

function KanbanBoard({ project }: { project: Project }) {
  const [updateStatus] = useMutation(UPDATE_TASK_STATUS);

  const columns = {
    todo: project.tasks.filter((t) => t.status !== "done"),
    done: project.tasks.filter((t) => t.status === "done"),
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination, source } = result;

    if (source.droppableId === destination.droppableId) return;

    const newStatus = destination.droppableId === "done" ? "done" : "todo";

    updateStatus({
      variables: {
        taskId: draggableId,
        status: newStatus,
      },
      update: (cache, { data }) => {
        if (data?.updateTaskStatus?.success) {
          cache.modify({
            id: cache.identify({ __typename: "TaskType", id: draggableId }),
            fields: {
              status() {
                return newStatus;
              },
            },
          });
        }
      },
    });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-2 gap-4 mt-6">
        {Object.entries(columns).map(([columnId, tasks]) => (
          <div key={columnId} className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-3 px-1">
              <span
                className={`text-xs font-black uppercase tracking-widest ${
                  columnId === "todo" ? "text-slate-700" : "text-success-500"
                }`}
              >
                {columnId === "todo" ? "To Do" : "Done"}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  columnId === "todo"
                    ? "bg-white text-slate-900"
                    : "bg-success-500 text-white"
                }`}
              >
                {tasks.length}
              </span>
            </div>

            <Droppable droppableId={columnId}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 min-h-[100px] rounded-2xl transition-colors p-2 border-2 ${
                    snapshot.isDraggingOver
                      ? "bg-primary-50 border-primary-200"
                      : "bg-white/50 border-transparent"
                  }`}
                >
                  {tasks.map((task, index) => (
                    <TaskCard key={task.id} task={task} index={index} />
                  ))}
                  {provided.placeholder}
                  {tasks.length === 0 && !snapshot.isDraggingOver && (
                    <div className="h-24 flex items-center justify-center text-slate-700/40 text-xs font-bold uppercase tracking-widest border-2 border-dashed border-slate-200 rounded-xl">
                      Empty
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}

function TaskInput({ projectId }: { projectId: string }) {
  const [title, setTitle] = useState("");
  const [createTask, { loading }] = useMutation(CREATE_TASK, {
    refetchQueries: ["GetOrgData"],
    onCompleted: () => setTitle(""),
  });

  return (
    <div className="mt-6 flex gap-2">
      <input
        className="flex-1 bg-white border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none transition-all placeholder:text-slate-400 text-slate-900"
        placeholder="+ Add a new task..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) =>
          e.key === "Enter" &&
          title &&
          createTask({ variables: { projectId, title } })
        }
      />
      <button
        disabled={loading || !title}
        onClick={() => createTask({ variables: { projectId, title } })}
        className="bg-slate-900 text-white font-bold px-6 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-lg shadow-slate-200"
      >
        Add
      </button>
    </div>
  );
}

function App() {
  const ORG_SLUG = "test-corp";
  const { loading, error, data } = useQuery<OrgData>(GET_ORG_DATA, {
    variables: { slug: ORG_SLUG },
  });
  const [updateProject] = useMutation(UPDATE_PROJECT);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "completed"
  >("all");
  const [sortBy, setSortBy] = useState<"name" | "progress">("name");

  const filteredProjects =
    data?.projectsByOrg
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase());
        const isCompleted =
          p.taskCount > 0 && p.taskCount === p.completedTaskCount;
        const matchesStatus =
          statusFilter === "all"
            ? true
            : statusFilter === "completed"
            ? isCompleted
            : !isCompleted;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "progress") {
          const progA =
            a.taskCount > 0 ? a.completedTaskCount / a.taskCount : 0;
          const progB =
            b.taskCount > 0 ? b.completedTaskCount / b.taskCount : 0;
          return progB - progA;
        }
        return a.name.localeCompare(b.name);
      }) || [];

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-primary-500 font-bold animate-pulse">
        Loading Sorbet...
      </div>
    );
  if (error)
    return (
      <div className="p-10 text-primary-600 bg-primary-50 min-h-screen font-bold">
        Error: {error.message}
      </div>
    );

  return (
    <div className="min-h-screen p-6 lg:p-12 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl shadow-lg shadow-primary-500/30 flex items-center justify-center text-white font-black text-xl">
                W
              </div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900">
                TaskFlow
              </h1>
            </div>
            <p className="text-slate-700 font-medium text-sm">
              Organization:{" "}
              <span className="font-bold text-primary-600">{ORG_SLUG}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-2xl border-2 border-slate-100 shadow-sm">
            <div className="relative group">
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2.5 bg-slate-50 border-transparent rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-primary-500/20 outline-none w-48 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <svg
                className="w-5 h-5 absolute left-3 top-2.5 text-slate-400 group-focus-within:text-primary-500 transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            <div className="h-8 w-0.5 bg-slate-100 mx-1"></div>

            <select
              className="py-2.5 pl-3 pr-8 bg-slate-50 rounded-xl text-sm text-slate-700 font-bold border-transparent focus:ring-4 focus:ring-primary-500/20 outline-none cursor-pointer hover:bg-slate-100"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "all" | "active" | "completed"
                )
              }
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>

            <select
              className="py-2.5 pl-3 pr-8 bg-slate-50 rounded-xl text-sm text-slate-700 font-bold border-transparent focus:ring-4 focus:ring-primary-500/20 outline-none cursor-pointer hover:bg-slate-100"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "name" | "progress")}
            >
              <option value="name">Sort: Name</option>
              <option value="progress">Sort: Progress</option>
            </select>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 sticky top-8">
            <CreateProjectForm />
          </div>

          <div className="lg:col-span-8 space-y-8">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-white p-8 hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-300 group"
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="flex-1 pr-6">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
                      {project.name}
                    </h2>
                    {editingId === project.id ? (
                      <textarea
                        className="w-full p-3 border-2 border-primary-200 rounded-xl text-sm font-medium focus:border-primary-500 outline-none bg-primary-50/50 text-slate-900"
                        defaultValue={project.description}
                        autoFocus
                        onBlur={(e) => {
                          updateProject({
                            variables: {
                              projectId: project.id,
                              description: e.target.value,
                            },
                          });
                          setEditingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            updateProject({
                              variables: {
                                projectId: project.id,
                                description: e.currentTarget.value,
                              },
                            });
                            setEditingId(null);
                          }
                        }}
                      />
                    ) : (
                      <p
                        onClick={() => setEditingId(project.id)}
                        className="text-slate-500 font-medium text-sm cursor-pointer hover:text-primary-600 transition-colors inline-block border-b border-dashed border-slate-300 hover:border-primary-500 pb-0.5"
                      >
                        {project.description || "Add a description..."}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <div className="text-4xl font-black text-slate-900 tracking-tighter">
                      {project.taskCount > 0
                        ? Math.round(
                            (project.completedTaskCount / project.taskCount) *
                              100
                          )
                        : 0}
                      <span className="text-2xl text-slate-300">%</span>
                    </div>
                  </div>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-3 mb-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-primary-500 via-primary-500 to-secondary-500 h-3 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(239,71,111,0.5)]"
                    style={{
                      width: `${
                        project.taskCount > 0
                          ? (project.completedTaskCount / project.taskCount) *
                            100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
                <div className="text-right text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">
                  Completion Rate
                </div>

                <KanbanBoard project={project} />
                <TaskInput projectId={project.id} />
              </div>
            ))}

            {filteredProjects.length === 0 && (
              <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div className="text-5xl mb-6 opacity-50">🍉</div>
                <h3 className="text-xl font-black text-slate-900">
                  No projects found
                </h3>
                <p className="text-slate-500 font-medium mt-2">
                  Adjust your filters or create a new project.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
