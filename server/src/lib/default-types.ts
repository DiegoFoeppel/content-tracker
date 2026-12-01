/** Tipos que todo usuário novo recebe. Depois ele edita como quiser. */
export const DEFAULT_CONTENT_TYPES = [
  { name: "Curso", icon: "course", defaultUnit: "aulas" },
  { name: "Livro", icon: "book", defaultUnit: "páginas" },
  { name: "Vídeo", icon: "video", defaultUnit: "minutos" },
  { name: "Tutorial", icon: "tutorial", defaultUnit: "horas" },
] as const;
