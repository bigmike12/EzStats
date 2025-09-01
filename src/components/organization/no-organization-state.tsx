"use client";

import { Building2, Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreateOrganizationDialog } from "./create-organization-dialog";
import { Database } from '@/types/database'

type Organization = Database['public']['Tables']['organizations']['Row']

interface NoOrganizationStateProps {
  title?: string;
  description?: string;
  onOrganizationCreated?: (organization: Organization) => void;
}

export function NoOrganizationState({
  title = "No Organization Found",
  description = "You need to create or join an organization to start managing leagues, teams, and players.",
  onOrganizationCreated,
}: NoOrganizationStateProps) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
            <Building2 className="h-8 w-8 text-blue-600" />
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription className="text-center">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <CreateOrganizationDialog onOrganizationCreated={onOrganizationCreated}>
            <Button className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Create Organization
            </Button>
          </CreateOrganizationDialog>
          
          <p className="text-sm text-muted-foreground">
            Or ask an existing organization owner to invite you.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// Compact version for use in smaller spaces
export function NoOrganizationBanner({
  onOrganizationCreated,
}: {
  onOrganizationCreated?: (organization: Organization) => void;
}) {
  return (
    <Card className="border-dashed border-2 border-blue-200 bg-blue-50/50">
      <CardContent className="flex items-center justify-between p-6">
        <div className="flex items-center space-x-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
            <Building2 className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-blue-900">
              Create your first organization
            </h3>
            <p className="text-sm text-blue-700">
              Get started by creating an organization to manage your leagues.
            </p>
          </div>
        </div>
        <CreateOrganizationDialog onOrganizationCreated={onOrganizationCreated}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create
          </Button>
        </CreateOrganizationDialog>
      </CardContent>
    </Card>
  );
}