ALTER TABLE public.support_messages
  ADD COLUMN sender_identity text,
  ADD COLUMN avatar_url text;

ALTER TABLE public.support_messages
  ADD CONSTRAINT support_messages_sender_identity_check
  CHECK (sender_identity IS NULL OR sender_identity IN ('founder', 'team'));

COMMENT ON COLUMN public.support_messages.sender_identity IS 'Admin reply identity selected when this message was sent: founder or team.';
COMMENT ON COLUMN public.support_messages.avatar_url IS 'Server-selected avatar snapshot shown with this admin reply.';