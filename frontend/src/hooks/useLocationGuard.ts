import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProfile } from '@/context/ProfileContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export const useLocationGuard = () => {
  const { profile, profileNotFound, isLoading } = useProfile();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (location.pathname === '/dashboard/update-profile') return;
    if (location.pathname === '/profile-form') return;

    if (user?.role === 'admin') return;

    // 1. If no profile exists, redirect to profile creation
    if (profileNotFound) {
      toast.info("Please set up your profile to continue", {
        description: "You need to complete your profile before accessing the dashboard.",
        id: "profile-guard",
      });
      navigate('/profile-form', { replace: true });
      return;
    }

    if (!profile) return;

    // 2. Only alumni are required to have location
    if (user?.role !== "alumni") return;

    if (!profile.location?.city || !profile.location?.country) {
      toast.info("Location Required", {
        description: "Please update your profile with your current location to continue.",
        id: "location-guard",
      });
      navigate('/dashboard/update-profile', { replace: true });
    }
  }, [profile, profileNotFound, isLoading, navigate, location.pathname, user?.role]);
};
