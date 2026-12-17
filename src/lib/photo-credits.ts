import credits from "@/data/photo-credits.json";
import { imageSrc } from "./images";

export type PhotoCredit = {
  path: string;
  subject: string;
  author: string;
  licence: string;
  licenceUrl: string | null;
  source: string;
};

export const PHOTO_CREDITS = credits as PhotoCredit[];

export function creditFor(url: string) {
  const path = imageSrc(url);
  return PHOTO_CREDITS.find((credit) => credit.path === path) ?? null;
}
