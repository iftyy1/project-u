"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UNIVERSITIES } from "@/lib/universities";
import { Label } from "@/components/ui/label";

interface UniversitySelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function handleValueChange(onChange: (value: string) => void) {
  return (value: string | null) => {
    if (value) onChange(value);
  };
}

export function UniversitySelect({
  value,
  onChange,
  disabled,
}: UniversitySelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="university-select">University</Label>
      <Select value={value} onValueChange={handleValueChange(onChange)} disabled={disabled}>
        <SelectTrigger id="university-select" className="w-full">
          <SelectValue placeholder="Select your university" />
        </SelectTrigger>
        <SelectContent>
          {UNIVERSITIES.map((university) => (
            <SelectItem key={university.domain} value={university.name}>
              <div className="flex flex-col">
                <span>{university.name}</span>
                <span className="text-xs text-muted-foreground">
                  @{university.domain}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
