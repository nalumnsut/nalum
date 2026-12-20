import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Pencil } from 'lucide-react';

interface Publication {
  title: string;
}

interface PublicationsFormProps {
  publications: Publication[];
  setPublications: React.Dispatch<React.SetStateAction<Publication[]>>;
}

const PublicationsForm: React.FC<PublicationsFormProps> = ({ publications, setPublications }) => {
  const [currentPublication, setCurrentPublication] = useState<Publication>({ title: '' });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleInputChange = (value: string) => {
    setCurrentPublication({ title: value });
  };

  const handleAddOrUpdate = () => {
    if (publications.length >= 5 && editingIndex === null) {
      // Optionally, show a toast or message that the limit is reached
      return;
    }

    if (editingIndex !== null) {
      const newPublications = [...publications];
      newPublications[editingIndex] = currentPublication;
      setPublications(newPublications);
      setEditingIndex(null);
    } else {
      setPublications([...publications, currentPublication]);
    }
    setCurrentPublication({ title: '' });
  };

  const handleEdit = (index: number) => {
    setCurrentPublication(publications[index]);
    setEditingIndex(index);
  };

  const handleRemove = (index: number) => {
    const newPublications = publications.filter((_, i) => i !== index);
    setPublications(newPublications);
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-[var(--g-hair)]">
        {publications.map((pub, index) => (
          <li key={index} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{pub.title}</p>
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
          value={currentPublication.title}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Publication title"
        />
        <Button type="button" onClick={handleAddOrUpdate} disabled={publications.length >= 5 && editingIndex === null} className="btn-ink shrink-0">
          {editingIndex !== null ? 'Save' : 'Add'}
        </Button>
      </div>
    </div>
  );
};

export default PublicationsForm;
