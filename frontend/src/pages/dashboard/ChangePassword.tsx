import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import axios from "axios";
import { validatePassword, PASSWORD_REQUIREMENTS } from "@/lib/passwordPolicy";
import { cn } from "@/lib/utils";

import { useAuth } from "@/context/AuthContext";

const ChangePassword = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const hasPassword = user?.hasPassword;
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (hasPassword && !formData.currentPassword) {
      newErrors.currentPassword = "Current password is required";
    }

    if (!formData.newPassword) {
      newErrors.newPassword = "New password is required";
    } else {
      const passwordError = validatePassword(formData.newPassword);
      if (passwordError) {
        newErrors.newPassword = passwordError;
      } else if (formData.newPassword === formData.currentPassword) {
        newErrors.newPassword =
          "New password must be different from current password";
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password";
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await api.post("/auth/change-password", {
        currentPassword: hasPassword ? formData.currentPassword : "",
        newPassword: formData.newPassword,
      });

      toast.success("Password Updated", {
        description: "Your password has been updated successfully.",
      });

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      navigate("/dashboard/profile");
    } catch (error) {
      let message = "Failed to update password";
      if (axios.isAxiosError(error)) {
        message = error.response?.data?.message || message;
      }
      toast.error("Password Update Failed", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    cn("pl-10 pr-10", hasError && "ring-1 ring-destructive");

  return (
    <div className="animate-in fade-in duration-300 text-foreground pb-12 md:pb-16">
      <div className="max-w-[420px] space-y-5">
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate("/dashboard/profile")}
          className="h-8 -ml-3 px-3 text-[13px] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Profile
        </Button>

        <div>
          <h1 className="dash-h1">
            {hasPassword ? "Reset Password" : "Set Password"}
          </h1>
          <p className="dash-sub">
            {hasPassword ? "Enter your current password and choose a strong new one." : "Choose a strong password to secure your account."}
          </p>
        </div>

        <div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Current Password */}
            {hasPassword && (
              <div>
              <div className="mb-1.5 flex items-center justify-between">
                <Label htmlFor="currentPassword" className="field-label !mb-0">
                  Current Password
                </Label>
                <Link
                  to="/forgot-password"
                  className="text-[12px] text-muted-foreground hover:underline"
                >
                  Forgot current password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-[14px] h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="currentPassword"
                  type={showCurrent ? "text" : "password"}
                  placeholder="Enter your current password"
                  value={formData.currentPassword}
                  onChange={(e) =>
                    handleChange("currentPassword", e.target.value)
                  }
                  className={inputClass(!!errors.currentPassword)}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-[13px] rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={
                    showCurrent ? "Hide current password" : "Show current password"
                  }
                >
                  {showCurrent ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.currentPassword && (
                <p className="field-hint text-destructive">
                  {errors.currentPassword}
                </p>
              )}
            </div>
            )}

            {/* New Password */}
            <div>
              <Label htmlFor="newPassword" className="field-label">
                New Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-[14px] h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="newPassword"
                  type={showNew ? "text" : "password"}
                  placeholder="Enter a new password"
                  value={formData.newPassword}
                  onChange={(e) => handleChange("newPassword", e.target.value)}
                  className={inputClass(!!errors.newPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-[13px] rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={
                    showNew ? "Hide new password" : "Show new password"
                  }
                >
                  {showNew ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <p className="field-hint text-destructive">
                  {errors.newPassword}
                </p>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <Label htmlFor="confirmPassword" className="field-label">
                Confirm New Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-[14px] h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter your new password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    handleChange("confirmPassword", e.target.value)
                  }
                  className={inputClass(!!errors.confirmPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-[13px] rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="field-hint text-destructive">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Requirements Box */}
            <div className="border-t border-[var(--g-hair)] pt-5 text-[12.5px] text-muted-foreground space-y-2">
              <div className="flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                <span>Password Requirements</span>
              </div>
              <ul className="space-y-1.5 pl-6 list-disc">
                {PASSWORD_REQUIREMENTS.map((req) => (
                  <li key={req}>{req}</li>
                ))}
                <li>Must match in both new password fields</li>
                <li>Must be different from your current password</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-[var(--g-hair)] pt-5 md:flex-row md:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard/profile")}
                className="btn-gl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="btn-ink px-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  "Reset Password"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;