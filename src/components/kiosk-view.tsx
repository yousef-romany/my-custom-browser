
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { RefreshCw, Monitor, Loader2, Globe, PanelTopOpen, PanelTopClose, Printer } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { ThemeToggleButton } from '@/components/theme-toggle-button';

const KIOSK_URL_KEY = 'kiosk-url';
const DEFAULT_URL = 'https://www.wikipedia.org';

// Sub-component for the header
function MainHeader({ 
  isVisible, 
  inputUrl, 
  setInputUrl, 
  handleUrlSubmit, 
  handleManualRefresh,
  handlePrint
}: {
  isVisible: boolean;
  inputUrl: string;
  setInputUrl: (url: string) => void;
  handleUrlSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  handleManualRefresh: () => void;
  handlePrint: () => void;
}) {
  return (
    <header className={cn(
      "flex items-center justify-between p-3 border-b border-border/80 shadow-sm shrink-0 bg-card/80 backdrop-blur-sm transition-all duration-300 ease-in-out z-10",
      "absolute top-0 left-0 right-0",
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    )}>
      <div className="flex items-center gap-3">
        <Monitor className="text-primary h-7 w-7" />
        <h1 className="text-xl font-bold text-primary tracking-tight">Nexo-Codee</h1>
      </div>
      
      <div className="flex-1 flex justify-center px-8">
        <form onSubmit={handleUrlSubmit} className="w-full max-w-xl">
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="url"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="Enter URL to display..."
              className="pl-9 pr-24 bg-background"
            />
            <Button type="submit" className="absolute right-1 top-1/2 -translate-y-1/2 h-8" variant="default">
              Set URL
            </Button>
          </div>
        </form>
      </div>

      <div className="flex items-center gap-4">
        <Button onClick={handlePrint} variant="outline" size="icon" aria-label="Print Page">
          <Printer className="h-4 w-4" />
        </Button>
        <Button onClick={handleManualRefresh} variant="outline" size="icon" aria-label="Manual Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <ThemeToggleButton />
      </div>
    </header>
  );
}

// Sub-component for the main content
function MainContent({ url, refreshKey, toast, iframeRef }: { url: string; refreshKey: number; toast: any; iframeRef: React.RefObject<HTMLIFrameElement> }) {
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
                  description: 'There was an issue loading the URL. The site may be offline or block iframe access.',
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

// Sub-component for the toggle button
function MainToggleButton({ isVisible, setVisible, hasUrl }: { isVisible: boolean; setVisible: (fn: (v: boolean) => boolean) => void; hasUrl: boolean }) {
  if (!hasUrl) return null;

  return (
    <div className="absolute top-2 left-2 z-20">
      <Button 
        onClick={() => setVisible(v => !v)} 
        variant="ghost" 
        size="icon" 
        className={cn("bg-card/50 hover:bg-card/80 backdrop-blur-sm", isVisible && 'top-[72px] left-2 transition-all duration-300 ease-in-out')}
      >
        {isVisible ? <PanelTopClose /> : <PanelTopOpen />}
      </Button>
    </div>
  );
}


export default function MainView() {
  const [url, setUrl] = useState<string>('');
  const [inputUrl, setInputUrl] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const savedUrl = localStorage.getItem(KIOSK_URL_KEY);
    
    const initialUrl = savedUrl || DEFAULT_URL;
    setUrl(initialUrl);
    setInputUrl(initialUrl);
    
    if (savedUrl) {
      setIsHeaderVisible(false);
    }
  }, []);
  
  const doRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  const handleUrlSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      new URL(inputUrl);
      setUrl(inputUrl);
      localStorage.setItem(KIOSK_URL_KEY, inputUrl);
      doRefresh();
      setIsHeaderVisible(false);
      toast({
        title: "URL Updated",
        description: `Now displaying: ${inputUrl}`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "Please enter a valid URL, including http:// or https://",
      });
    }
  };

  const handleManualRefresh = () => {
    doRefresh();
    toast({
      title: "Page Refreshed",
      description: "Manual refresh initiated.",
    });
  };

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      // Add a sandbox rule to allow printing
      iframeRef.current.contentWindow.print();
    } else {
      toast({
        variant: "destructive",
        title: "Print Error",
        description: "Could not access the content to print.",
      });
    }
  };
  
  if (!isClient) {
    return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <>
      <Toaster />
      <div className="flex flex-col h-screen bg-background text-foreground">
        
        <div className="relative flex-1">
          <MainToggleButton isVisible={isHeaderVisible} setVisible={setIsHeaderVisible} hasUrl={!!url} />
          
          <div className={cn("absolute inset-0 transition-[padding-top] duration-300 ease-in-out", isHeaderVisible ? 'pt-[68px]' : 'pt-0')}>
              <MainContent url={url} refreshKey={refreshKey} toast={toast} iframeRef={iframeRef} />
          </div>

           <MainHeader 
            isVisible={isHeaderVisible}
            inputUrl={inputUrl}
            setInputUrl={setInputUrl}
            handleUrlSubmit={handleUrlSubmit}
            handleManualRefresh={handleManualRefresh}
            handlePrint={handlePrint}
          />
        </div>
      </div>
    </>
  );
}
