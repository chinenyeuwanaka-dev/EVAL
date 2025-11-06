import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Search, X, CalendarIcon, Filter } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

interface FilterPanelProps {
  onFilterChange?: (filters: any) => void;
  sources?: any[];
}

export default function FilterPanel({ onFilterChange, sources = [] }: FilterPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sentiment, setSentiment] = useState<string>("");
  const [source, setSource] = useState<string>("");
  const [region, setRegion] = useState<string>("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const applyFilters = () => {
    const filters = { searchTerm, sentiment, source, region, dateRange };
    onFilterChange?.(filters);
    
    const active = [];
    if (sentiment) active.push(`Sentiment: ${sentiment}`);
    if (source) active.push(`Source: ${source}`);
    if (region) active.push(`Region: ${region}`);
    if (dateRange.from) active.push(`Date: ${format(dateRange.from, 'MMM d, yyyy')}`);
    setActiveFilters(active);
    
    console.log('Filters applied:', filters);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSentiment("");
    setSource("");
    setRegion("");
    setDateRange({});
    setActiveFilters([]);
    onFilterChange?.({});
    console.log('Filters cleared');
  };

  return (
    <Card className="p-6" data-testid="card-filter-panel">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          <h3 className="text-lg font-semibold">Filters</h3>
        </div>
        {activeFilters.length > 0 && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFilters}
            data-testid="button-clear-filters"
          >
            Clear all
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search Feedback</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sentiment">Sentiment</Label>
          <Select value={sentiment} onValueChange={setSentiment}>
            <SelectTrigger id="sentiment" data-testid="select-sentiment">
              <SelectValue placeholder="All sentiments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sentiments</SelectItem>
              <SelectItem value="Positive">Positive</SelectItem>
              <SelectItem value="Neutral">Neutral</SelectItem>
              <SelectItem value="Negative">Negative</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="source">Source</Label>
          <Select value={source} onValueChange={setSource}>
            <SelectTrigger id="source" data-testid="select-source">
              <SelectValue placeholder="All sources" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sources</SelectItem>
              {sources.map((src: any) => (
                <SelectItem key={src.id} value={src.name}>
                  {src.name}
                </SelectItem>
              ))}
              {sources.length === 0 && (
                <SelectItem value="Web Form">Web Form</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="region">Region</Label>
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger id="region" data-testid="select-region">
              <SelectValue placeholder="All regions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All regions</SelectItem>
              <SelectItem value="Lower Hutt">Lower Hutt</SelectItem>
              <SelectItem value="Upper Hutt">Upper Hutt</SelectItem>
              <SelectItem value="Wellington CBD">Wellington CBD</SelectItem>
              <SelectItem value="Porirua">Porirua</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Date Range</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="w-full justify-start text-left font-normal"
                data-testid="button-date-picker"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.from ? (
                  format(dateRange.from, 'MMM d, yyyy')
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={dateRange.from}
                onSelect={(date) => setDateRange({ from: date })}
              />
            </PopoverContent>
          </Popover>
        </div>

        <Button 
          className="w-full" 
          onClick={applyFilters}
          data-testid="button-apply-filters"
        >
          Apply Filters
        </Button>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-4 pt-4 border-t">
          <p className="text-sm font-medium mb-2">Active Filters:</p>
          <div className="flex flex-wrap gap-2">
            {activeFilters.map((filter, idx) => (
              <Badge key={idx} variant="secondary" data-testid={`badge-active-filter-${idx}`}>
                {filter}
                <X className="w-3 h-3 ml-1 cursor-pointer" />
              </Badge>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
