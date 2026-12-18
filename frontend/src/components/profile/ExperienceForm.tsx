import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, Pencil } from 'lucide-react';

interface Experience {
  company: string;
  role: string;
  duration: string;
}

interface ExperienceFormProps {
  experience: Experience[];
  setExperience: React.Dispatch<React.SetStateAction<Experience[]>>;
}

const ExperienceForm: React.FC<ExperienceFormProps> = ({ experience, setExperience }) => {
  const [currentExperience, setCurrentExperience] = useState<Experience>({ company: '', role: '', duration: '' });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleInputChange = (field: keyof Experience, value: string) => {
    setCurrentExperience(prev => ({ ...prev, [field]: value }));
  };

  const handleAddOrUpdate = () => {
    if (editingIndex !== null) {
      const newExperience = [...experience];
      newExperience[editingIndex] = currentExperience;
      setExperience(newExperience);
      setEditingIndex(null);
    } else {
      setExperience([...experience, currentExperience]);
    }
    setCurrentExperience({ company: '', role: '', duration: '' });
  };

  const handleEdit = (index: number) => {
    setCurrentExperience(experience[index]);
    setEditingIndex(index);
  };

  const handleRemove = (index: number) => {
    const newExperience = experience.filter((_, i) => i !== index);
    setExperience(newExperience);
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-[var(--g-hair)]">
        {experience.map((exp, index) => (
          <li key={index} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{exp.company}</p>
              <p className="text-[13.5px]">{exp.role}</p>
              <p className="text-[12.5px] text-muted-foreground">{exp.duration}</p>
            </div>
            <Button type="button" onClick={() => handleEdit(index)} className="btn-gl btn-icon h-9 w-9" aria-label="Edit">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button type="button" onClick={() => handleRemove(index)} className="btn-gl btn-icon h-9 w-9" aria-label="Remove">
              <X className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 rounded-[18px] bg-[var(--g-soft)] p-4 md:grid-cols-2">
        <div>
          <Label htmlFor="company" className="field-label">Company</Label>
          <Input id="company" value={currentExperience.company} onChange={(e) => handleInputChange('company', e.target.value)} />
        </div>
        <div>
          <Label htmlFor="role" className="field-label">Role</Label>
          <Input id="role" value={currentExperience.role} onChange={(e) => handleInputChange('role', e.target.value)} />
        </div>
        <div>
          <Label htmlFor="duration" className="field-label">Duration</Label>
          <Input id="duration" value={currentExperience.duration} onChange={(e) => handleInputChange('duration', e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 md:col-span-2">
          <Button type="button" onClick={handleAddOrUpdate} className="btn-ink">
            {editingIndex !== null ? 'Save' : 'Add experience'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ExperienceForm;
