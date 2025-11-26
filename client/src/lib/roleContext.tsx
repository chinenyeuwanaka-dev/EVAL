import { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "citizen" | "senator" | "councillor" | "donor" | "partner" | "admin";

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem("userRole");
    return (saved as UserRole) || "citizen";
  });

  const handleSetRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem("userRole", newRole);
  };

  return (
    <RoleContext.Provider value={{ role, setRole: handleSetRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within RoleProvider");
  }
  return context;
}

export const roleDescriptions: Record<UserRole, { name: string; description: string }> = {
  citizen: { name: "Citizen", description: "Submit feedback and participate in proposals" },
  senator: { name: "Senator", description: "View trends, sentiment analysis, and policy insights" },
  councillor: { name: "Councillor", description: "Manage local issues and track resolutions" },
  donor: { name: "Donor", description: "Monitor program outcomes and impact metrics" },
  partner: { name: "Partner", description: "Collaborate on initiatives and shared insights" },
  admin: { name: "Admin", description: "Full platform access and administration" },
};
