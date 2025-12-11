import React, { useState } from "react";
import { useMutation, gql } from "@apollo/client";

const CREATE_PROJECT = gql`
  mutation CreateProject($name: String!, $slug: String!, $desc: String!) {
    createProject(name: $name, organizationSlug: $slug, description: $desc) {
      success
      project {
        id
        name
      }
    }
  }
`;

export default function CreateProjectForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [createProject, { loading }] = useMutation(CREATE_PROJECT, {
    refetchQueries: ["GetOrgData"],
    onCompleted: () => {
      setName("");
      setDescription("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name)
      createProject({
        variables: { name, slug: "test-corp", desc: description },
      });
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 font-bold text-xl shadow-inner">
          +
        </div>
        <h2 className="text-lg font-bold text-slate-800">New Project</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Project Name
          </label>
          <input
            type="text"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Q4 Marketing"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Description
          </label>
          <textarea
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all text-slate-600 placeholder:text-slate-400"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key objectives..."
            rows={3}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-black active:scale-95 transition-all shadow-lg shadow-slate-200 disabled:opacity-70 mt-2"
        >
          {loading ? "Creating..." : "Create Project"}
        </button>
      </form>
    </div>
  );
}
