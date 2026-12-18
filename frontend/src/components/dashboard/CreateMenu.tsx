import { useNavigate } from "react-router-dom";
import { ChevronDown, Plus } from "lucide-react";
import { CREATE_ITEMS } from "@/components/dashboard/createItems";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


// The one "make something" entry point: a lit-ink button that opens a short
// menu, so Home doesn't carry a separate button per thing you can create.
export const CreateMenu = () => {
  const navigate = useNavigate();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="btn-ink pl-3.5 pr-3 data-[state=open]:brightness-125">
        <Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
        Create
        <ChevronDown className="h-3.5 w-3.5 opacity-70" strokeWidth={2.4} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-2xl p-1.5">
        {CREATE_ITEMS.map(({ to, icon: Icon, label, hint }) => (
          <DropdownMenuItem
            key={to}
            onSelect={() => navigate(to)}
            className="flex cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2"
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[13.5px] font-bold text-foreground">{label}</span>
              <span className="block text-[12px] text-muted-foreground">{hint}</span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CreateMenu;
