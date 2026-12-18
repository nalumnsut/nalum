import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventForm } from "@/components/events/EventForm";
import api from "@/lib/api";

const HostEvent = () => {
  const navigate = useNavigate();
  const [hostingAllowed, setHostingAllowed] = useState(true);
  const [checkingHosting, setCheckingHosting] = useState(true);

  useEffect(() => {
    api
      .get("/events/hosting-allowed")
      .then((res) => {
        if (res.data.success) setHostingAllowed(res.data.data.allowed);
      })
      .catch((error) => console.error("Error checking hosting status:", error))
      .finally(() => setCheckingHosting(false));
  }, []);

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
