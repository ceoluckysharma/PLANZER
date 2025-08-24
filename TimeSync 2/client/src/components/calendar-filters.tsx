import { Button } from "@/components/ui/button";

interface CalendarFiltersProps {
  accounts: any[];
  activeFilters: string[];
  onFiltersChange: (filters: string[]) => void;
}

export default function CalendarFilters({ accounts, activeFilters, onFiltersChange }: CalendarFiltersProps) {
  const getProviderColor = (provider: string) => {
    switch (provider) {
      case "google":
        return "bg-google text-google";
      case "apple":
        return "bg-apple text-apple";
      case "outlook":
        return "bg-outlook text-outlook";
      default:
        return "bg-gray-400 text-gray-400";
    }
  };

  const getProviderBgColor = (provider: string) => {
    switch (provider) {
      case "google":
        return "bg-google/10";
      case "apple":
        return "bg-apple/10";
      case "outlook":
        return "bg-outlook/10";
      default:
        return "bg-gray-100";
    }
  };

  const toggleFilter = (accountId: string) => {
    if (activeFilters.includes(accountId)) {
      onFiltersChange(activeFilters.filter(id => id !== accountId));
    } else {
      onFiltersChange([...activeFilters, accountId]);
    }
  };

  const toggleAllFilter = () => {
    if (activeFilters.length === 0) {
      // If no filters active, activate all
      onFiltersChange(accounts.map(account => account.id));
    } else {
      // If any filters active, clear all
      onFiltersChange([]);
    }
  };

  return (
    <div className="px-4 py-3 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Button
          variant="ghost"
          size="sm"
          className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm whitespace-nowrap ${
            activeFilters.length === 0 ? "bg-gray-100" : "hover:bg-gray-50"
          }`}
          onClick={toggleAllFilter}
          data-testid="filter-all"
        >
          <span className="w-3 h-3 bg-gray-400 rounded-full"></span>
          <span>All</span>
        </Button>
        
        {accounts.map((account) => {
          const isActive = activeFilters.includes(account.id);
          return (
            <Button
              key={account.id}
              variant="ghost"
              size="sm"
              className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm whitespace-nowrap ${
                isActive 
                  ? `${getProviderBgColor(account.provider)} ${getProviderColor(account.provider)}`
                  : "hover:bg-gray-50"
              }`}
              onClick={() => toggleFilter(account.id)}
              data-testid={`filter-${account.provider}`}
            >
              <span className={`w-3 h-3 rounded-full ${getProviderColor(account.provider).replace('text-', 'bg-')}`}></span>
              <span>{account.provider.charAt(0).toUpperCase() + account.provider.slice(1)}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
