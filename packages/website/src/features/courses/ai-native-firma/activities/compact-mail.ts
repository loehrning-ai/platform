import type { Mail } from "../data/mails";

/** Without its empty lines a mail fits on the screen together with the draft. */
export const compactMail = (mail: Mail): Mail => ({ ...mail, body: mail.body.replace(/\n{2,}/g, "\n") });
