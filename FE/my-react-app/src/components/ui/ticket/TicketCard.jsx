import { ChevronRight, User, Clock, MessageSquare } from "lucide-react";
import Badge from "../Badge";
import TicketImageStrip from "./TicketImageStrip";

export default function TicketCard({
  ticket,
  statusConfig,
  roleConfig,
  senderName,
  onOpen,
}) {
  return (
    <div
      onClick={() => onOpen(ticket)}
      className="group relative cursor-pointer rounded-md border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-neutral-300 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-600"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <Badge variant={statusConfig.variant} dot size="xs">
          {statusConfig.label}
        </Badge>
        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 transition-colors">
          <span>Xem & phản hồi</span>
          <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>

      <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white">
        {ticket.title}
      </h3>
      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
        {ticket.description}
      </p>

      <TicketImageStrip images={ticket.images} />

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1">
          <User className="h-3 w-3" />
          <span className="font-medium text-slate-700 dark:text-neutral-300">
            {senderName}
          </span>
          <span
            className={`ml-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${roleConfig.cls}`}
          >
            {roleConfig.label}
          </span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {new Date(ticket.createdAt).toLocaleString("vi-VN")}
        </span>
        {ticket.replyCount > 0 && (
          <span className="inline-flex items-center gap-1 text-[#61afef] font-medium">
            <MessageSquare className="h-3 w-3" />
            {ticket.replyCount} phản hồi
          </span>
        )}
      </div>
    </div>
  );
}
