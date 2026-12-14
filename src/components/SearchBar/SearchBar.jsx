import { useRef } from 'react';
import './SearchBar.css';

function SearchBar({ value, onChange, onClear, placeholder = 'Search for recipes, ingredients...' }) {
  const inputRef = useRef(null);

  function handleClear() {
    if (onClear) {
      onClear();
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  return (
    <div className="search-bar">
      <span className="search-icon" aria-hidden="true">🔍</span>
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        className="searchInput"
        value={value}
        onChange={onChange}
      />
      {value && (
        <button type="button" className="search-clear-btn" onClick={handleClear} aria-label="Clear search">
          ✕
        </button>
      )}
    </div>
  );
}

export default SearchBar;
