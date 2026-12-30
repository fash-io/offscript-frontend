import Link from "next/link";
import { industryPeople } from "@/lib/data/people";
import { slugify } from "@/lib/utils/slug";

/** Links to a profile when one exists, so a name is never a dead end. */
export function PersonLink({ name }: { name: string }) {
  const slug = slugify(name);
  return industryPeople.some((person) => slugify(person.name) === slug) ? (
    <Link
      className="font-semibold underline decoration-[#555] underline-offset-4 hover:text-offscript-lime"
      href={`/people/${slug}`}
    >
      {name}
    </Link>
  ) : (
    <span className="font-semibold">{name}</span>
  );
}

export function PeopleLinks({ names }: { names: string[] }) {
  return names.map((name, index) => (
    <span key={name}>
      {index > 0 && ", "}
      <PersonLink name={name} />
    </span>
  ));
}
