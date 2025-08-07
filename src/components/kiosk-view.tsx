"use client";

import { useState, useEffect, useCallback } from 'react';
import { detectContentChange } from '@/ai/flows/detect-content-change';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RefreshCw, Monitor, Loader2, Globe, PanelTopOpen, PanelTopClose } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { ThemeToggleButton } from '@/components/theme-toggle-button';

const KIOSK_URL_KEY = 'kiosk-url';
const AUTO_REFRESH_KEY = 'kiosk-auto-refresh';
const DEFAULT_URL = 'https://www.wikipedia.org';

// Sub-component for the header
function KioskHeader({ 
  isVisible, 
  inputUrl, 
  setInputUrl, 
  handleUrlSubmit, 
  isChecking, 
  autoRefreshEnabled, 
  handleAutoRefreshToggle, 
  handleManualRefresh 
}: {
  isVisible: boolean;
  inputUrl: string;
  setInputUrl: (url: string) => void;
  handleUrlSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isChecking: boolean;
  autoRefreshEnabled: boolean;
  handleAutoRefreshToggle: (checked: boolean) => void;
  handleManualRefresh: () => void;
}) {
  return (
    <header className={cn(
      "flex items-center justify-between p-3 border-b border-border/80 shadow-sm shrink-0 bg-card/80 backdrop-blur-sm transition-all duration-300 ease-in-out z-10",
      "absolute top-0 left-0 right-0",
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    )}>
      <div className="flex items-center gap-3">
        <Monitor className="text-primary h-7 w-7" />
        <h1 className="text-xl font-bold text-primary tracking-tight">Kiosk View</h1>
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
        <div className="flex items-center space-x-2">
          {isChecking ? (
             <Loader2 className="animate-spin h-4 w-4 text-accent" />
          ) : (
            <div className="w-4 h-4" /> 
          )}
          <Label htmlFor="auto-refresh" className="text-sm cursor-pointer">Auto-Refresh</Label>
           <Switch
            id="auto-refresh"
            checked={autoRefreshEnabled}
            onCheckedChange={handleAutoRefreshToggle}
            aria-label="Toggle auto-refresh"
          />
        </div>
        <Button onClick={handleManualRefresh} variant="outline" size="icon" aria-label="Manual Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <ThemeToggleButton />
      </div>
    </header>
  );
}

// Sub-component for the main content
function KioskContent({ url, refreshKey, toast }: { url: string; refreshKey: number; toast: any }) {
  return (
    <main className="h-full w-full p-4">
      <Card className="h-full w-full shadow-md rounded-xl overflow-hidden">
        <CardContent className="p-0 h-full w-full">
          {url ? (
            <iframe
              key={refreshKey}
              src={url}
              title="Kiosk Content"
              className="w-full h-full border-0"
              sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-same-origin allow-scripts"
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
function KioskToggleButton({ isVisible, setVisible, hasUrl }: { isVisible: boolean; setVisible: (fn: (v: boolean) => boolean) => void; hasUrl: boolean }) {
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


export default function KioskView() {
  const [url, setUrl] = useState<string>('');
  const [inputUrl, setInputUrl] = useState<string>('');
  const [lastContent, setLastContent] = useState<string>('');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);
  const [isClient, setIsClient] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const savedUrl = localStorage.getItem(KIOSK_URL_KEY);
    const savedAutoRefresh = localStorage.getItem(AUTO_REFRESH_KEY);
    
    const initialUrl = savedUrl || DEFAULT_URL;
    setUrl(initialUrl);
    setInputUrl(initialUrl);
    
    if (savedUrl) {
      setIsHeaderVisible(false);
    }

    if (savedAutoRefresh !== null) {
      setAutoRefreshEnabled(JSON.parse(savedAutoRefresh));
    } else {
      localStorage.setItem(AUTO_REFRESH_KEY, JSON.stringify(true));
    }
  }, []);
  
  const doRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  const primeContent = useCallback(async (targetUrl: string) => {
    if (!targetUrl) return;
    try {
      const result = await detectContentChange({ url: targetUrl });
      setLastContent(result.newContent);
    } catch (error) {
      console.error("Failed to prime content", error);
      toast({
        variant: 'destructive',
        title: 'Initial Content Fetch Failed',
        description: 'Could not fetch content from the URL. Auto-refresh may not work correctly.',
      });
    }
  }, [toast]);

  useEffect(() => {
    if (url) {
        primeContent(url);
    }
  }, [url, primeContent]);

  useEffect(() => {
    if (!isClient) return;
    const interval = setInterval(async () => {
      if (!autoRefreshEnabled || isChecking || !url || !lastContent) {
        return;
      }

      setIsChecking(true);
      try {
        const result = await detectContentChange({ url, previousContent: lastContent });
        
        if (result.contentChanged) {
          setLastContent(result.newContent);
          doRefresh();
          toast({
            title: "Content Updated",
            description: `Page refreshed automatically due to detected changes.`,
            className: 'border-accent',
          });
        }
      } catch (error) {
        console.error("Auto-refresh check failed:", error);
      } finally {
        setIsChecking(false);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [url, autoRefreshEnabled, isChecking, lastContent, toast, doRefresh, isClient]);

  const handleUrlSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      new URL(inputUrl);
      setUrl(inputUrl);
      localStorage.setItem(KIOSK_URL_KEY, inputUrl);
      setLastContent('');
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
  
  const handleAutoRefreshToggle = (checked: boolean) => {
    setAutoRefreshEnabled(checked);
    localStorage.setItem(AUTO_REFRESH_KEY, JSON.stringify(checked));
  };
  
  if (!isClient) {
    return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <>
      <Toaster />
      <div className="flex flex-col h-screen bg-background text-foreground">
        
        <div className="relative flex-1">
          <KioskToggleButton isVisible={isHeaderVisible} setVisible={setIsHeaderVisible} hasUrl={!!url} />
          
          <div className={cn("absolute inset-0 transition-[padding-top] duration-300 ease-in-out", isHeaderVisible ? 'pt-[68px]' : 'pt-0')}>
              <KioskContent url={url} refreshKey={refreshKey} toast={toast} />
          </div>

           <KioskHeader 
            isVisible={isHeaderVisible}
            inputUrl={inputUrl}
            setInputUrl={setInputUrl}
            handleUrlSubmit={handleUrlSubmit}
            isChecking={isChecking}
            autoRefreshEnabled={autoRefreshEnabled}
            handleAutoRefreshToggle={handleAutoRefreshToggle}
            handleManualRefresh={handleManualRefresh}
          />
        </div>
      </div>
    </>
  );
}
