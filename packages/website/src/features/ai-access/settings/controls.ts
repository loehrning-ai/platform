import { SITE_BUTTON, SITE_BUTTON_QUIET } from "@/components/site/classes";

/** The form controls that the key form, the chat and the two lists share. */
const DISABLED =
  "disabled:cursor-not-allowed disabled:border-track disabled:bg-track disabled:text-muted-foreground";

export const KI_BUTTON = `${SITE_BUTTON_QUIET} ${DISABLED}`;

/** The one main action of a form. */
export const KI_BUTTON_MAIN = `${SITE_BUTTON} ${DISABLED}`;

export const KI_LABEL = "block text-[1.0625rem] font-bold";

export const KI_INPUT =
  "mt-2 min-h-12 w-full min-w-0 rounded-md border border-foreground bg-background px-3.5 py-2.5 text-[1.0625rem] outline-none placeholder:text-muted-foreground focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:border-track disabled:bg-card-hover";

export const KI_TEXT =
  "max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground";

/** An error or a confirmation: bold, so it stands out without a colour. */
export const KI_MESSAGE =
  "max-w-[62ch] text-[1.0625rem] font-bold leading-relaxed";
