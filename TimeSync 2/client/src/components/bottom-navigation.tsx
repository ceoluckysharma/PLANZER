import { Calendar, View, User, Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BottomNavigationProps {
  activeTab: "calendar" | "agenda" | "accounts" | "search" | "settings";
}

export default function BottomNavigation({ activeTab }: BottomNavigationProps) {
  const tabs = [
    { id: "calendar", icon: Calendar, label: "Calendar", href: "/" },
    { id: "agenda", icon: View, label: "Agenda", href: "/agenda" },
    { id: "accounts", icon: User, label: "Accounts", href: "/accounts" },
    { id: "search", icon: Search, label: "Search", href: "/search" },
    { id: "settings", icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border max-w-md mx-auto">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <Button
              key={tab.id}
              variant="ghost"
              className={`flex-1 flex flex-col items-center py-2 px-4 h-auto ${
                isActive ? "text-primary" : "text-gray-400"
              }`}
              onClick={() => window.location.href = tab.href}
              data-testid={`nav-${tab.id}`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs mt-1 font-medium">{tab.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
