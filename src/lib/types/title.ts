export type TitleKind = "Film" | "Series";
export type TitleShape = "p" | "l";

export type Title = {
  name: string;
  kind: TitleKind;
  year: number;
  hue: number;
  shape: TitleShape;
  synopsis: string;
  director: string;
  runtime: number;
  country?: string;
  language?: string;
  wikiTitle: string;
};
