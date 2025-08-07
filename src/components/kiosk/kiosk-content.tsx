"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export function KioskContent({ url, refreshKey, iframeRef }: { url: string; refreshKey: number; iframeRef: React.RefObject<HTMLIFrameElement> }) {
  const { toast } = useToast();

  return (
    <main className="h-full w-full p-4">
      <Card className="h-full w-full shadow-md rounded-xl overflow-hidden">
        <CardContent className="p-0 h-full w-full">
          {url ? (
            <iframe
              ref={iframeRef}
              key={refreshKey}
              src={url}
              title="Kiosk Content"
              className="w-full h-full border-0"
              sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-same-origin allow-scripts allow-print"
              onError={() => {
                toast({
                  variant: 'destructive',
                  title: 'Error loading page',
                  description: 'The site may be offline or block iframe access. Try another URL.',
                });
              }}
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-muted/40">
              <p className="text-muted-foreground text-lg">Please set a URL in the bar above to begin viewing.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
