import { HiOutlineSearch, HiOutlineX } from 'react-icons/hi';

const SearchBar = ({ value, onChange }) => {
  return (
    <div className="search-bar">
      <HiOutlineSearch className="search-icon" />
      <input
        id="search-input"
        type="text"
        placeholder="Search notes..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {value && (
        <button className="search-clear" onClick={() => onChange('')}>
          <HiOutlineX />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
