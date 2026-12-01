import { ExternalLinkIcon } from "lucide-react";
import { Link, useLocation } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TypeIcon } from "@/features/types/icons";
import type { ItemCardData } from "./model";
import { ItemProgress } from "./item-progress";
import { StatusBadge } from "./status-badge";

export function ItemCard({ item }: { item: ItemCardData }) {
  const { search } = useLocation();

  return (
    <Card className="relative h-full transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <TypeIcon name={item.type.icon} />
            {item.type.name}
          </Badge>
          <StatusBadge status={item.status} />
        </div>
        <CardTitle className="line-clamp-2 break-words">
          {/* O pseudo-elemento estende a área de clique ao card inteiro */}
          <Link
            to={`/items/${item.id}`}
            state={{ from: search }}
            className="outline-none after:absolute after:inset-0"
          >
            {item.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        {item.description && (
          <p className="line-clamp-2 text-sm break-words text-muted-foreground">
            {item.description}
          </p>
        )}
        <div className="mt-auto grid gap-3">
          <ItemProgress item={item} />
          <div className="flex min-h-8 items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="truncate">
              {item.category}
              {item.platform && ` · ${item.platform}`}
            </span>
            {item.originalUrl && (
              <Button asChild variant="outline" size="sm" className="relative z-10">
                <a href={item.originalUrl} target="_blank" rel="noopener noreferrer">
                  Abrir
                  <ExternalLinkIcon />
                </a>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
