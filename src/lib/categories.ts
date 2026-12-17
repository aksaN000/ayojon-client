import {
  Armchair,
  Camera,
  CookingPot,
  Cpu,
  HardHat,
  HeartPulse,
  type LucideIcon,
  PartyPopper,
  Speaker,
  Tent,
  Tractor,
  Truck,
  Zap,
} from "lucide-react";
import type { Category } from "./types";

export const CATEGORY_META: Record<Category, { icon: LucideIcon; blurb: string; photo: string }> = {
  "Event Equipment": { icon: Armchair, blurb: "Chairs, tables, shamiana, stages and stage sofas", photo: "/gear/round-table.jpg" },
  "Decoration & Party": { icon: PartyPopper, blurb: "Flower walls, LED letters, flower stands and photo booths", photo: "/gear/flower-wall.jpg" },
  "Catering & Kitchen": { icon: CookingPot, blurb: "Deg pots, chafing dishes, gas burners and cool boxes", photo: "/gear/deg-cooking-pot.jpg" },
  "Sound & Lighting": { icon: Speaker, blurb: "PA systems, microphones, stage lights and fog", photo: "/gear/moving-head-light.jpg" },
  "Power & Generators": { icon: Zap, blurb: "Generators, IPS, coolers and fans for load-shedding", photo: "/gear/generator-20kva.jpg" },
  "Photography Equipment": { icon: Camera, blurb: "Cameras, lenses, drones, gimbals and studio lights", photo: "/gear/mirrorless-camera.jpg" },
  Electronics: { icon: Cpu, blurb: "Projectors, TVs, laptops and game consoles", photo: "/gear/projector.jpg" },
  "Construction Equipment": { icon: HardHat, blurb: "Excavators, mixers, scaffolding and power tools", photo: "/gear/concrete-mixer.jpg" },
  "Vehicles & Transportation": { icon: Truck, blurb: "Microbuses, pickups and covered vans with drivers", photo: "/gear/pickup-van.jpg" },
  "Agriculture Equipment": { icon: Tractor, blurb: "Power tillers, threshers, pumps and sprayers", photo: "/gear/power-tiller.jpg" },
  "Medical & Care": { icon: HeartPulse, blurb: "Hospital beds, wheelchairs and oxygen for care at home", photo: "/gear/hospital-bed.jpg" },
  "Camping & Outdoor": { icon: Tent, blurb: "Tents, sleeping bags, stoves and trekking packs", photo: "/gear/camping-tent.jpg" },
};
