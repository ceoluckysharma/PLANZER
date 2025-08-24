import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Volume2, Moon, Sun, Bell, Palette, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import BottomNavigation from "@/components/bottom-navigation";
import { useTheme } from "@/hooks/useTheme";

const ALARM_SOUNDS = [
  { value: "beep", label: "Classic Beep", src: "/sounds/beep.mp3" },
  { value: "chime", label: "Gentle Chime", src: "/sounds/chime.mp3" },
  { value: "bell", label: "Bell", src: "/sounds/bell.mp3" },
  { value: "alert", label: "Alert Tone", src: "/sounds/alert.mp3" },
  { value: "notification", label: "Notification", src: "/sounds/notification.mp3" }
];

export default function SettingsPage() {
  const [alarmSound, setAlarmSound] = useState("beep");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedAlarmSound = localStorage.getItem("planzer-alarm-sound");
    const savedNotifications = localStorage.getItem("planzer-notifications-enabled");
    
    if (savedAlarmSound) {
      setAlarmSound(savedAlarmSound);
    }
    if (savedNotifications !== null) {
      setNotificationsEnabled(savedNotifications === "true");
    }
  }, []);

  // Play sound preview
  const playSound = (soundValue: string) => {
    const sound = ALARM_SOUNDS.find(s => s.value === soundValue);
    if (sound) {
      // Create a simple beep sound for demo purposes since we don't have actual sound files
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Different frequencies for different "sounds"
      const frequencies: { [key: string]: number } = {
        beep: 800,
        chime: 600,
        bell: 400,
        alert: 1000,
        notification: 500
      };
      
      oscillator.frequency.setValueAtTime(frequencies[soundValue] || 800, audioContext.currentTime);
      oscillator.type = "sine";
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    }
  };

  const saveSettings = () => {
    localStorage.setItem("planzer-alarm-sound", alarmSound);
    localStorage.setItem("planzer-notifications-enabled", String(notificationsEnabled));
    
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  const handleAlarmSoundChange = (value: string) => {
    setAlarmSound(value);
    playSound(value);
  };

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-4 py-3 flex items-center space-x-3 shadow-md">
        <SettingsIcon className="w-6 h-6" />
        <h1 className="text-xl font-medium">Settings</h1>
      </header>

      {/* Settings Content */}
      <div className="p-4 pb-20 space-y-4">
        
        {/* Theme Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Palette className="w-5 h-5" />
              <span>Appearance</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="theme-toggle" className="flex items-center space-x-2">
                {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span>Dark Mode</span>
              </Label>
              <Switch
                id="theme-toggle"
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                data-testid="switch-theme-toggle"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Toggle between light and dark theme for better viewing experience.
            </p>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="w-5 h-5" />
              <span>Notifications</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="notifications-toggle" className="flex items-center space-x-2">
                <Bell className="w-4 h-4" />
                <span>Enable Notifications</span>
              </Label>
              <Switch
                id="notifications-toggle"
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
                data-testid="switch-notifications-toggle"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Receive browser notifications for upcoming events and reminders.
            </p>
          </CardContent>
        </Card>

        {/* Alarm Sound Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Volume2 className="w-5 h-5" />
              <span>Alarm Sound</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="alarm-sound">Choose Alarm Sound</Label>
              <Select 
                value={alarmSound} 
                onValueChange={handleAlarmSoundChange}
                data-testid="select-alarm-sound"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select alarm sound" />
                </SelectTrigger>
                <SelectContent>
                  {ALARM_SOUNDS.map((sound) => (
                    <SelectItem key={sound.value} value={sound.value}>
                      {sound.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => playSound(alarmSound)}
                className="w-full mt-2"
                data-testid="button-preview-sound"
              >
                <Volume2 className="w-4 h-4 mr-2" />
                Preview Sound
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              This sound will play for event reminders and alarms.
            </p>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle>About PLANZER</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-2">
              PLANZER is a unified calendar application that integrates multiple calendar providers 
              into a single, easy-to-use interface.
            </p>
            <p className="text-sm text-muted-foreground">
              Version 1.0.0 • Built for productivity
            </p>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          onClick={saveSettings}
          className="w-full"
          data-testid="button-save-settings"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Settings
        </Button>
      </div>

      <BottomNavigation activeTab="settings" />
    </div>
  );
}