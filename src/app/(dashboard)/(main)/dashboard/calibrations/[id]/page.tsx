import CalibrationForm from "@/components/calibrations/calibration-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;
export default async function EditCalibrationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <CalibrationForm calibrationId={id} />;
}
