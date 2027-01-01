import { revalidatePath } from "next/cache";
import DeleteButton from "@/components/admin/DeleteButton";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function markRead(formData: FormData) {
  "use server";
  if (!(await auth())) return;
  const id = formData.get("id");
  if (typeof id !== "string") return;
  await prisma.contactMessage.update({ where: { id }, data: { read: true } });
  revalidatePath("/admin/messages");
}

async function remove(formData: FormData) {
  "use server";
  if (!(await auth())) return;
  const id = formData.get("id");
  if (typeof id !== "string") return;
  await prisma.contactMessage.deleteMany({ where: { id } });
  revalidatePath("/admin/messages");
}

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-bold text-white">Messages</h1>

      {messages.length === 0 && (
        <p className="text-sm text-white/60">No messages yet — they&apos;ll show up here.</p>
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
                <a href={`mailto:${msg.email}`} className="text-xs text-teal-400 hover:underline ml-2">{msg.email}</a>
              </div>
              <span className="text-xs text-white/50">
                {msg.createdAt.toISOString().slice(0, 10)}
              </span>
            </div>
            <p className="text-sm text-white/80 whitespace-pre-wrap break-words">{msg.message}</p>
            <div className="flex gap-5">
            {!msg.read && (
              <form action={markRead} className="self-start">
                <input type="hidden" name="id" value={msg.id} />
                <button type="submit" className="text-xs text-teal-400 hover:underline">
                  Mark as read
                </button>
              </form>
            )}
            <form action={remove}>
              <input type="hidden" name="id" value={msg.id} />
              <DeleteButton />
            </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
