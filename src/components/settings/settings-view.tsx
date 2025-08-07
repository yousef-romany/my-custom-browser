"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { KIOSK_DEFAULTS, LOCAL_STORAGE_KEYS } from '@/lib/config';
import { ArrowLeft, HardDriveDownload } from 'lucide-react';
import Link from 'next/link';

export default function SettingsView() {
  const [defaultUrl, setDefaultUrl] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const savedUrl = localStorage.getItem(LOCAL_STORAGE_KEYS.KIOSK_URL) || KIOSK_DEFAULTS.URL;
    const savedInterval = parseInt(localStorage.getItem(LOCAL_STORAGE_KEYS.KIOSK_REFRESH_INTERVAL) || '0', 10);
    
    setDefaultUrl(savedUrl);
    setRefreshInterval(savedInterval);
  }, []);

  const handleSave = () => {
    try {
      // Validate URL
      if(defaultUrl) new URL(defaultUrl);

      // Save to localStorage
      localStorage.setItem(LOCAL_STORAGE_KEYS.KIOSK_URL, defaultUrl);
      localStorage.setItem(LOCAL_STORAGE_KEYS.KIOSK_REFRESH_INTERVAL, refreshInterval.toString());
      
      toast({
        title: "Settings Saved",
        description: "Your new settings have been applied.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "Please enter a valid default URL.",
      });
    }
  };

  if (!isClient) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className='flex items-center gap-2'>
                <Link href="/" passHref>
                    <Button variant="outline" size="icon" aria-label="Go Back">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <CardTitle>Kiosk Settings</CardTitle>
                    <CardDescription>Manage the default behavior of the kiosk display.</CardDescription>
                </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="grid gap-2">
              <Label htmlFor="default-url">Default URL</Label>
              <Input
                id="default-url"
                type="url"
                placeholder="https://example.com"
                value={defaultUrl}
                onChange={(e) => setDefaultUrl(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                This is the URL that will be loaded when the application starts.
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="refresh-interval">Auto-Refresh Interval (minutes)</Label>
              <Input
                id="refresh-interval"
                type="number"
                min="0"
                placeholder="5"
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(parseInt(e.target.value, 10))}
              />
              <p className="text-sm text-muted-foreground">
                Set the interval for automatic page refresh. Set to 0 to disable.
              </p>
            </div>
            <Button onClick={handleSave} className="w-full">
              <HardDriveDownload className="mr-2 h-4 w-4" /> Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
