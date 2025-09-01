"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/database";
import { localStorage } from "@/lib/local-storage";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Plus } from "lucide-react";
import { Database } from '@/types/database'

type Organization = Database['public']['Tables']['organizations']['Row']
type SportType = Organization['sport_type']

interface CreateOrganizationDialogProps {
  children?: React.ReactNode;
  onOrganizationCreated?: (organization: Organization) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateOrganizationDialog({
  children,
  onOrganizationCreated,
  open,
  onOpenChange,
}: CreateOrganizationDialogProps) {
  const { user, userProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newOrganization, setNewOrganization] = useState({
    name: "",
    description: "",
    sport_type: "" as SportType | "",
    subscription_tier: "free" as const,
  });

  const handleOpenChange = (newOpen: boolean) => {
    if (onOpenChange) {
      onOpenChange(newOpen);
    } else {
      setIsOpen(newOpen);
    }
  };

  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : isOpen;

  const handleCreateOrganization = async () => {
    if (!newOrganization.name || !newOrganization.sport_type || !user) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setCreating(true);
      
      const organizationData = {
        name: newOrganization.name,
        description: newOrganization.description || undefined,
        sport_type: newOrganization.sport_type as SportType,
        subscription_tier: userProfile?.subscription_tier || 'free',
        owner_id: user.id,
      };

      const createdOrganization = await db.createOrganization(organizationData);
      
      // Save to localStorage
      const existingOrganizations = localStorage.getCachedOrganizations();
      const updatedOrganizations = [...existingOrganizations, createdOrganization];
      localStorage.saveOrganizations(updatedOrganizations);
      
      toast.success("Organization created successfully!");
      
      // Reset form
      setNewOrganization({
        name: "",
        description: "",
        sport_type: "",
        subscription_tier: "free",
      });
      
      // Close dialog
      handleOpenChange(false);
      
      // Notify parent component
      if (onOrganizationCreated) {
        onOrganizationCreated(createdOrganization);
      }
      
    } catch (error) {
      console.error("Error creating organization:", error);
      toast.error("Failed to create organization. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const sportTypes: SportType[] = [
    "Basketball",
    "Football",
    "Flag Football",
    "Soccer",
    "Baseball",
    "Hockey",
    "Volleyball",
    "Tennis",
    "Other"
  ];

  return (
    <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
      {children && (
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Create Organization
          </DialogTitle>
          <DialogDescription>
            Create your organization to start managing leagues, teams, and players.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="org-name">Organization Name *</Label>
            <Input
              id="org-name"
              value={newOrganization.name}
              onChange={(e) =>
                setNewOrganization({ ...newOrganization, name: e.target.value })
              }
              placeholder="Enter organization name"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="sport-type">Primary Sport *</Label>
            <Select
              value={newOrganization.sport_type}
              onValueChange={(value) =>
                setNewOrganization({ ...newOrganization, sport_type: value as SportType })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select primary sport" />
              </SelectTrigger>
              <SelectContent>
                {sportTypes.map((sport) => (
                  <SelectItem key={sport} value={sport}>
                    {sport}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="org-description">Description (Optional)</Label>
            <Textarea
              id="org-description"
              value={newOrganization.description}
              onChange={(e) =>
                setNewOrganization({
                  ...newOrganization,
                  description: e.target.value,
                })
              }
              placeholder="Brief description of your organization"
              rows={3}
            />
          </div>
        </div>
        <div className="flex justify-end space-x-2">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={creating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateOrganization}
            disabled={
              !newOrganization.name || !newOrganization.sport_type || creating
            }
          >
            {creating ? "Creating..." : "Create Organization"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Convenience component for triggering the dialog with a button
export function CreateOrganizationButton({
  onOrganizationCreated,
  variant = "default",
  size = "default",
  className,
}: {
  onOrganizationCreated?: (organization: Organization) => void;
  variant?: "default" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  return (
    <CreateOrganizationDialog onOrganizationCreated={onOrganizationCreated}>
      <Button variant={variant} size={size} className={className}>
        <Plus className="mr-2 h-4 w-4" />
        Create Organization
      </Button>
    </CreateOrganizationDialog>
  );
}