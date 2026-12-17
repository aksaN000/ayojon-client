import { Armchair, Camera, Cpu, HardHat, type LucideIcon, Speaker, Tractor, Truck, Zap } from "lucide-react";
import type { Category } from "./types";

export const CATEGORY_META: Record<Category, { icon: LucideIcon; blurb: string; photo: string }> = {
  "Event Equipment": { icon: Armchair, blurb: "Chairs, tables, shamiana, stages and catering gear", photo: "/gear/round-table.jpg" },
  "Sound & Lighting": { icon: Speaker, blurb: "PA systems, microphones, stage and fairy lights", photo: "/gear/moving-head-light.jpg" },
  "Power & Generators": { icon: Zap, blurb: "Silent generators, coolers and fans for any load", photo: "/gear/generator-20kva.jpg" },
  "Photography Equipment": { icon: Camera, blurb: "Cameras, drones, gimbals and studio lights", photo: "/gear/mirrorless-camera.jpg" },
  "Construction Equipment": { icon: HardHat, blurb: "Scaffolding, mixers and heavy-duty power tools", photo: "/gear/concrete-mixer.jpg" },
  "Vehicles & Transportation": { icon: Truck, blurb: "Pickups and vans with drivers to move your gear", photo: "/gear/pickup-van.jpg" },
  "Agriculture Equipment": { icon: Tractor, blurb: "Power tillers and irrigation pumps by the day", photo: "/gear/power-tiller.jpg" },
  Electronics: { icon: Cpu, blurb: "Projectors, screens and laptops for events and work", photo: "/gear/projector.jpg" },
};
