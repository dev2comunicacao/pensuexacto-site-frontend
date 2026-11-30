import CalibrationList from "@/components/calibrations/calibration-list";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;
export default async function CalibrationsPage() {
  await connection();
  await requireContentManager();
  return <CalibrationList />;
}
