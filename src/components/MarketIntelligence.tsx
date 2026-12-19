import React, { useState } from 'react';
import { CountryIntelligence, CityIntelligence, ServiceIntelligence, Watchlist } from '../types';
import { 
  Globe, Building, Briefcase, Search, Filter, Star, Sparkles, 
  MapPin, TrendingUp, DollarSign, Languages, Info, ArrowUpDown 
} from 'lucide-react';

interface MarketIntelligenceProps {
  countries: CountryIntelligence[];
  cities: CityIntelligence[];
  services: ServiceIntelligence[];
  watchlist: Watchlist;
  onToggleWatchlist: (type: 'countries' | 'cities' | 'services', id: string) => void;
}

export default function MarketIntelligence({
  countries,
  cities,
  services,
  watchlist,
  onToggleWatchlist
}: MarketIntelligenceProps) {
  
  const [activeModule, setActiveModule] = useState<'countries' | 'cities' | 'services'>('countries');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDemand, setFilterDemand] = useState<string>('all');
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const [selectedCountry, setSelectedCountry] = useState<CountryIntelligence | null>(countries[3] || null); // Default UAE
  const [selectedCity, setSelectedCity] = useState<CityIntelligence | null>(cities[3] || null); // Default Dubai
  const [selectedService, setSelectedService] = useState<ServiceIntelligence | null>(services[9] || null); // Default AI Automation

  // Sorting Handler
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filter & Search Countries
  const filteredCountries = countries.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.recommendedServices.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesDemand = filterDemand === 'all' || 
                          (filterDemand === 'high' && c.demandScore >= 85) ||
                          (filterDemand === 'medium' && c.demandScore >= 70 && c.demandScore < 85);
    return matchesSearch && matchesDemand;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortField === 'name') comparison = a.name.localeCompare(b.name);
    else if (sortField === 'demandScore') comparison = a.demandScore - b.demandScore;
    else if (sortField === 'opportunityScore') comparison = a.opportunityScore - b.opportunityScore;
    else if (sortField === 'gdp') comparison = a.gdp.localeCompare(b.gdp);
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Filter & Search Cities
  const filteredCities = cities.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.countryName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDemand = filterDemand === 'all' || 
                          (filterDemand === 'high' && c.opportunityScore >= 90) ||
                          (filterDemand === 'medium' && c.opportunityScore >= 75 && c.opportunityScore < 90);
    return matchesSearch && matchesDemand;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortField === 'name') comparison = a.name.localeCompare(b.name);
    else if (sortField === 'opportunityScore') comparison = a.opportunityScore - b.opportunityScore;
    else if (sortField === 'businessActivityScore') comparison = a.businessActivityScore - b.businessActivityScore;
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Filter & Search Services
  const filteredServices = services.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDemand = filterDemand === 'all' || s.demand.toLowerCase().includes(filterDemand.toLowerCase());
    return matchesSearch && matchesDemand;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortField === 'name') comparison = a.name.localeCompare(b.name);
    else if (sortField === 'profitMargin') comparison = a.profitMargin.localeCompare(b.profitMargin);
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="space-y-8">
      {/* Tab Selector Header */}
      <div className="flex flex-wrap border-[3px] border-black bg-white rounded-2xl p-2.5">
        <button
          onClick={() => { setActiveModule('countries'); setSearchQuery(''); setFilterDemand('all'); }}
          className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm md:text-base border-2 transition-all cursor-pointer ${
            activeModule === 'countries'
              ? 'bg-[#0F3D91] text-white border-black'
              : 'bg-white text-black border-transparent hover:bg-gray-50'
          }`}
        >
          <Globe className="w-5 h-5" /> Countries Module
        </button>
        <button
          onClick={() => { setActiveModule('cities'); setSearchQuery(''); setFilterDemand('all'); }}
          className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm md:text-base border-2 transition-all cursor-pointer ${
            activeModule === 'cities'
              ? 'bg-[#0F3D91] text-white border-black'
              : 'bg-white text-black border-transparent hover:bg-gray-50'
          }`}
        >
          <Building className="w-5 h-5" /> Cities Module
        </button>
        <button
          onClick={() => { setActiveModule('services'); setSearchQuery(''); setFilterDemand('all'); }}
          className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm md:text-base border-2 transition-all cursor-pointer ${
            activeModule === 'services'
              ? 'bg-[#0F3D91] text-white border-black'
              : 'bg-white text-black border-transparent hover:bg-gray-50'
          }`}
        >
          <Briefcase className="w-5 h-5" /> Services Module
        </button>
      </div>

      {/* Main Grid: Directory left, Details / Insights right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Directory (Left Column - Spans 7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="border-[3px] border-black bg-white p-6 rounded-2xl space-y-4">
            
            {/* Search and Filters Bar */}
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative border-[2px] border-black rounded-xl overflow-hidden">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder={`Search ${activeModule}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 font-medium text-sm focus:outline-none bg-white text-black"
                />
              </div>
              <div className="flex gap-2">
                <div className="relative border-2 border-black rounded-lg overflow-hidden bg-white">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <Filter className="w-4 h-4" />
                  </span>
                  <select
                    value={filterDemand}
                    onChange={(e) => setFilterDemand(e.target.value)}
                    className="pl-9 pr-8 py-2 font-bold text-xs bg-white text-black focus:outline-none appearance-none"
                  >
                    <option value="all">All Scores</option>
                    <option value="high">Score ≥ 85</option>
                    <option value="medium">Score ≥ 70</option>
                  </select>
                </div>
              </div>
            </div>

            {/* list view countries */}
            {activeModule === 'countries' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-black text-xs font-mono font-bold text-gray-500 uppercase">
                      <th className="pb-2 cursor-pointer py-2" onClick={() => handleSort('name')}>
                        Country <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 cursor-pointer py-2 text-center" onClick={() => handleSort('demandScore')}>
                        Demand <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 cursor-pointer py-2 text-center" onClick={() => handleSort('opportunityScore')}>
                        Opp Score <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 text-center py-2">Maturity</th>
                      <th className="pb-2 py-2 text-right">Watchlist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredCountries.map((c) => {
                      const isWatched = watchlist.countries.includes(c.id);
                      return (
                        <tr 
                          key={c.id}
                          onClick={() => setSelectedCountry(c)}
                          className={`hover:bg-[#EAF4FF] cursor-pointer transition-colors ${
                            selectedCountry?.id === c.id ? 'bg-[#EAF4FF] font-semibold' : ''
                          }`}
                        >
                          <td className="py-3 flex items-center gap-2">
                            <span className="text-xl font-bold font-mono">{c.code === 'US' ? '🇺🇸' : c.code === 'GB' ? '🇬🇧' : c.code === 'DE' ? '🇩🇪' : c.code === 'AE' ? '🇦🇪' : c.code === 'SG' ? '🇸🇬' : '🇯🇵'}</span>
                            <span className="text-black font-bold">{c.name}</span>
                          </td>
                          <td className="py-3 text-center">
                            <span className="border border-black bg-white px-2 py-0.5 rounded text-xs font-extrabold text-black font-mono">
                              {c.demandScore}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <span className="border border-black bg-blue-100 px-2 py-0.5 rounded text-xs font-extrabold text-[#0F3D91] font-mono">
                              {c.opportunityScore}/100
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <div className="w-16 bg-gray-200 h-2 rounded overflow-hidden border border-black mx-auto">
                              <div className="bg-[#0F3D91] h-full" style={{ width: `${c.digitalMaturityScore}%` }}></div>
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWatchlist('countries', c.id);
                              }}
                              className={`p-1.5 border-2 border-black rounded transition-all ${
                                isWatched ? 'bg-yellow-300 text-black' : 'bg-white hover:bg-gray-100 text-gray-400'
                              }`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* list view cities */}
            {activeModule === 'cities' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-black text-xs font-mono font-bold text-gray-500 uppercase">
                      <th className="pb-2 cursor-pointer py-2" onClick={() => handleSort('name')}>
                        City <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 py-2">Country</th>
                      <th className="pb-2 cursor-pointer py-2 text-center" onClick={() => handleSort('businessActivityScore')}>
                        Activity <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 cursor-pointer py-2 text-center" onClick={() => handleSort('opportunityScore')}>
                        Opp Score <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 py-2 text-right">Watchlist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredCities.map((c) => {
                      const isWatched = watchlist.cities.includes(c.id);
                      return (
                        <tr 
                          key={c.id}
                          onClick={() => setSelectedCity(c)}
                          className={`hover:bg-[#EAF4FF] cursor-pointer transition-colors ${
                            selectedCity?.id === c.id ? 'bg-[#EAF4FF] font-semibold' : ''
                          }`}
                        >
                          <td className="py-3 font-bold text-black flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#0F3D91]" /> {c.name}
                          </td>
                          <td className="py-3 text-gray-600 font-medium">{c.countryName}</td>
                          <td className="py-3 text-center">
                            <span className="font-mono font-extrabold">{c.businessActivityScore}%</span>
                          </td>
                          <td className="py-3 text-center">
                            <span className="border border-black bg-blue-100 px-2 py-0.5 rounded text-xs font-extrabold text-[#0F3D91] font-mono">
                              {c.opportunityScore}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWatchlist('cities', c.id);
                              }}
                              className={`p-1.5 border-2 border-black rounded transition-all ${
                                isWatched ? 'bg-yellow-300 text-black' : 'bg-white hover:bg-gray-100 text-gray-400'
                              }`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* list view services */}
            {activeModule === 'services' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-black text-xs font-mono font-bold text-gray-500 uppercase">
                      <th className="pb-2 cursor-pointer py-2" onClick={() => handleSort('name')}>
                        Service <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 py-2">Avg Pricing</th>
                      <th className="pb-2 py-2 text-center">Demand</th>
                      <th className="pb-2 cursor-pointer py-2 text-center" onClick={() => handleSort('profitMargin')}>
                        Margin <ArrowUpDown className="inline w-3 h-3 ml-1" />
                      </th>
                      <th className="pb-2 py-2 text-right">Watchlist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredServices.map((s) => {
                      const isWatched = watchlist.services.includes(s.id);
                      return (
                        <tr 
                          key={s.id}
                          onClick={() => setSelectedService(s)}
                          className={`hover:bg-[#EAF4FF] cursor-pointer transition-colors ${
                            selectedService?.id === s.id ? 'bg-[#EAF4FF] font-semibold' : ''
                          }`}
                        >
                          <td className="py-3 font-bold text-black">{s.name}</td>
                          <td className="py-3 text-gray-600 font-medium font-mono text-xs">{s.avgPricing}</td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 border border-black rounded text-[10px] font-bold uppercase ${
                              s.demand === 'Very High' ? 'bg-green-100 text-green-800' :
                              s.demand === 'High' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {s.demand}
                            </span>
                          </td>
                          <td className="py-3 text-center font-mono font-extrabold text-[#0F3D91]">{s.profitMargin}</td>
                          <td className="py-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWatchlist('services', s.id);
                              }}
                              className={`p-1.5 border-2 border-black rounded transition-all ${
                                isWatched ? 'bg-yellow-300 text-black' : 'bg-white hover:bg-gray-100 text-gray-400'
                              }`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>

        {/* Detailed AI Insights Pane (Right Column - Spans 5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Active Detail View */}
          <div className="border-[3px] border-black bg-white rounded-2xl overflow-hidden">
            <div className="border-b-[3px] border-black bg-[#0F3D91] text-white p-4.5 font-bold flex justify-between items-center">
              <span className="text-sm font-mono tracking-wider uppercase flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-300" /> Active Profile Diagnostic
              </span>
              <span className="text-xs bg-[#EAF4FF] text-black border border-black px-2.5 py-1 rounded-xl font-mono font-bold">
                LEADTTIVA V4
              </span>
            </div>

            {activeModule === 'countries' && selectedCountry && (
              <div className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-extrabold text-black">{selectedCountry.name} Intelligence</h3>
                    <p className="text-xs text-gray-500 font-mono">Currency: {selectedCountry.currency} | Time Zone: {selectedCountry.timezone}</p>
                  </div>
                  <button
                    onClick={() => onToggleWatchlist('countries', selectedCountry.id)}
                    className={`p-2 border-2 border-black rounded-lg transition-all ${
                      watchlist.countries.includes(selectedCountry.id) ? 'bg-yellow-300 text-black' : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">GDP</p>
                    <p className="text-sm font-extrabold text-black">{selectedCountry.gdp}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">POPULATION</p>
                    <p className="text-sm font-extrabold text-black">{selectedCountry.population}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">INTERNET ADOPTION</p>
                    <p className="text-sm font-extrabold text-black">{selectedCountry.internetPenetration}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">AVG SERVICE PRICING</p>
                    <p className="text-xs font-extrabold text-[#0F3D91] font-mono">{selectedCountry.avgDigitalPricing}</p>
                  </div>
                </div>

                <div className="space-y-2 border-t-2 border-black pt-4">
                  <h4 className="font-extrabold text-black text-sm flex items-center gap-1"><Info className="w-4 h-4 text-[#0F3D91]" /> Recommended Outreach Services</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCountry.recommendedServices.map((service, index) => (
                      <span key={index} className="border border-black bg-[#EAF4FF] text-black text-xs font-bold px-2 py-0.5 rounded">
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 bg-[#EAF4FF] p-4 rounded-lg border-2 border-black">
                  <h4 className="text-xs font-extrabold text-[#0F3D91] font-mono flex items-center gap-1">✨ MARKET PENETRATION STRATEGY</h4>
                  <p className="text-xs text-gray-700 font-medium leading-relaxed">
                    <strong>Ease of doing business:</strong> {selectedCountry.easeOfDoingBusiness}. Recommended outreach is <strong>{selectedCountry.recommendedServices[0]}</strong>. Target local consultancies experiencing sluggish mobile loading times.
                  </p>
                </div>
              </div>
            )}

            {activeModule === 'cities' && selectedCity && (
              <div className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-extrabold text-black">{selectedCity.name}</h3>
                    <p className="text-xs text-gray-500 font-mono">Region: {selectedCity.countryName} | Population: {selectedCity.population}</p>
                  </div>
                  <button
                    onClick={() => onToggleWatchlist('cities', selectedCity.id)}
                    className={`p-2 border-2 border-black rounded-lg transition-all ${
                      watchlist.cities.includes(selectedCity.id) ? 'bg-yellow-300 text-black' : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">STARTUP HUB ACTIVITY</p>
                    <p className="text-sm font-extrabold text-black">{selectedCity.startupActivity}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">TECH ADOPTION</p>
                    <p className="text-sm font-extrabold text-black">{selectedCity.technologyAdoption}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">AVG PROJECT VALUE</p>
                    <p className="text-sm font-extrabold text-green-600 font-mono">{selectedCity.avgProjectValue}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg bg-gray-50">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">BUSINESS DENSITY</p>
                    <p className="text-sm font-extrabold text-black">{selectedCity.localBusinessDensity}</p>
                  </div>
                </div>

                <div className="space-y-2 border-t-2 border-black pt-4">
                  <h4 className="font-extrabold text-black text-xs">Sector Distribution</h4>
                  <div className="space-y-2">
                    {Object.entries(selectedCity.industryDistribution).map(([ind, val]) => (
                      <div key={ind} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono font-bold">
                          <span>{ind}</span>
                          <span>{val}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-2.5 rounded border border-black overflow-hidden">
                          <div className="bg-[#0F3D91] h-full" style={{ width: `${val}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeModule === 'services' && selectedService && (
              <div className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-extrabold text-black">{selectedService.name}</h3>
                    <p className="text-xs text-[#0F3D91] font-mono font-bold">Growth Trend: {selectedService.growthTrend}</p>
                  </div>
                  <button
                    onClick={() => onToggleWatchlist('services', selectedService.id)}
                    className={`p-2 border-2 border-black rounded-lg transition-all ${
                      watchlist.services.includes(selectedService.id) ? 'bg-yellow-300 text-black' : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                </div>

                <p className="text-xs text-gray-600 font-medium leading-relaxed bg-gray-50 p-3 rounded border-2 border-black">
                  {selectedService.description}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border-2 border-black p-3 rounded-lg">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">ESTIMATED PRICING</p>
                    <p className="text-xs font-extrabold text-black font-mono">{selectedService.avgPricing}</p>
                  </div>
                  <div className="border-2 border-black p-3 rounded-lg">
                    <p className="text-[10px] font-mono text-gray-400 font-bold">PROFIT MARGIN</p>
                    <p className="text-sm font-extrabold text-green-600 font-mono">{selectedService.profitMargin}</p>
                  </div>
                </div>

                <div className="space-y-2 border-t-2 border-black pt-4">
                  <h4 className="font-extrabold text-black text-xs">Recommended Deployment Target Markets</h4>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-600">Countries:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedService.recommendedCountries.map((c, i) => (
                        <span key={i} className="border border-black bg-white px-2 py-0.5 rounded text-xs font-semibold">
                          {c}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs font-bold text-gray-600 pt-1">Cities:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedService.recommendedCities.map((c, i) => (
                        <span key={i} className="border border-black bg-[#EAF4FF] text-[#0F3D91] px-2 py-0.5 rounded text-xs font-bold">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
