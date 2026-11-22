import { getTranslator } from "@/lib/i18n/server";
import { localizeHref } from "@/lib/i18n/shared";
import { redirect } from "next/navigation";

export default async function PreviousInquiryPage() {
  const { locale } = await getTranslator();
  redirect(localizeHref("/rezerwacja", locale));
}
