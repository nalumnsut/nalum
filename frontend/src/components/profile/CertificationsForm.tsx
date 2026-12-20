import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Pencil } from 'lucide-react';

interface Certification {
  title: string;
}

interface CertificationsFormProps {
  certifications: Certification[];
  setCertifications: React.Dispatch<React.SetStateAction<Certification[]>>;
}

const CertificationsForm: React.FC<CertificationsFormProps> = ({ certifications, setCertifications }) => {
  const [currentCertification, setCurrentCertification] = useState<Certification>({ title: '' });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleInputChange = (value: string) => {
    setCurrentCertification({ title: value });
  };

  const handleAddOrUpdate = () => {
    if (certifications.length >= 5 && editingIndex === null) {
      return;
    }

    if (editingIndex !== null) {
      const newCertifications = [...certifications];
      newCertifications[editingIndex] = currentCertification;
      setCertifications(newCertifications);
      setEditingIndex(null);
    } else {
      setCertifications([...certifications, currentCertification]);
    }
    setCurrentCertification({ title: '' });
  };

  const handleEdit = (index: number) => {
    setCurrentCertification(certifications[index]);
    setEditingIndex(index);
  };

  const handleRemove = (index: number) => {
    const newCertifications = certifications.filter((_, i) => i !== index);
    setCertifications(newCertifications);
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-[var(--g-hair)]">
        {certifications.map((cert, index) => (
          <li key={index} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-extrabold [overflow-wrap:anywhere]">{cert.title}</p>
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
          value={currentCertification.title}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Certification title"
        />
        <Button type="button" onClick={handleAddOrUpdate} disabled={certifications.length >= 5 && editingIndex === null} className="btn-ink shrink-0">
          {editingIndex !== null ? 'Save' : 'Add'}
        </Button>
      </div>
    </div>
  );
};

export default CertificationsForm;
