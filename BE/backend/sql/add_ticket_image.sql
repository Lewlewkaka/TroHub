BEGIN;

CREATE TABLE IF NOT EXISTS public."TicketImage" (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    "ticketId" uuid NOT NULL,
    "replyId" uuid,
    url text NOT NULL,
    "uploadedBy" uuid,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "TicketImage_pkey" PRIMARY KEY (id),
    CONSTRAINT "TicketImage_ticketId_fkey" FOREIGN KEY ("ticketId")
        REFERENCES public."Ticket"(id) ON DELETE CASCADE,
    CONSTRAINT "TicketImage_replyId_fkey" FOREIGN KEY ("replyId")
        REFERENCES public."TicketReply"(id) ON DELETE CASCADE,
    CONSTRAINT "TicketImage_uploadedBy_fkey" FOREIGN KEY ("uploadedBy")
        REFERENCES public."User"(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "TicketImage_ticketId_idx"
    ON public."TicketImage" USING btree ("ticketId");

CREATE INDEX IF NOT EXISTS "TicketImage_replyId_idx"
    ON public."TicketImage" USING btree ("replyId");

COMMIT;
