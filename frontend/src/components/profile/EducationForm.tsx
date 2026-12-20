import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, Pencil } from 'lucide-react';

interface Education {
  institution: string;
  degree: string;
  duration: string;
}

interface EducationFormProps {
  education: Education[];
  setEducation: React.Dispatch<React.SetStateAction<Education[]>>;
}

const EducationForm: React.FC<EducationFormProps> = ({ education, setEducation }) => {
  const [currentEducation, setCurrentEducation] = useState<Education>({ institution: '', degree: '', duration: '' });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleInputChange = (field: keyof Education, value: string) => {
    setCurrentEducation(prev => ({ ...prev, [field]: value }));
  };

  const handleAddOrUpdate = () => {
    if (editingIndex !== null) {
      const newEducation = [...education];
      newEducation[editingIndex] = currentEducation;
      setEducation(newEducation);
      setEditingIndex(null);
    } else {
      setEducation([...education, currentEducation]);
    }
    setCurrentEducation({ institution: '', degree: '', duration: '' });
  };

  const handleEdit = (index: number) => {
    setCurrentEducation(education[index]);
    setEditingIndex(index);
  };

  const handleRemove = (index: number) => {
    const newEducation = education.filter((_, i) => i !== index);
    setEducation(newEducation);
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-[var(--g-hair)]">
        {education.map((edu, index) => (
          <li key={index} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{edu.institution}</p>
              <p className="text-[13.5px]">{edu.degree}</p>
              <p className="text-[12.5px] text-muted-foreground">{edu.duration}</p>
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
          <Label htmlFor="institution" className="field-label">Institution</Label>
          <Input id="institution" value={currentEducation.institution} onChange={(e) => handleInputChange('institution', e.target.value)} />
        </div>
        <div>
          <Label htmlFor="degree" className="field-label">Degree</Label>
          <Input id="degree" value={currentEducation.degree} onChange={(e) => handleInputChange('degree', e.target.value)} />
        </div>
        <div>
          <Label htmlFor="duration" className="field-label">Duration</Label>
          <Input id="duration" value={currentEducation.duration} onChange={(e) => handleInputChange('duration', e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 md:col-span-2">
          <Button type="button" onClick={handleAddOrUpdate} className="btn-ink">
            {editingIndex !== null ? 'Save' : 'Add education'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EducationForm;
