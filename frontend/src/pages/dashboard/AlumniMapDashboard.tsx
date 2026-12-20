import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import AlumniMap from "@/components/home/AlumniMap";

const AlumniMapDashboard = () => (
  <div className="animate-in fade-in duration-500 text-foreground">
    <Link
      to="/dashboard/alumni"
      className="mb-3 inline-flex items-center gap-1 text-[13px] font-bold text-muted-foreground hover:text-foreground"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      Network
    </Link>
    <header className="mb-5">
      <h1 className="dash-h1">Alumni map</h1>
      <p className="dash-sub">See where NSUT alumni are around the world.</p>
    </header>
    <AlumniMap embedded />
  </div>
);

export default AlumniMapDashboard;
