import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export type CastCredit = {
  name: string;
  character: string;
  /** A real portrait, when one is available. */
  portrait?: string;
};

const castRows: Record<string, string> = {
  nosferatu: "Max Schreck:Count Orlok|Gustav von Wangenheim:Hutter|Greta Schröder:Ellen|Alexander Granach:Knock",
  metropolis: "Brigitte Helm:Maria|Alfred Abel:Joh Fredersen|Gustav Fröhlich:Freder|Rudolf Klein-Rogge:Rotwang|Fritz Rasp:The Thin Man",
  "a-trip-to-the-moon": "Georges Méliès:Professor Barbenfouillis|Bleuette Bernon:Phoebe, the Moon Maiden",
  "the-general": "Buster Keaton:Johnnie Gray|Marion Mack:Annabelle Lee|Glen Cavender:Captain Anderson|Jim Farley:General Thatcher",
  "night-of-the-living-dead": "Duane Jones:Ben|Judith O’Dea:Barbra|Karl Hardman:Harry Cooper|Marilyn Eastman:Helen Cooper|Keith Wayne:Tom",
  "the-cabinet-of-dr-caligari": "Werner Krauss:Dr. Caligari|Conrad Veidt:Cesare|Friedrich Fehér:Francis|Lil Dagover:Jane",
  "the-phantom-of-the-opera": "Lon Chaney:Erik, the Phantom|Mary Philbin:Christine Daaé|Norman Kerry:Raoul de Chagny",
  "the-kid": "Charlie Chaplin:The Tramp|Jackie Coogan:The Kid|Edna Purviance:The Mother",
  "battleship-potemkin": "Aleksandr Antonov:Vakulinchuk|Vladimir Barsky:Captain Golikov|Grigori Aleksandrov:Chief Officer Giliarovsky",
  "safety-last": "Harold Lloyd:The Boy|Mildred Davis:The Girl|Bill Strother:The Pal",
  "sherlock-jr": "Buster Keaton:The Projectionist|Kathryn McGuire:The Girl|Joe Keaton:The Girl’s Father|Ward Crane:The Rival",
  "nanook-of-the-north": "Allakariallak:Nanook|Alice Nuvalinga:Nyla",
  faust: "Gösta Ekman:Faust|Emil Jannings:Mephisto|Camilla Horn:Gretchen",
  "the-gold-rush": "Charlie Chaplin:The Lone Prospector|Mack Swain:Big Jim McKay|Georgia Hale:Georgia|Tom Murray:Black Larsen",
  "the-passion-of-joan-of-arc": "Maria Falconetti:Joan of Arc|Eugène Silvain:Bishop Cauchon|Maurice Schutz:Nicolas Loyseleur|Antonin Artaud:Jean Massieu",
  haxan: "Maren Pedersen:The Witch|Benjamin Christensen:The Devil|Clara Pontoppidan:Sister Cecilia",
  "carnival-of-souls": "Candace Hilligoss:Mary Henry|Frances Feist:Landlady|Sidney Berger:John Linden",
  "his-girl-friday": "Cary Grant:Walter Burns|Rosalind Russell:Hildy Johnson|Ralph Bellamy:Bruce Baldwin",
  detour: "Tom Neal:Al Roberts|Ann Savage:Vera|Claudia Drake:Sue Harvey",
  "d-o-a": "Edmond O’Brien:Frank Bigelow|Pamela Britton:Paula Gibson|Luther Adler:Majak",
  "the-little-shop-of-horrors": "Jonathan Haze:Seymour Krelboined|Jackie Joseph:Audrey Fulquard|Mel Welles:Gravis Mushnick",
  charade: "Audrey Hepburn:Regina Lampert|Cary Grant:Peter Joshua|Walter Matthau:Hamilton Bartholomew",
  "the-last-man-on-earth": "Vincent Price:Dr. Robert Morgan|Franca Bettoia:Ruth|Emma Danieli:Virginia",
  "plan-9-from-outer-space": "Gregory Walcott:Jeff Trent|Mona McKinnon:Paula Trent|Tor Johnson:Inspector Clay",
};

export function getFilmCast(title: Title): CastCredit[] {
  return (castRows[slugify(title.name)] ?? "")
    .split("|")
    .filter(Boolean)
    .map((credit) => {
      const [name, character] = credit.split(":");
      return { name, character };
    });
}
