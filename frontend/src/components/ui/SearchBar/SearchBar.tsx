import { useEffect, useState } from 'react';
import styles from './SearchBar.module.css';
import Button from '../Button/Button';
import { SearchIcon, XIcon } from 'lucide-react';

interface SearchBarProps {
  placeholder?: string;
  onSearch: (search: string) => void;
  debounceMs?: number;
  maxInputSize?: number;
  className?: string;
}

export default function SearchBar({
  placeholder = 'Search...',
  onSearch,
  debounceMs = 300,
  maxInputSize = 30,
  className = '',
}: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(searchTerm.trim());
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [searchTerm, debounceMs, onSearch]);

  const handleClear = () => {
    setSearchTerm('');
    onSearch('');
  };

  return (
    <label className={`${styles.searchWrapper} ${className} flex-row`}>
      <SearchIcon className={styles.searchIcon} aria-hidden="true" />
      <input
        className={styles.input}
        type="text"
        value={searchTerm}
        maxLength={maxInputSize}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
      />
      {searchTerm && (
        <Button
          onClick={handleClear}
          className={styles.clearButton}
          aria-label="Clear search"
          title="Clear search"
        >
          <XIcon className={styles.closeIcon} aria-hidden="true" />
        </Button>
      )}
    </label>
  );
}
