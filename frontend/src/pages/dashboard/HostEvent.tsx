import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Glyph } from "@/components/dashboard/Glyph";
import { EmptyState } from "@/components/ui/EmptyState";
import { EventForm } from "@/components/events/EventForm";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { canHostEvents } from "@/lib/permissions";

const HostEvent = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canHost = canHostEvents(user?.role);
  const [hostingAllowed, setHostingAllowed] = useState(true);
  const [checkingHosting, setCheckingHosting] = useState(true);

  useEffect(() => {
    if (!canHost) return;
    api
      .get("/events/hosting-allowed")
      .then((res) => {
        if (res.data.success) setHostingAllowed(res.data.data.allowed);
      })
      .catch((error) => console.error("Error checking hosting status:", error))
      .finally(() => setCheckingHosting(false));
  }, [canHost]);

  // Reachable by URL: say so up front instead of after the form is filled in.
  if (!canHost) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <EmptyState
          icon={
            <span className="mx-auto flex justify-center">
              <Glyph name="events" size={40} />
            </span>
          }
          title="Hosting is limited for now"
          description="Events can currently be hosted by alumni and faculty."
          action={
            <Link to="/dashboard/events" className="btn-ink">
              <ArrowLeft className="h-4 w-4" />
              Back to Events
            </Link>
          }
        />
      </div>
    );
  }

  if (checkingHosting) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!hostingAllowed) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-[22px] border border-warning/30 bg-warning-subtle p-8 text-center">
          <Calendar className="mx-auto mb-3 h-8 w-8 text-warning" />
          <h1 className="mb-2 dash-h2">
            Event hosting is temporarily disabled
          </h1>
          <p className="text-[14px] text-muted-foreground">
            Administrators have paused alumni event submissions. Please check back
            later.
          </p>
          <Button
            onClick={() => navigate("/dashboard/events")}
            className="mt-5"
          >
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in text-foreground duration-300">
      <EventForm mode="create" />
    </div>
  );
};

export default HostEvent;
