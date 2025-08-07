"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { Loader2, PanelTopOpen, PanelTopClose } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { KIOSK_DEFAULTS, LOCAL_STORAGE_KEYS } from '@/lib/config';
import { KioskHeader } from './kiosk-header';
import { KioskContent } from './kiosk-content';
import { Button } from '../ui/button';

function useKioskState() {
  const [url, setUrl] = useState<string>('');
  const [inputUrl, setInputUrl] = useState<string>('');
  const [refreshInterval, setRefreshInterval] = useState<number>(0);
  const [isAutoRefresh, setIsAutoRefresh] = useState<boolean>(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const savedUrl = localStorage.getItem(LOCAL_STORAGE_KEYS.KIOSK_URL) || KIOSK_DEFAULTS.URL;
    const savedInterval = parseInt(localStorage.getItem(LOCAL_STORAGE_KEYS.KIOSK_REFRESH_INTERVAL) || '0', 10);
    
    setUrl(savedUrl);
    setInputUrl(savedUrl);
    setRefreshInterval(savedInterval);
    setIsAutoRefresh(savedInterval > 0);
  }, []);

  return { 
    url, setUrl, 
    inputUrl, setInputUrl, 
    refreshInterval, 
    isAutoRefresh, setIsAutoRefresh,
    isClient 
  };
}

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

export default function KioskView() {
  const { url, setUrl, inputUrl, setInputUrl, refreshInterval, isAutoRefresh, setIsAutoRefresh, isClient } = useKioskState();
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const autoRefreshTimer = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const doRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    if (autoRefreshTimer.current) {
      clearInterval(autoRefreshTimer.current);
    }
    if (isAutoRefresh && refreshInterval > 0) {
      autoRefreshTimer.current = setInterval(() => {
        doRefresh();
        toast({ title: "Auto-Refreshed", description: `Page refreshed automatically.` });
      }, refreshInterval * 60 * 1000);
    }
    return () => {
      if (autoRefreshTimer.current) {
        clearInterval(autoRefreshTimer.current);
      }
    };
  }, [isAutoRefresh, refreshInterval, doRefresh, toast]);
  
  const handleUrlSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      new URL(inputUrl);
      setUrl(inputUrl);
      localStorage.setItem(LOCAL_STORAGE_KEYS.KIOSK_URL, inputUrl);
      doRefresh();
      setIsHeaderVisible(false);
      toast({ title: "URL Updated", description: `Displaying: ${inputUrl}` });
    } catch (error) {
      toast({ variant: "destructive", title: "Invalid URL", description: "Please enter a valid URL." });
    }
  };
  
  const handleGoHome = () => {
    const homeUrl = localStorage.getItem(LOCAL_STORAGE_KEYS.KIOSK_URL) || KIOSK_DEFAULTS.URL;
    setUrl(homeUrl);
    setInputUrl(homeUrl);
    doRefresh();
    toast({ title: "Navigated Home", description: `Returned to default page.` });
  };
  
  const handleManualRefresh = () => {
    doRefresh();
    toast({ title: "Page Refreshed", description: "Manual refresh initiated." });
  };

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.print();
    } else {
      toast({ variant: "destructive", title: "Print Error", description: "Could not access content to print." });
    }
  };

  const toggleAutoRefresh = () => {
     setIsAutoRefresh(prev => {
        const newState = !prev;
        if (!newState && autoRefreshTimer.current) {
            clearInterval(autoRefreshTimer.current);
        }
        toast({ title: `Auto-Refresh ${newState ? 'Enabled' : 'Disabled'}` });
        return newState;
    });
  }

  if (!isClient) {
    return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <>
      <Toaster />
      <div className="flex flex-col h-screen bg-background text-foreground">
        <div className="relative flex-1">
          <MainToggleButton isVisible={isHeaderVisible} setVisible={setIsHeaderVisible} hasUrl={!!url} />
          
          <div className={cn("absolute inset-0 transition-[padding-top] duration-300 ease-in-out", isHeaderVisible ? 'pt-[84px]' : 'pt-0')}>
              <KioskContent url={url} refreshKey={refreshKey} iframeRef={iframeRef} />
          </div>

           <KioskHeader 
            isVisible={isHeaderVisible}
            inputUrl={inputUrl}
            setInputUrl={setInputUrl}
            handleUrlSubmit={handleUrlSubmit}
            handleManualRefresh={handleManualRefresh}
            handleGoHome={handleGoHome}
            handlePrint={handlePrint}
            isAutoRefresh={isAutoRefresh}
            toggleAutoRefresh={toggleAutoRefresh}
          />
        </div>
      </div>
    </>
  );
}
