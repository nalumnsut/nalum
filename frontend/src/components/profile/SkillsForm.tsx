import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface SkillsFormProps {
  skills: string[];
  setSkills: React.Dispatch<React.SetStateAction<string[]>>;
}

const SkillsForm: React.FC<SkillsFormProps> = ({ skills, setSkills }) => {
  const [skillInput, setSkillInput] = useState('');

  const handleAddSkill = () => {
    if (skillInput && skills.length < 6 && !skills.includes(skillInput)) {
      setSkills([...skills, skillInput]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <Input
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          placeholder="Add a skill"
          
        />
        <Button type="button" onClick={handleAddSkill} disabled={skills.length >= 6} className="btn-ink shrink-0">
          Add Skill
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {skills.map(skill => (
          <span key={skill} className="tag gap-1.5 pr-1.5">
            {skill}
            <button type="button" onClick={() => handleRemoveSkill(skill)} aria-label={`Remove ${skill}`} className="text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export default SkillsForm;