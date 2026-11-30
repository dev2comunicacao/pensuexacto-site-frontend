import type { ReactNode } from "react";

export interface ChangePasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

export interface SecurityItemProps {
  title: string;
  description: string;
  action: ReactNode;
  hasDivider?: boolean;
  className?: string;
}

export interface ChangePasswordModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface SecurityProps {
  className?: string;
}
