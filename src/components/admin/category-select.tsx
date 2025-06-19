"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface CategorySelectProps {
  value: string;
  onValueChange: (value: string) => void;
  categories: Category[];
  placeholder?: string;
}

export default function CategorySelect({
  value,
  onValueChange,
  categories,
  placeholder = "Kategori seçin...",
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const { theme } = useAdminTheme();

  const selectedCategory = categories.find((category) => category.id === value);

  // Filter categories based on search
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={`w-full justify-between ${
            theme === "dark"
              ? "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              : "bg-white border-gray-300 text-gray-900 hover:bg-gray-50"
          }`}
        >
          <span className="truncate">
            {selectedCategory ? selectedCategory.name : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={`w-[--radix-popover-trigger-width] p-0 ${
          theme === "dark"
            ? "bg-gray-700 border-gray-600"
            : "bg-white border-gray-300"
        }`}
      >
        <Command className={`${theme === "dark" ? "bg-gray-700" : "bg-white"}`}>
          <div
            className={`flex items-center border-b px-3 ${
              theme === "dark" ? "border-gray-600" : "border-gray-200"
            }`}
          >
            <Search
              className={`mr-2 h-4 w-4 shrink-0 opacity-50 ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            />
            <input
              className={`flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
                theme === "dark"
                  ? "text-white placeholder:text-gray-400"
                  : "text-gray-900 placeholder:text-gray-500"
              }`}
              placeholder="Kategori ara..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
          <CommandList
            className={`${theme === "dark" ? "bg-gray-700" : "bg-white"}`}
          >
            <CommandEmpty
              className={`py-6 text-center text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Kategori bulunamadı.
            </CommandEmpty>
            <CommandGroup>
              {filteredCategories.map((category) => (
                <CommandItem
                  key={category.id}
                  value={category.id}
                  onSelect={(currentValue: string) => {
                    onValueChange(currentValue === value ? "" : currentValue);
                    setOpen(false);
                    setSearchValue("");
                  }}
                  className={`cursor-pointer ${
                    theme === "dark"
                      ? "text-white hover:bg-gray-600 aria-selected:bg-gray-600"
                      : "text-gray-900 hover:bg-gray-100 aria-selected:bg-gray-100"
                  }`}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === category.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">{category.name}</span>
                    <span
                      className={`text-xs ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}
                    >
                      /{category.slug}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
