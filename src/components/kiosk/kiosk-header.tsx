"use client";
import { Monitor, Globe, RefreshCw, Printer, Settings, Home, Power, PowerOff } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from '@/lib/utils';
import { ThemeToggleButton } from '@/components/theme-toggle-button';
import Link from 'next/link';

export function KioskHeader({ 
  isVisible, 
  inputUrl, 
  setInputUrl, 
  handleUrlSubmit, 
  handleManualRefresh,
  handlePrint,
  handleGoHome,
  isAutoRefresh,
  toggleAutoRefresh
}: {
  isVisible: boolean;
  inputUrl: string;
  setInputUrl: (url: string) => void;
  handleUrlSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  handleManualRefresh: () => void;
  handlePrint: () => void;
  handleGoHome: () => void;
  isAutoRefresh: boolean;
  toggleAutoRefresh: () => void;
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
        <div className="flex items-center space-x-2">
          <Switch id="auto-refresh" checked={isAutoRefresh} onCheckedChange={toggleAutoRefresh} />
          <Label htmlFor="auto-refresh" className="flex flex-col text-xs">
            <span>Auto</span>
            <span>Refresh</span>
          </Label>
        </div>
        <Button onClick={handleGoHome} variant="outline" size="icon" aria-label="Go Home">
          <Home className="h-4 w-4" />
        </Button>
        <Button onClick={handleManualRefresh} variant="outline" size="icon" aria-label="Manual Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button onClick={handlePrint} variant="outline" size="icon" aria-label="Print Page">
          <Printer className="h-4 w-4" />
        </Button>
        <Link href="/settings" passHref>
          <Button variant="outline" size="icon" aria-label="Settings">
            <Settings className="h-4 w-4" />
          </Button>
        </Link>
        <ThemeToggleButton />
      </div>
    </header>
  );
}
