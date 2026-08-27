import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";

import { getThreads, createThread } from "../services/threads.service";
import { useDebounce } from "../hooks/useDebounce";

function ThreadList() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [title, setTitle] = useState("");

  const debouncedSearch = useDebounce(search, 300);

  const queryClient = useQueryClient();

  // GET threads
  const {
    data = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["threads", { search: debouncedSearch, sort }],
    queryFn: ({ queryKey }) => getThreads(queryKey[1]),
    placeholderData: keepPreviousData,
    staleTime: 5000,
  });

  // POST new thread
  const mutation = useMutation({
    mutationFn: createThread,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["threads"],
      });

      setTitle("");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    mutation.mutate({
      title: title.trim(),
    });
  };

  return (
    <div>
      <h2>Threads</h2>

      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search threads..."
      />

      {/* Sort */}
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
      </select>

      {/* Create Thread */}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter thread title"
        />

        <button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating..." : "Create Thread"}
        </button>
      </form>

      {/* Error */}
      {isError && <p>Something went wrong.</p>}

      {/* Loading */}
      {isPending ? (
        <p>Loading...</p>
      ) : (
        <div>
          {data.map((thread) => (
            <div key={thread.id}>
              <h3>{thread.title}</h3>
            </div>
          ))}
        </div>
      )}

      {/* Mutation error */}
      {mutation.isError && (
        <p>Failed to create thread.</p>
      )}
    </div>
  );
}

export default ThreadList;