import {
  BookOpenIcon,
  CodeIcon,
  FileIcon,
  FileTextIcon,
  Gamepad2Icon,
  GraduationCapIcon,
  LanguagesIcon,
  MusicIcon,
  NewspaperIcon,
  PodcastIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react";

// Mesmas chaves de server/src/lib/type-icons.ts
export const TYPE_ICONS = {
  course: { icon: GraduationCapIcon, label: "Curso" },
  book: { icon: BookOpenIcon, label: "Livro" },
  video: { icon: VideoIcon, label: "Vídeo" },
  tutorial: { icon: FileTextIcon, label: "Tutorial" },
  article: { icon: NewspaperIcon, label: "Artigo" },
  podcast: { icon: PodcastIcon, label: "Podcast" },
  code: { icon: CodeIcon, label: "Código" },
  language: { icon: LanguagesIcon, label: "Idioma" },
  music: { icon: MusicIcon, label: "Música" },
  game: { icon: Gamepad2Icon, label: "Jogo" },
  file: { icon: FileIcon, label: "Arquivo" },
} satisfies Record<string, { icon: LucideIcon; label: string }>;

export type TypeIconKey = keyof typeof TYPE_ICONS;

export const TYPE_ICON_KEYS = Object.keys(TYPE_ICONS) as [TypeIconKey, ...TypeIconKey[]];

export function TypeIcon({ name, className }: { name: TypeIconKey; className?: string }) {
  const Icon = (TYPE_ICONS[name] ?? TYPE_ICONS.file).icon;
  return <Icon className={className} aria-hidden />;
}
