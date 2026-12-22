import React from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BRANCHES, CAMPUSES } from "@/constants/branches";
import BatchYearSelect from "@/components/BatchYearSelect";

interface GeneralInfoFormProps {
  batch: string;
  setBatch: (value: string) => void;
  branch: string;
  setBranch: (value: string) => void;
  campus: string;
  setCampus: (value: string) => void;
}

const GeneralInfoForm: React.FC<GeneralInfoFormProps> = ({
  batch,
  setBatch,
  branch,
  setBranch,
  campus,
  setCampus,
}) => {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">
      <div>
        <Label className="field-label" htmlFor="batch">Batch (Year of Entry)</Label>
        <BatchYearSelect
          id="batch"
          value={batch}
          onValueChange={setBatch}
          mode="student"
          placeholder="Select your batch"
        />
      </div>
      <div>
        <Label className="field-label" htmlFor="branch">Branch</Label>
        <Select onValueChange={setBranch} value={branch}>
          <SelectTrigger id="branch">
            <SelectValue placeholder="Select your branch" />
          </SelectTrigger>
          <SelectContent>
            {BRANCHES.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label className="field-label" htmlFor="campus">Campus</Label>
        <Select onValueChange={setCampus} value={campus}>
          <SelectTrigger id="campus">
            <SelectValue placeholder="Select your campus" />
          </SelectTrigger>
          <SelectContent>
            {CAMPUSES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default GeneralInfoForm;
