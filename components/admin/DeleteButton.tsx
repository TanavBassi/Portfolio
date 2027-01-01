"use client";

/** Submits its form after asking, because a deleted message can't be brought back. */
export default function DeleteButton() {
  return (
    <button
      type="submit"
      onClick={(e) => !confirm("Delete this message for good?") && e.preventDefault()}
      className="text-xs text-white/60 hover:text-red-400 transition-colors"
    >
      Delete
    </button>
  );
}
