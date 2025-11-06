import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { getCountriesList, getStatesByCountry, getLGAsByState, formatGeographicPath } from "@/lib/africanGeography";
import { useState, useEffect } from "react";

interface CascadingGeographySelectProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

interface GeographicSelection {
  country?: string;
  state?: string;
  lga?: string;
}

export default function CascadingGeographySelect({ 
  value, 
  onChange,
  disabled = false 
}: CascadingGeographySelectProps) {
  const parseValue = (val?: string): GeographicSelection => {
    if (!val) return {};
    try {
      return JSON.parse(val);
    } catch {
      return {};
    }
  };

  const parsed = parseValue(value);
  const [selectedCountry, setSelectedCountry] = useState<string | undefined>(parsed.country);
  const [selectedState, setSelectedState] = useState<string | undefined>(parsed.state);
  const [selectedLGA, setSelectedLGA] = useState<string | undefined>(parsed.lga);

  const countries = getCountriesList();
  const states = selectedCountry ? getStatesByCountry(selectedCountry) : [];
  const lgas = selectedCountry && selectedState ? getLGAsByState(selectedCountry, selectedState) : [];

  useEffect(() => {
    const parsed = parseValue(value);
    setSelectedCountry(parsed.country);
    setSelectedState(parsed.state);
    setSelectedLGA(parsed.lga);
  }, [value]);

  const handleCountryChange = (countryCode: string) => {
    const newSelection = { country: countryCode };
    setSelectedCountry(countryCode);
    setSelectedState(undefined);
    setSelectedLGA(undefined);
    onChange(JSON.stringify(newSelection));
  };

  const handleStateChange = (stateCode: string) => {
    const currentSelection = parseValue(value);
    const newSelection = { country: currentSelection.country || selectedCountry, state: stateCode };
    setSelectedState(stateCode);
    setSelectedLGA(undefined);
    onChange(JSON.stringify(newSelection));
  };

  const handleLGAChange = (lga: string) => {
    const currentSelection = parseValue(value);
    const newSelection = { 
      country: currentSelection.country || selectedCountry,
      state: currentSelection.state || selectedState,
      lga 
    };
    setSelectedLGA(lga);
    onChange(JSON.stringify(newSelection));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Country</Label>
          <Select 
            value={selectedCountry} 
            onValueChange={handleCountryChange}
            disabled={disabled}
          >
            <SelectTrigger data-testid="select-country">
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country.code} value={country.code}>
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>State/Province</Label>
          <Select 
            value={selectedState} 
            onValueChange={handleStateChange}
            disabled={!selectedCountry || disabled}
          >
            <SelectTrigger data-testid="select-state">
              <SelectValue placeholder={selectedCountry ? "Select state" : "Select country first"} />
            </SelectTrigger>
            <SelectContent>
              {states.map((state) => (
                <SelectItem key={state.code} value={state.code}>
                  {state.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>LGA/District</Label>
          <Select 
            value={selectedLGA} 
            onValueChange={handleLGAChange}
            disabled={!selectedState || disabled}
          >
            <SelectTrigger data-testid="select-lga">
              <SelectValue placeholder={selectedState ? "Select LGA" : "Select state first"} />
            </SelectTrigger>
            <SelectContent>
              {lgas.map((lga) => (
                <SelectItem key={lga} value={lga}>
                  {lga}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedCountry && (
        <div className="text-sm text-muted-foreground" data-testid="text-geography-path">
          <span className="font-medium">Location:</span> {formatGeographicPath(selectedCountry, selectedState, selectedLGA)}
        </div>
      )}
    </div>
  );
}
