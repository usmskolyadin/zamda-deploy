"use client"

import { useState, useEffect } from "react";
import { apiFetchAuth } from "@/src/shared/api/auth.client";
import { FaSearch, FaCheckCircle, FaRegCircle } from "react-icons/fa";

interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  avatar?: string;
  city?: string;
  is_active?: boolean;
  is_staff?: boolean;
}

interface UserSelectorProps {
  selectedUsers: number[];
  onSelectionChange: (users: number[]) => void;
}

export default function UserSelector({ selectedUsers, onSelectionChange }: UserSelectorProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(50);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUsers = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const recipients: User[] = [];
        for (let page = 1; ; page++) {
          const response = await apiFetchAuth<{ results: User[]; next: string | null }>(
            `/api/users/?page=${page}`,
            { signal: controller.signal },
          );
          recipients.push(...response.results.filter(user => user.email.trim()));
          if (!response.next) break;
        }
        if (!controller.signal.aborted) setUsers(recipients);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void fetchUsers();
    return () => controller.abort();
  }, [attempt]);

  const query = searchTerm.trim().toLowerCase();
  const filteredUsers = users.filter(user =>
    [user.email, user.full_name, user.first_name, user.last_name, user.username]
      .some(value => value?.toLowerCase().includes(query))
  );
  const selectedIds = new Set(selectedUsers);
  const allMatchingSelected = filteredUsers.length > 0 &&
    filteredUsers.every(user => selectedIds.has(user.id));

  const toggleUser = (userId: number) => {
    const newSelection = selectedIds.has(userId)
      ? selectedUsers.filter(id => id !== userId)
      : [...selectedUsers, userId];
    onSelectionChange(newSelection);
  };

  const toggleSelectAll = () => {
    const matchingIds = new Set(filteredUsers.map(user => user.id));
    if (allMatchingSelected) {
      onSelectionChange(selectedUsers.filter(id => !matchingIds.has(id)));
    } else {
      onSelectionChange([...new Set([...selectedUsers, ...matchingIds])]);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading users...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <p role="alert" className="p-4 text-gray-700">
        Could not load recipients.{" "}
        <button type="button" className="underline" onClick={() => setAttempt(value => value + 1)}>
          Try again
        </button>
      </p>
    );
  }

  return (
    <div className="border border-gray-200 rounded-3xl overflow-hidden">
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search users by email or name..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 text-black rounded-3xl focus:outline-none focus:border-black"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setVisibleCount(50);
            }}
          />
        </div>
      </div>

      <div className="max-h-[300px] overflow-y-auto">
        <div className="p-3 bg-gray-100 border-b border-gray-200 flex items-center">
          <button
            type="button"
            onClick={toggleSelectAll}
            disabled={!filteredUsers.length}
            className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black"
          >
            {allMatchingSelected ? <FaCheckCircle className="text-black" /> : <FaRegCircle />}
            <span>{allMatchingSelected ? "Deselect" : "Select"} {query ? "All Matches" : "All"} ({filteredUsers.length})</span>
          </button>
          {selectedUsers.length > 0 && (
            <span className="ml-auto text-sm text-gray-500">
              {selectedUsers.length} selected
            </span>
          )}
        </div>

{filteredUsers.slice(0, visibleCount).map(user => (
  <div
    key={user.id}
    className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer flex items-center gap-3"
    onClick={() => toggleUser(user.id)}
  >
    {/* чекбокс */}
    {selectedIds.has(user.id) ? (
      <FaCheckCircle className="text-black flex-shrink-0" />
    ) : (
      <FaRegCircle className="text-gray-400 flex-shrink-0" />
    )}

    {/* аватар */}
    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
      {user.avatar ? (
        <img src={user.avatar} alt="" className="w-full h-full object-cover" />
      ) : null}
    </div>

    {/* инфа */}
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <p className="font-medium text-gray-900 truncate">
          {user.full_name || `${user.first_name || ""} ${user.last_name || ""}` || "No name"}
        </p>

        {user.is_staff && (
          <span className="text-xs bg-black text-white px-2 py-0.5 rounded-full">
            Admin
          </span>
        )}
      </div>

      <p className="text-sm text-gray-500 truncate">
        @{user.username}
      </p>

      <p className="text-xs text-gray-400 truncate">
        {user.email}
      </p>

      {user.city && (
        <p className="text-xs text-gray-400 truncate">
          📍 {user.city}
        </p>
      )}
    </div>

    {/* статус */}
    <div className="flex flex-col items-end text-xs">
      <span className={user.is_active ? "text-green-600" : "text-red-500"}>
        {user.is_active ? "Active" : "Disabled"}
      </span>
    </div>
  </div>
))}

        {visibleCount < filteredUsers.length && (
          <button type="button" className="w-full p-3 text-sm text-black underline" onClick={() => setVisibleCount(count => count + 50)}>
            Show more users ({visibleCount} of {filteredUsers.length} shown)
          </button>
        )}
        {filteredUsers.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No users found matching your search
          </div>
        )}
      </div>
    </div>
  );
}
