
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Tags,
  X,
  Search,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";

import { useAuthStore } from "@/store/auth.store";
import type { UserTopic } from "@/types/userTopic.types";

import {
  getUserTopics,
  createUserTopic,
  updateUserTopic,
  updateUserTopicStatus,
  deleteUserTopic,
} from "@/services/userTopic.service";

const PAGE_BACKGROUND = "bg-[#F7F5F0]";
const CARD = "rounded-xl border border-[#E2E1D9] bg-white";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#14243A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243B59] disabled:cursor-not-allowed disabled:opacity-50";

const SECONDARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-4 py-2.5 text-sm font-medium text-[#596575] transition hover:text-[#C62828] disabled:cursor-not-allowed disabled:opacity-50";

const FIELD =
  "w-full rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 text-sm text-[#14243A] outline-none transition placeholder:text-[#A0A6AE] focus:border-[#14243A]";

const FIELD_LABEL =
  "mb-1.5 block text-xs font-medium text-[#737B87]";

export default function MyTopicsPage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const [topics, setTopics] = useState<UserTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [searchValue, setSearchValue] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] =
    useState<UserTopic | null>(null);

  const [topicName, setTopicName] = useState("");
  const [keywords, setKeywords] = useState("");

  const fetchTopics = useCallback(async () => {
    if (!accessToken) return;

    setIsLoading(true);
    setError("");

    try {
      const data = await getUserTopics(accessToken);
      setTopics(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your topics."
      );
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (isInitialized && accessToken) {
      void fetchTopics();
    } else if (isInitialized && !accessToken) {
      setIsLoading(false);
    }
  }, [isInitialized, accessToken, fetchTopics]);

  const resetForm = () => {
    setTopicName("");
    setKeywords("");
    setEditingTopic(null);
    setError("");
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (topic: UserTopic) => {
    setEditingTopic(topic);
    setTopicName(topic.topic);
    setKeywords(topic.keywords.join(", "));
    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!accessToken) {
      setError(
        "Your session has expired. Please log in again."
      );
      return;
    }

    const cleanedKeywords = [
      ...new Set(
        keywords
          .split(",")
          .map((keyword) => keyword.trim())
          .filter(Boolean)
      ),
    ];

    if (!topicName.trim()) {
      setError("Please enter a topic name.");
      return;
    }

    if (cleanedKeywords.length === 0) {
      setError("Please add at least one keyword.");
      return;
    }

    if (cleanedKeywords.length > 15) {
      setError("You can add a maximum of 15 keywords.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      if (editingTopic) {
        await updateUserTopic(
          accessToken,
          editingTopic._id,
          {
            topic: topicName.trim(),
            keywords: cleanedKeywords,
          }
        );
      } else {
        await createUserTopic(accessToken, {
          topic: topicName.trim(),
          keywords: cleanedKeywords,
        });
      }

      setIsModalOpen(false);
      resetForm();

      await fetchTopics();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save this topic."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (topic: UserTopic) => {
    if (!accessToken) return;

    setError("");

    try {
      await updateUserTopicStatus(
        accessToken,
        topic._id,
        {
          isActive: !topic.isActive,
        }
      );

      await fetchTopics();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update topic status."
      );
    }
  };

  const handleDelete = async (topic: UserTopic) => {
    if (!accessToken) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${topic.topic}"?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteUserTopic(accessToken, topic._id);

      setTopics((current) =>
        current.filter((item) => item._id !== topic._id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this topic."
      );
    }
  };

  const filteredTopics = topics.filter((topic) => {
    const query = searchValue.toLowerCase();

    return (
      topic.topic.toLowerCase().includes(query) ||
      topic.keywords.some((keyword) =>
        keyword.toLowerCase().includes(query)
      )
    );
  });

  const activeCount = topics.filter(
    (topic) => topic.isActive
  ).length;

  if (!isInitialized || isLoading) {
    return (
      <main
        className={`flex min-h-screen items-center justify-center ${PAGE_BACKGROUND}`}
      >
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#C62828] border-t-transparent" />

          <p className="mt-4 text-sm text-[#737B87]">
            Loading your topics...
          </p>
        </div>
      </main>
    );
  }

  if (!accessToken) {
    return (
      <main
        className={`flex min-h-screen items-center justify-center px-4 ${PAGE_BACKGROUND}`}
      >
        <div className={`${CARD} w-full max-w-lg p-8 text-center`}>
          <p className="font-serif text-lg font-bold text-[#14243A]">
            Your session is unavailable.
          </p>

          <p className="mt-2 text-sm text-[#737B87]">
            Please sign in again to manage your topics.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`min-h-screen w-full px-4 py-8 text-[#14243A] sm:px-6 lg:px-8 ${PAGE_BACKGROUND}`}
      style={{ backgroundColor: "#F7F5F0" }}
    >
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#737B87]">
              Personalization
            </p>

            <h1 className="mt-1 font-serif text-3xl font-bold text-[#14243A] sm:text-4xl">
              My Topics
              <span className="text-[#C62828]">.</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#737B87]">
              Choose the subjects you care about. Your AI news
              agent monitors these interests and finds relevant
              stories for you.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className={PRIMARY_BUTTON}
          >
            <Plus size={17} />
            Add Topic
          </button>
        </section>

        {/* Summary cards */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SummaryCard
            label="Total topics"
            value={topics.length}
          />

          <SummaryCard
            label="Active topics"
            value={activeCount}
          />

          <SummaryCard
            label="Paused topics"
            value={topics.length - activeCount}
          />
        </section>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Topics section */}
        <section className={`${CARD} p-5 sm:p-6`}>
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <SectionTitle
              icon={Tags}
              title="Your Interests"
              description="Manage the topics your agent follows."
            />

            <div className="flex items-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 transition focus-within:border-[#14243A]">
              <Search
                size={16}
                className="text-[#9299A3]"
              />

              <input
                type="search"
                value={searchValue}
                onChange={(event) =>
                  setSearchValue(event.target.value)
                }
                placeholder="Search topics..."
                aria-label="Search topics"
                className="w-full bg-transparent text-sm text-[#14243A] outline-none placeholder:text-[#A0A6AE] sm:w-52"
              />
            </div>
          </div>

          {topics.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No topics added yet"
              text="Start by adding subjects you're interested in. Your news agent can then find stories related to them."
            >
              <button
                type="button"
                onClick={openCreateModal}
                className={`${PRIMARY_BUTTON} mt-5`}
              >
                <Plus size={16} />
                Add your first topic
              </button>
            </EmptyState>
          ) : filteredTopics.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching topics"
              text="Try a different topic name or keyword."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredTopics.map((topic) => (
                <article
                  key={topic._id}
                  className="rounded-xl border border-[#E2E1D9] bg-[#F7F5F0] p-5 transition hover:border-[#C9C6BB] hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-serif text-lg font-bold leading-snug text-[#14243A]">
                        {topic.topic}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#737B87]">
                        {topic.isActive ? (
                          <>
                            <LiveDot />
                            Monitoring
                          </>
                        ) : (
                          "Paused"
                        )}
                      </p>
                    </div>

                    <Switch
                      checked={topic.isActive}
                      onChange={() =>
                        void handleToggleStatus(topic)
                      }
                      name={
                        topic.isActive
                          ? `Pause monitoring ${topic.topic}`
                          : `Activate ${topic.topic}`
                      }
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {topic.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded-md border border-[#E2E1D9] bg-white px-2 py-1 text-xs text-[#596575]"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E2E1D9] pt-3">
                    <p className="text-xs text-[#737B87]">
                      {topic.keywords.length}{" "}
                      {topic.keywords.length === 1
                        ? "keyword"
                        : "keywords"}
                    </p>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(topic)}
                        aria-label={`Edit ${topic.topic}`}
                        className="rounded-lg p-2 text-[#737B87] transition hover:bg-white hover:text-[#14243A]"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDelete(topic)}
                        aria-label={`Delete ${topic.topic}`}
                        className="rounded-lg p-2 text-[#737B87] transition hover:bg-white hover:text-[#C62828]"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Create / Edit modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#14243A]/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="topic-modal-title"
            className={`${CARD} w-full max-w-lg p-6 shadow-xl`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="topic-modal-title"
                  className="font-serif text-2xl font-bold text-[#14243A]"
                >
                  {editingTopic ? "Edit Topic" : "Add a Topic"}
                </h2>

                <p className="mt-1 text-sm text-[#737B87]">
                  Define an interest for your news agent to monitor.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-[#737B87] transition hover:bg-[#F7F5F0] hover:text-[#14243A]"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="topic-name"
                  className={FIELD_LABEL}
                >
                  Topic name
                </label>

                <input
                  id="topic-name"
                  value={topicName}
                  onChange={(event) =>
                    setTopicName(event.target.value)
                  }
                  placeholder="e.g. Artificial Intelligence"
                  maxLength={100}
                  required
                  className={FIELD}
                />
              </div>

              <div>
                <label
                  htmlFor="topic-keywords"
                  className={FIELD_LABEL}
                >
                  Keywords
                </label>

                <textarea
                  id="topic-keywords"
                  value={keywords}
                  onChange={(event) =>
                    setKeywords(event.target.value)
                  }
                  placeholder="OpenAI, LLM, machine learning, AI agents"
                  rows={4}
                  required
                  className={`${FIELD} resize-none`}
                />

                <p className="mt-2 text-xs text-[#737B87]">
                  Separate keywords with commas. Maximum 15 keywords.
                </p>
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#C62828]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#E2E1D9] pt-4">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={closeModal}
                  className={SECONDARY_BUTTON}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className={PRIMARY_BUTTON}
                >
                  {isSaving && (
                    <RefreshCw
                      size={15}
                      className="animate-spin"
                    />
                  )}

                  {isSaving
                    ? "Saving..."
                    : editingTopic
                      ? "Save changes"
                      : "Create topic"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className={`${CARD} p-4 sm:p-5`}>
      <p className="text-xs text-[#737B87]">
        {label}
      </p>

      <p className="mt-1 font-serif text-2xl font-bold text-[#14243A]">
        {value}
      </p>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon
          size={19}
          className="text-[#C62828]"
        />

        <h2 className="font-serif text-xl font-bold text-[#14243A]">
          {title}
        </h2>
      </div>

      <p className="mt-1 text-sm text-[#737B87]">
        {description}
      </p>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-55 flex-col items-center justify-center rounded-lg border border-dashed border-[#D5D8DE] bg-[#FAFAF8] p-6 text-center">
      <Icon
        size={32}
        className="text-[#9299A3]"
      />

      <h3 className="mt-4 font-serif text-lg font-bold text-[#14243A]">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-[#737B87]">
        {text}
      </p>

      {children}
    </div>
  );
}

function LiveDot() {
  return (
    <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#C62828]" />
  );
}

function Switch({
  checked,
  onChange,
  name,
}: {
  checked: boolean;
  onChange: () => void;
  name: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={name}
      onClick={onChange}
      className={`relative h-6 w-10 shrink-0 rounded-full transition ${
        checked ? "bg-[#14243A]" : "bg-[#D5D8DE]"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-4" : ""
        }`}
      />
    </button>
  );
}
