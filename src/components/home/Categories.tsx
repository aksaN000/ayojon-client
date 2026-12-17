import { apiFetch } from "@/lib/api";
import type { CategoryStat } from "@/lib/types";
import CategoryGrid from "./CategoryGrid";

export default async function Categories() {
  const all = await apiFetch<CategoryStat[]>("/equipment/categories").catch(() => []);
  const categories = all.filter((category) => category.count > 0);

  return (
    <section className="mx-auto max-w-7xl 2xl:max-w-[88rem] 3xl:max-w-[104rem] px-4 pt-28 sm:px-6">
      <CategoryGrid
        categories={categories}
        description={`${categories.length} categories, from wedding chairs and generators to excavators, hospital beds, cricket kits and football fields. Owners can add new ones too.`}
      />
    </section>
  );
}
