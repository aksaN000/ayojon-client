import { Armchair, Camera, Cpu, HardHat, type LucideIcon, Speaker, Tractor, Truck, Zap } from "lucide-react";
import type { Category } from "./types";

export const CATEGORY_META: Record<Category, { icon: LucideIcon; blurb: string; tint: string; photo: string }> = {
  "Event Equipment": { icon: Armchair, blurb: "Chairs, tables, shamiana, stages and catering gear", tint: "bg-[#fcefd2] text-[#8a5a00] dark:bg-[#2a2310] dark:text-[#f6c95e]", photo: "/equipment/round-table.jpg" },
  "Sound & Lighting": { icon: Speaker, blurb: "PA systems, microphones, stage and fairy lights", tint: "bg-[#f9e1e8] text-[#8e1f3f] dark:bg-[#2b1219] dark:text-[#e98ea8]", photo: "/equipment/moving-head-light.jpg" },
  "Power & Generators": { icon: Zap, blurb: "Silent generators, coolers and fans for any load", tint: "bg-[#e1f1ec] text-[#1f7a5a] dark:bg-[#0f2620] dark:text-[#6fd3b8]", photo: "/equipment/generator-20kva.jpg" },
  "Photography Equipment": { icon: Camera, blurb: "Cameras, drones, gimbals and studio lights", tint: "bg-[#e4eeed] text-[#0f4c57] dark:bg-[#152a2e] dark:text-[#7fd3dc]", photo: "/equipment/mirrorless-camera.jpg" },
  "Construction Equipment": { icon: HardHat, blurb: "Scaffolding, mixers and heavy-duty power tools", tint: "bg-[#f3ebe1] text-[#7a4a1d] dark:bg-[#271c12] dark:text-[#e3b07a]", photo: "/equipment/concrete-mixer.jpg" },
  "Vehicles & Transportation": { icon: Truck, blurb: "Pickups and vans with drivers to move your gear", tint: "bg-[#e6ebf5] text-[#2f4b85] dark:bg-[#141b2b] dark:text-[#93acdf]", photo: "/equipment/pickup-van.jpg" },
  "Agriculture Equipment": { icon: Tractor, blurb: "Power tillers and irrigation pumps by the day", tint: "bg-[#ebf2df] text-[#4f6e17] dark:bg-[#1b2410] dark:text-[#b4d57a]", photo: "/equipment/power-tiller.jpg" },
  Electronics: { icon: Cpu, blurb: "Projectors, screens and laptops for events and work", tint: "bg-[#eee6f4] text-[#5c3483] dark:bg-[#1f1529] dark:text-[#c4a3e3]", photo: "/equipment/projector.jpg" },
};
