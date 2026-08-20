import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

async function markRead(formData: FormData) {
  "use server";
  const id = formData.get("id");
  if (typeof id !== "string") return;
  await prisma.contactMessage.update({ where: { id }, data: { read: true } });
  revalidatePath("/admin/messages");
}

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Messages</h1>

      {messages.length === 0 && (
        <p className="text-sm text-white/40">No messages yet — they&apos;ll show up here.</p>
      )}

      <div className="flex flex-col gap-3 max-w-2xl">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl border p-4 flex flex-col gap-2 ${
              msg.read ? "border-white/10 bg-white/5" : "border-blue-500/40 bg-blue-500/5"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-white">{msg.name}</span>
                <span className="text-xs text-white/40 ml-2">{msg.email}</span>
              </div>
              <span className="text-xs text-white/30">
                {msg.createdAt.toISOString().slice(0, 10)}
              </span>
            </div>
            <p className="text-sm text-white/70">{msg.message}</p>
            {!msg.read && (
              <form action={markRead} className="self-start">
                <input type="hidden" name="id" value={msg.id} />
                <button type="submit" className="text-xs text-teal-400 hover:underline">
                  Mark as read
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
