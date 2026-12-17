import {
  Armchair,
  Camera,
  CookingPot,
  Cpu,
  Dumbbell,
  HardHat,
  HeartPulse,
  LandPlot,
  Package,
  type LucideIcon,
  PartyPopper,
  Speaker,
  Tent,
  Tractor,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";
import { CATEGORIES } from "./types";

export const CATEGORY_META: Record<(typeof CATEGORIES)[number], { icon: LucideIcon; blurb: string; photo: string }> = {
  "Event Equipment": { icon: Armchair, blurb: "Chairs, tables, shamiana and stages", photo: "/gear/round-table.jpg" },
  "Decoration & Party": { icon: PartyPopper, blurb: "Stage sofas, fairy lights, bouncy castles and photo booths", photo: "/gear/stage-sofa.jpg" },
  "Catering & Kitchen": { icon: CookingPot, blurb: "Deg pots, chafing dishes, BBQ grills and cool boxes", photo: "/gear/deg-cooking-pot.jpg" },
  "Sound & Lighting": { icon: Speaker, blurb: "PA systems, microphones, stage lights and fog machines", photo: "/gear/moving-head-light.jpg" },
  "Power & Generators": { icon: Zap, blurb: "Generators, IPS, coolers and fans for load-shedding", photo: "/gear/generator-20kva.jpg" },
  "Photography Equipment": { icon: Camera, blurb: "Cameras, lenses, drones, gimbals and studio lights", photo: "/gear/mirrorless-camera.jpg" },
  Electronics: { icon: Cpu, blurb: "Projectors, TVs, laptops and game consoles", photo: "/gear/projector.jpg" },
  "Construction Equipment": { icon: HardHat, blurb: "Excavators, mixers, scaffolding and power tools", photo: "/gear/concrete-mixer.jpg" },
  "Vehicles & Transportation": { icon: Truck, blurb: "Microbuses, pickups and covered vans with drivers", photo: "/gear/pickup-van.jpg" },
  "Agriculture Equipment": { icon: Tractor, blurb: "Power tillers, threshers, pumps and sprayers", photo: "/gear/power-tiller.jpg" },
  "Medical & Care": { icon: HeartPulse, blurb: "Hospital beds, wheelchairs and oxygen for care at home", photo: "/gear/hospital-bed.jpg" },
  "Camping & Outdoor": { icon: Tent, blurb: "Tents, sleeping bags, stoves and trekking packs", photo: "/gear/camping-tent.jpg" },
  "Sports & Fitness": { icon: Dumbbell, blurb: "Cricket and football kits, badminton, table tennis and treadmills", photo: "/gear/cricket-kit.jpg" },
  "Venues & Spaces": { icon: LandPlot, blurb: "Football fields, community halls and rooftops by the day", photo: "/gear/football-field.jpg" },
  "Tools & DIY": { icon: Wrench, blurb: "Tool kits, pressure washers and ladders for home jobs", photo: "/gear/toolbox-kit.jpg" },
};

const FALLBACK = { icon: Package, blurb: "Listed by owners on Ayojon", photo: null };

export function categoryMeta(name: string): { icon: LucideIcon; blurb: string; photo: string | null } {
  return (CATEGORY_META as Record<string, { icon: LucideIcon; blurb: string; photo: string }>)[name] ?? FALLBACK;
}

export function isBuiltInCategory(name: string) {
  return (CATEGORIES as readonly string[]).some((category) => category.toLowerCase() === name.trim().toLowerCase());
}

export function matchesCategory(name: string, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const text = `${name} ${categoryMeta(name).blurb}`.toLowerCase();
  return text.split(/[^a-z0-9]+/).some((word) => word.startsWith(needle)) || (needle.includes(" ") && text.includes(needle));
}
