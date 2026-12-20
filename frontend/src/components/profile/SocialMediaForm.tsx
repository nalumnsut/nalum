import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Linkedin, Github, Instagram, Facebook, Link } from 'lucide-react';

// The types of social networks we support
type SocialNetwork = 'linkedin' | 'github' | 'instagram' | 'facebook' | 'website';

// The structure for a single social link
export interface SocialLink {
  network: SocialNetwork;
  url: string;
}

interface SocialMediaFormProps {
  socialLinks: SocialLink[];
  setSocialLinks: React.Dispatch<React.SetStateAction<SocialLink[]>>;
}

const ALL_NETWORKS: { name: SocialNetwork; icon: React.ReactNode }[] = [
  { name: 'linkedin', icon: <Linkedin className="h-5 w-5" /> },
  { name: 'github', icon: <Github className="h-5 w-5" /> },
  { name: 'instagram', icon: <Instagram className="h-5 w-5" /> },
  { name: 'facebook', icon: <Facebook className="h-5 w-5" /> },
  { name: 'website', icon: <Link className="h-5 w-5" /> },
];

const SocialMediaForm: React.FC<SocialMediaFormProps> = ({ socialLinks, setSocialLinks }) => {
  const [currentUrl, setCurrentUrl] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState<SocialNetwork | ''>( '');

  const availableNetworks = ALL_NETWORKS.filter(
    (net) => !socialLinks.some((link) => link.network === net.name)
  );

  const handleAddLink = () => {
    if (selectedNetwork && currentUrl) {
      setSocialLinks([...socialLinks, { network: selectedNetwork, url: currentUrl }]);
      setCurrentUrl('');
      setSelectedNetwork('');
    }
  };

  const handleRemoveLink = (networkToRemove: SocialNetwork) => {
    setSocialLinks(socialLinks.filter(link => link.network !== networkToRemove));
  };

  return (
    <div>
      <div className="flex flex-col gap-2 rounded-[18px] bg-[var(--g-soft)] p-4 md:flex-row">
        <Select onValueChange={(val) => setSelectedNetwork(val as SocialNetwork)} value={selectedNetwork}>
          <SelectTrigger >
            <SelectValue placeholder="Select a network" />
          </SelectTrigger>
          <SelectContent>
            {availableNetworks.map(net => (
              <SelectItem key={net.name} value={net.name}>
                <div className="flex items-center gap-2">
                  {net.icon}
                  <span className="capitalize">{net.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={currentUrl}
          onChange={(e) => setCurrentUrl(e.target.value)}
          placeholder="https://..."
          
        />
        <Button type="button" onClick={handleAddLink} disabled={!selectedNetwork || !currentUrl} className="btn-ink shrink-0">
          Add Link
        </Button>
      </div>

      <ul className="mb-4 divide-y divide-[var(--g-hair)]">
        {socialLinks.map((link) => (
          <li key={link.network} className="flex items-center gap-3 py-3">
            <span className="text-muted-foreground">{ALL_NETWORKS.find(n => n.name === link.network)?.icon}</span>
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-[13.5px] hover:underline">
              {link.url}
            </a>
            <Button type="button" onClick={() => handleRemoveLink(link.network)} className="btn-gl btn-icon h-9 w-9" aria-label="Remove">
              <X className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SocialMediaForm;