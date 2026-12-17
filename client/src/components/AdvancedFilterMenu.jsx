import React from 'react'

/**
 * RentNest advanced filter dropdown.
 * Pass the existing App.jsx filter state and setters as props.
 */
export default function AdvancedFilterMenu({
  filterLocation, setFilterLocation,
  filterCity, setFilterCity,
  filterLocality, setFilterLocality,
  filterType, setFilterType,
  filterCategory, setFilterCategory,
  filterPurpose, setFilterPurpose,
  filterBedrooms, setFilterBedrooms,
  filterFurnishing, setFilterFurnishing,
  filterAvailability, setFilterAvailability,
  minRent, setMinRent,
  maxRent, setMaxRent,
  sortPrice, setSortPrice,
  handleClearFilters,
  filteredCount = 0,
}) {
  const activeCount = [filterLocation, filterCity, filterLocality, filterType,
    filterCategory, filterPurpose, filterBedrooms, filterFurnishing,
    filterAvailability, minRent, maxRent, sortPrice].filter(Boolean).length

  return (
    <section className="rn-filter-panel" aria-label="Property filters">
      <div className="rn-filter-toolbar">
        <div>
          <span className="rn-eyebrow">FIND YOUR MATCH</span>
          <h3>Refine your search</h3>
          <p>{filteredCount} properties match your search</p>
        </div>
        <details className="rn-filter-dropdown">
          <summary>
            <span aria-hidden="true">☷</span> Filters
            {activeCount > 0 && <span className="rn-filter-count">{activeCount}</span>}
            <span className="rn-chevron" aria-hidden="true">⌄</span>
          </summary>
          <div className="rn-filter-popover">
            <div className="rn-filter-popover-heading">
              <div><strong>Advanced filters</strong><small>Choose what matters to you</small></div>
              <button type="button" className="rn-clear-filters" onClick={handleClearFilters}>Clear all</button>
            </div>
            <div className="rn-filter-fields">
              <label>Location<input value={filterLocation} onChange={e => setFilterLocation(e.target.value)} placeholder="Area or landmark" /></label>
              <label>City<input value={filterCity} onChange={e => setFilterCity(e.target.value)} placeholder="Enter city" /></label>
              <label>Locality<input value={filterLocality} onChange={e => setFilterLocality(e.target.value)} placeholder="Enter locality" /></label>
              <label>Property type<select value={filterType} onChange={e => setFilterType(e.target.value)}><option value="">All types</option><option>House</option><option>Apartment</option><option>Villa</option><option>Office</option><option>Shop</option><option>Plot</option></select></label>
              <label>Category<select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}><option value="">All categories</option><option>Residential</option><option>Commercial</option><option>Land / Plot</option></select></label>
              <label>Listing purpose<select value={filterPurpose} onChange={e => setFilterPurpose(e.target.value)}><option value="">Rent or sale</option><option>Rent</option><option>Sale</option></select></label>
              <label>Bedrooms<select value={filterBedrooms} onChange={e => setFilterBedrooms(e.target.value)}><option value="">Any BHK</option><option value="1">1 BHK</option><option value="2">2 BHK</option><option value="3">3 BHK</option><option value="4">4+ BHK</option></select></label>
              <label>Furnishing<select value={filterFurnishing} onChange={e => setFilterFurnishing(e.target.value)}><option value="">Any furnishing</option><option>Furnished</option><option>Semi-Furnished</option><option>Unfurnished</option></select></label>
              <label>Availability<select value={filterAvailability} onChange={e => setFilterAvailability(e.target.value)}><option value="">Any status</option><option>Available</option><option>Unavailable</option></select></label>
              <label>Minimum price (₹)<input type="number" min="0" value={minRent} onChange={e => setMinRent(e.target.value)} placeholder="Min price" /></label>
              <label>Maximum price (₹)<input type="number" min="0" value={maxRent} onChange={e => setMaxRent(e.target.value)} placeholder="Max price" /></label>
              <label>Sort by price<select value={sortPrice} onChange={e => setSortPrice(e.target.value)}><option value="">Recommended</option><option value="low-high">Price: low to high</option><option value="high-low">Price: high to low</option></select></label>
            </div>
            <p className="rn-filter-hint">Filters update the property results as you change them.</p>
          </div>
        </details>
      </div>
    </section>
  )
}
