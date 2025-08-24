import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, Plus, Trash2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BottomNavigation from "@/components/bottom-navigation";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AccountsPage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAccountEmail, setNewAccountEmail] = useState("");
  const [newAccountProvider, setNewAccountProvider] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["/api/calendar-accounts"],
  });

  const addAccountMutation = useMutation({
    mutationFn: async (accountData: { email: string; provider: string }) => {
      const endpoint = accountData.provider === "google" 
        ? "/api/google/auth"
        : accountData.provider === "apple"
        ? "/api/apple/connect"
        : "/api/outlook/connect";
      
      return await apiRequest("POST", endpoint, { email: accountData.email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-accounts"] });
      setIsAddModalOpen(false);
      setNewAccountEmail("");
      setNewAccountProvider("");
      toast({
        title: "Account connected",
        description: "Calendar account has been successfully connected.",
      });
    },
    onError: () => {
      toast({
        title: "Connection failed",
        description: "Failed to connect calendar account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async (accountId: string) => {
      await apiRequest("DELETE", `/api/calendar-accounts/${accountId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar-accounts"] });
      toast({
        title: "Account removed",
        description: "Calendar account has been successfully removed.",
      });
    },
    onError: () => {
      toast({
        title: "Removal failed",
        description: "Failed to remove calendar account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case "google":
        return "bg-google";
      case "apple":
        return "bg-apple";
      case "outlook":
        return "bg-outlook";
      default:
        return "bg-gray-400";
    }
  };

  const handleAddAccount = () => {
    if (newAccountEmail && newAccountProvider) {
      addAccountMutation.mutate({
        email: newAccountEmail,
        provider: newAccountProvider,
      });
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <Calendar className="w-6 h-6" />
          <h1 className="text-xl font-medium">Calendar Accounts</h1>
        </div>
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              data-testid="button-add-account"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm mx-auto">
            <DialogHeader>
              <DialogTitle>Connect Calendar Account</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="provider">Calendar Provider</Label>
                <Select value={newAccountProvider} onValueChange={setNewAccountProvider}>
                  <SelectTrigger data-testid="select-provider">
                    <SelectValue placeholder="Select a provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="google">Google Calendar</SelectItem>
                    <SelectItem value="apple">Apple Calendar</SelectItem>
                    <SelectItem value="outlook">Outlook Calendar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={newAccountEmail}
                  onChange={(e) => setNewAccountEmail(e.target.value)}
                  placeholder="your@email.com"
                  data-testid="input-email"
                />
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setIsAddModalOpen(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleAddAccount}
                  disabled={!newAccountEmail || !newAccountProvider || addAccountMutation.isPending}
                  data-testid="button-connect"
                >
                  {addAccountMutation.isPending ? "Connecting..." : "Connect"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      {/* Accounts List */}
      <div className="p-4 pb-20">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : accounts.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-gray-500 mb-4" data-testid="text-no-accounts">
              No calendar accounts connected
            </p>
            <Button onClick={() => setIsAddModalOpen(true)} data-testid="button-add-first">
              Connect Your First Calendar
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {accounts.map((account: any) => (
              <Card key={account.id} className="shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${getProviderColor(account.provider)}`}></div>
                      <div>
                        <h3 className="font-medium text-gray-800" data-testid={`text-account-${account.id}`}>
                          {account.provider.charAt(0).toUpperCase() + account.provider.slice(1)} Calendar
                        </h3>
                        <p className="text-sm text-gray-600" data-testid={`text-email-${account.id}`}>
                          {account.accountEmail}
                        </p>
                        <p className="text-xs text-gray-500" data-testid={`text-status-${account.id}`}>
                          {account.isActive ? "Connected" : "Disconnected"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-gray-600"
                        data-testid={`button-settings-${account.id}`}
                      >
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-600"
                        onClick={() => deleteAccountMutation.mutate(account.id)}
                        disabled={deleteAccountMutation.isPending}
                        data-testid={`button-delete-${account.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <BottomNavigation activeTab="accounts" />
    </div>
  );
}
