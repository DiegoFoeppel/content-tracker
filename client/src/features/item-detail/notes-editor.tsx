import { useEffect, useState, type KeyboardEvent } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateItem } from "@/features/items/api";
import type { Item } from "@/features/items/model";

type NotesEditorProps = { item: Item; onDirtyChange: (dirty: boolean) => void };

export function NotesEditor({ item, onDirtyChange }: NotesEditorProps) {
  const [saved, setSaved] = useState(item.notes ?? "");
  const [notes, setNotes] = useState(saved);
  const update = useUpdateItem(item.id);
  const dirty = notes !== saved;

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  function save() {
    if (!dirty || update.isPending) return;
    update.mutate(
      { notes },
      {
        onSuccess: (updated) => {
          const next = updated.notes ?? "";
          setSaved(next);
          // Não sobrescreve o que foi digitado enquanto salvava
          setNotes((current) => (current === notes ? next : current));
          toast.success("Anotações salvas");
        },
        onError: (error) => toast.error(error.message),
      },
    );
  }

  function handleKeyDown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      save();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Anotações</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3" onKeyDown={handleKeyDown}>
        <Tabs defaultValue={saved ? "preview" : "write"}>
          <TabsList>
            <TabsTrigger value="write">Escrever</TabsTrigger>
            <TabsTrigger value="preview">Visualizar</TabsTrigger>
          </TabsList>
          <TabsContent value="write">
            <Textarea
              aria-label="Anotações em Markdown"
              className="min-h-96 font-mono"
              maxLength={100_000}
              placeholder={"# O que aprendi\n\n- Use **Markdown** aqui"}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </TabsContent>
          <TabsContent value="preview">
            <div className="prose prose-sm prose-neutral dark:prose-invert min-h-96 max-w-none overflow-x-auto rounded-lg border p-4 break-words">
              {notes.trim() ? (
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ node: _node, ...props }) => (
                      <a {...props} target="_blank" rel="noopener noreferrer" />
                    ),
                  }}
                >
                  {notes}
                </Markdown>
              ) : (
                <p className="text-muted-foreground">Nenhuma anotação ainda.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
        <div className="flex items-center justify-end gap-3">
          {dirty && <span className="text-sm text-muted-foreground">Alterações não salvas</span>}
          <Button onClick={save} disabled={!dirty || update.isPending}>
            {update.isPending ? "Salvando..." : "Salvar anotações"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
