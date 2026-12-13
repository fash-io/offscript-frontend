import { filmCollections } from "@/lib/data/community";
import { editorialCollections } from "@/lib/data/editorial";

export const allCollections = [...editorialCollections, ...filmCollections];
