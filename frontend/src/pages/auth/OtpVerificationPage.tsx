import EmailVerification from "@/components/signup/EmailVerification";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, ArrowLeft } from "lucide-react";
import nsutCampusHero from "@/assets/hero.webp";
import { useAuth } from "@/context/AuthContext";

const OtpVerificationPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const [verified, setVerified] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const { setAuth } = useAuth();

  useEffect(() => {
    if (!email) {
      toast.error("Session expired. Please sign up again.");
      navigate("/signup", { replace: true });
    }
  }, [email, navigate]);

  const handleEmailVerified = (authData?: {
    access_token: string;
    user: {
      id: string;
      name: string;
      email: string;
      role: "admin" | "alumni" | "student" | "faculty";
      email_verified: boolean;
      profileCompleted: boolean;
      verified_alumni: boolean;
    };
  }) => {
    setVerified(true);

    if (authData) {
      // Auto-login: set auth context with the tokens from verification
      setAuth(authData.access_token, authData.user);

      // Auto-redirect to profile form (or dashboard if profile already completed) after a brief success message
      const targetPath = authData.user.profileCompleted ? "/dashboard" : "/profile-form";
      setIsRedirecting(true);
      setTimeout(() => {
        navigate(targetPath, { replace: true });
      }, 1500);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-var(--header-h,0px))] w-full lg:grid lg:grid-cols-2">
      {/* Left Column */}
      <div className="relative hidden lg:flex flex-col items-start justify-end p-10">
        <img
          src={nsutCampusHero}
          alt="NSUT Campus"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />


        <div className="relative z-10 text-white">
          <h1 className="text-4xl font-serif font-bold">Almost There!</h1>
          <p className="mt-2 max-w-md text-lg text-white/80">
            Verify your email address to complete your registration.
          </p>
        </div>
      </div>

      {/* Right Column */}
      <div className="relative flex items-center justify-center py-12 px-4 bg-gray-50 min-h-[calc(100dvh-var(--header-h,0px))] lg:min-h-full">
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 z-20 p-2 text-nsut-maroon hover:text-nsut-maroon/80 transition-colors bg-white/80 rounded-full shadow-sm" aria-label="Go back">
          <ArrowLeft className="h-6 w-6 text-red-600" />
        </button>
        <div className="relative z-10 w-full max-w-md space-y-8">

          {/* Header */}
          {verified ? (
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                Email Verified Successfully!
              </h2>
              {isRedirecting ? (
                <div className="mt-3 flex items-center justify-center gap-2 text-gray-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <p>Setting up your profile...</p>
                </div>
              ) : (
                <p className="text-gray-600">
                  You can now sign in to your account.
                </p>
              )}
            </div>
          ) : (
            <>
              <h2 className="text-center text-3xl font-bold text-gray-900">
                Verify Your Email
              </h2>
              <p className="mt-2 text-center text-gray-600">
                Click Send OTP to receive a verification code at{" "}
                <span className="font-semibold text-nsut-maroon">{email}</span>
              </p>
            </>
          )}

          {/* Content */}
          {verified ? (
            !isRedirecting && (
              <Button
                onClick={() => navigate("/login")}
                className="w-full h-12 bg-nsut-maroon text-white font-semibold text-lg"
              >
                Go to Login
              </Button>
            )
          ) : (
            <EmailVerification
              email={email || ""}
              onEmailChange={() => { }}
              onVerified={handleEmailVerified}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default OtpVerificationPage;
