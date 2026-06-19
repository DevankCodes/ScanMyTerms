import { ReportView } from "@/components/result/report-view";

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReportView id={id} />;
}
