import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Pencil } from 'lucide-react';

interface Honor {
  title: string;
}

interface HonorsFormProps {
  honors: Honor[];
  setHonors: React.Dispatch<React.SetStateAction<Honor[]>>;
}

const HonorsForm: React.FC<HonorsFormProps> = ({ honors, setHonors }) => {
  const [currentHonor, setCurrentHonor] = useState<Honor>({ title: '' });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleInputChange = (value: string) => {
    setCurrentHonor({ title: value });
  };

  const handleAddOrUpdate = () => {
    if (honors.length >= 5 && editingIndex === null) {
      return;
    }

    if (editingIndex !== null) {
      const newHonors = [...honors];
      newHonors[editingIndex] = currentHonor;
      setHonors(newHonors);
      setEditingIndex(null);
    } else {
      setHonors([...honors, currentHonor]);
    }
    setCurrentHonor({ title: '' });
  };

  const handleEdit = (index: number) => {
    setCurrentHonor(honors[index]);
    setEditingIndex(index);
  };

  const handleRemove = (index: number) => {
    const newHonors = honors.filter((_, i) => i !== index);
    setHonors(newHonors);
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-[var(--g-hair)]">
        {honors.map((honor, index) => (
          <li key={index} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{honor.title}</p>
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

      <div className="flex gap-2 rounded-[18px] bg-[var(--g-soft)] p-4">
        <Input
          value={currentHonor.title}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Honor or award"
        />
        <Button type="button" onClick={handleAddOrUpdate} disabled={honors.length >= 5 && editingIndex === null} className="btn-ink shrink-0">
          {editingIndex !== null ? 'Save' : 'Add'}
        </Button>
      </div>
    </div>
  );
};

export default HonorsForm;
