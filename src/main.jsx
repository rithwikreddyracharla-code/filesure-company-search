import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Papa from 'papaparse';
import Fuse from 'fuse.js';
import { Search, SlidersHorizontal, X, ChevronDown, ArrowUpRight, Building2, ShieldCheck, CalendarDays, MapPin, Hash, Clock3, FileSearch, RotateCcw, AlertCircle, Copy, ChevronLeft, ChevronRight } from 'lucide-react';
import './styles.css';

const formatINR = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
};
const formatDate = (value) => {
  if (!value) return '—';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};
const statusClass = (status) => status.toLowerCase().replaceAll(' ', '-');

function App() {
  const [companies, setCompanies] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All states');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  useEffect(() => {
    fetch('/companies.csv')
      .then((response) => { if (!response.ok) throw new Error('Could not load company data'); return response.text(); })
      .then((csv) => {
        const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true, dynamicTyping: false });
        setCompanies(parsed.data.map((row) => ({ ...row, old_name: row.old_name?.trim() || '' })));
      })
      .catch(() => setLoadError(true));
  }, []);

  const states = useMemo(() => [...new Set(companies.map((c) => c.state))].sort(), [companies]);
  const statuses = useMemo(() => [...new Set(companies.map((c) => c.status))].sort(), [companies]);

  const fuse = useMemo(() => new Fuse(companies, {
    keys: [
      { name: 'name', weight: 0.52 },
      { name: 'old_name', weight: 0.30 },
      { name: 'company_number', weight: 0.18 },
    ],
    threshold: 0.38,
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  }), [companies]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    let found = [];
    if (trimmed.length >= 2) {
      const termMatches = trimmed.split(/\s+/)
        .filter((term) => term.length >= 2)
        .map((term) => new Set(fuse.search(term).map(({ item }) => item.company_number)));

      found = fuse.search(trimmed)
        .filter(({ item }) => termMatches.every((matches) => matches.has(item.company_number)))
        .map(({ item, score }) => ({ ...item, score: score ?? 1 }));
    } else if (trimmed.length === 1) {
      found = [];
    } else {
      found = companies.map((c) => ({ ...c, score: 1 }));
    }

    if (stateFilter !== 'All states') found = found.filter((c) => c.state === stateFilter);
    if (statusFilter !== 'All statuses') found = found.filter((c) => c.status === statusFilter);

    if (sort === 'name') found.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'newest') found.sort((a, b) => b.incorporated.localeCompare(a.incorporated));
    if (sort === 'oldest') found.sort((a, b) => a.incorporated.localeCompare(b.incorporated));
    return found;
  }, [companies, fuse, query, stateFilter, statusFilter, sort]);

  useEffect(() => { setPage(1); }, [query, stateFilter, statusFilter, sort]);
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const visibleResults = results.slice((page - 1) * pageSize, page * pageSize);
  const activeFilters = (stateFilter !== 'All states' ? 1 : 0) + (statusFilter !== 'All statuses' ? 1 : 0);
  const clearAll = () => { setQuery(''); setStateFilter('All states'); setStatusFilter('All statuses'); setSort('relevance'); };
  const isLong = query.length > 120;
  const hasNoResults = query.trim().length >= 2 && results.length === 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="FileSure home">
          <span className="brand-mark"><span /></span>
          <span>filesure<span className="brand-dot">.</span></span>
        </a>
        <nav className="top-nav"><a className="nav-active" href="#search">Company search</a><a href="https://filesure.in" target="_blank" rel="noreferrer">About FileSure <ArrowUpRight size={14}/></a></nav>
        <div className="trust-note"><ShieldCheck size={16}/> Company records, made clear</div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="eyebrow"><span className="eyebrow-line"/> COMPANY INTELLIGENCE</div>
          <h1>Find the right<br/><em>company record.</em></h1>
          <p className="hero-copy">Search registered names, previous names or company numbers.<br className="desktop-break"/> Even if the spelling isn't quite right.</p>
          <div className="search-panel" id="search">
            <label className="search-label" htmlFor="company-search">SEARCH COMPANY RECORDS</label>
            <div className="search-row">
              <Search className="search-icon" size={21}/>
              <input id="company-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try a company name, CIN or old name…" maxLength={300} autoComplete="off" />
              {query && <button className="clear-query" onClick={() => setQuery('')} aria-label="Clear search"><X size={17}/></button>}
              <button className="filter-button" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen}><SlidersHorizontal size={17}/> Filters {activeFilters > 0 && <span className="filter-count">{activeFilters}</span>}<ChevronDown size={15} className={filtersOpen ? 'chevron-up' : ''}/></button>
            </div>
            {filtersOpen && <div className="filter-panel">
              <label>STATE<select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}><option>All states</option>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label>COMPANY STATUS<select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>All statuses</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label>
              <button className="reset-button" onClick={clearAll}><RotateCcw size={14}/> Reset all</button>
            </div>}
            <div className="search-foot"><span><span className="live-dot"/> Search across {companies.length || '…'} company records</span><span>Names · Former names · CIN</span></div>
          </div>
          <div className="quick-hints"><span>POPULAR SEARCHES</span><button onClick={() => setQuery('Tata')}>Tata</button><button onClick={() => setQuery('Logistics')}>Logistics</button><button onClick={() => setQuery('U65999MH')}>Company number</button></div>
        </section>

        <section className="results-section">
          <div className="results-heading">
            <div><div className="section-kicker">DIRECTORY</div><h2>{query.trim() ? 'Search results' : 'Company records'}</h2></div>
            <div className="results-tools"><span className="result-count">{results.length.toLocaleString('en-IN')} <span>results</span></span><label className="sort-wrap">SORT BY <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="relevance">Relevance</option><option value="name">Company name</option><option value="newest">Recently incorporated</option><option value="oldest">Oldest first</option></select></label></div>
          </div>

          {loadError ? <div className="empty-state"><AlertCircle size={28}/><h3>Company records couldn't be loaded</h3><p>Refresh the page to try again. If the issue continues, the data file may be unavailable.</p><button className="primary-small" onClick={() => window.location.reload()}>Reload records</button></div>
          : isLong ? <div className="empty-state"><AlertCircle size={28}/><h3>That's a very long search</h3><p>Try a shorter company name, a previous name or the company number (CIN).</p><button className="primary-small" onClick={() => setQuery(query.slice(0, 80))}>Shorten search</button></div>
          : query.trim().length === 1 ? <div className="empty-state"><Search size={28}/><h3>Keep typing to search</h3><p>Enter at least 2 characters to find matching company records.</p></div>
          : hasNoResults ? <div className="empty-state"><FileSearch size={30}/><h3>No matching companies found</h3><p>We couldn't find a record for <strong>“{query.trim()}”</strong>. Check the spelling or try a shorter part of the name.</p><div className="try-list"><span>Try searching by:</span><button onClick={() => setQuery(query.trim().split(/\s+/)[0])}>A shorter name</button><button onClick={() => setQuery('')}>Browsing all companies</button></div></div>
          : results.length === 0 ? <div className="loading-state">Loading company records…</div>
          : <div className="table-wrap">
            <table>
              <thead><tr><th>COMPANY</th><th>COMPANY NUMBER</th><th>REGISTERED IN</th><th>INCORPORATED</th><th>STATUS</th><th>PAID-UP CAPITAL</th><th></th></tr></thead>
              <tbody>{visibleResults.map((company) => <tr key={company.company_number}>
                <td><div className="company-cell"><div className="company-avatar"><Building2 size={17}/></div><div><div className="company-name">{company.name}</div>{company.old_name && <div className="old-name">Previously <span>{company.old_name}</span></div>}</div></div></td>
                <td><span className="cin">{company.company_number}</span></td>
                <td><span className="state-cell"><MapPin size={13}/>{company.state}</span></td>
                <td><span className="date-cell"><CalendarDays size={13}/>{formatDate(company.incorporated)}</span></td>
                <td><span className={`status ${statusClass(company.status)}`}><span/>{company.status}</span></td>
                <td><span className="capital">{formatINR(company.paid_up_capital_inr)}</span></td>
                <td><button className="row-action" title={`Copy ${company.company_number}`} aria-label={`Copy company number ${company.company_number}`} onClick={() => { navigator.clipboard?.writeText(company.company_number); }}><Copy size={14}/></button></td>
              </tr>)}</tbody>
            </table>
            {results.length > pageSize && <div className="pagination"><span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} of {results.length.toLocaleString('en-IN')}</span><div><button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} aria-label="Previous page"><ChevronLeft size={16}/></button><span>Page {page} of {pageCount}</span><button disabled={page === pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))} aria-label="Next page"><ChevronRight size={16}/></button></div></div>}
          </div>}
          <div className="results-note"><ShieldCheck size={15}/> <span>Records in this demonstration are from the supplied sample dataset.</span><span className="note-right">Updated for this project</span></div>
        </section>
      </main>
      <footer><div className="footer-brand"><span className="brand-mark small"><span/></span> filesure<span className="brand-dot">.</span></div><span>Company information, without the guesswork.</span><span>© 2026 FileSure · Demo project</span></footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
