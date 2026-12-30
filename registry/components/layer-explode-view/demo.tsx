import type { CueDemoProps } from "../../schema";
import { Aperture, Frame, ScanLine } from "lucide-react";
import { LayerExplodeView } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  return (
    <div className="w-full max-w-md">
      <LayerExplodeView defaultValue={78} label={zh ? "层间距" : "Layer separation"} layers={[
        { id: "sensor", label: zh ? "感光底层" : "Sensor", preview: <Aperture className="size-5" /> },
        { id: "mask", label: zh ? "遮光框" : "Mask", preview: <Frame className="size-5" /> },
        { id: "scan", label: zh ? "取景标记" : "Reticle", preview: <ScanLine className="size-5" /> },
      ]} />
    </div>
  );
}
