import CalibrationForm from "@/components/calibrations/calibration-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;
export default async function NewCalibrationPage() {
  await requireContentManager();
  return <CalibrationForm />;
}
