import { AppShell } from "@/components/layout/app-shell";
import { AssistantQuestions } from "@/features/new-booklet/assistant-questions";

export default function AssistantQuestionsPage() {
  return (
    <AppShell activeNavigation="new" crumb="وَسَاق / كراسة جديدة / أسئلة المساعد" title="كراسة جديدة">
      <AssistantQuestions />
    </AppShell>
  );
}
