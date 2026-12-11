export type Href = `https://${string}` | `/${string}` | `#${string}`;

export type Hex = `#${string}`;

export type Weeks = readonly number[];

export type IsoDate = `${number}-${number}-${number}`;

export type BlogTopic = "Engineering" | "Guides" | "Personal";

export type BlogPost = {
  slug: string;
  file: string;
  title: string;
  summary: string;
  publishedAt: IsoDate;
  updatedAt?: IsoDate;
  tags: readonly string[];
  topic: BlogTopic;
  readMinutes: number;
  source: string;
};

export type ToolCategory = "text" | "geo" | "media";

export type LemmerWeather = {
  code: number;
  temperature: number;
  windSpeed: number;
  windGust: number;
  windDirection: number;
  cloudCover: number;
  rain: number;
  snowfall: number;
  snowDepth: number;
  visibility: number;
  frozen: boolean;
};
