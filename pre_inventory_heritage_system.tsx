import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  MapPin, 
  Info, 
  Shield, 
  Landmark, 
  Image as ImageIcon,
  User,
  Compass,
  Clock,
  ChevronDown,
  LayoutGrid,
  List as ListIcon,
  Map as MapIcon,
  Building
} from 'lucide-react';

const HERITAGE_TYPES = ['Building', 'Monument', 'Site', 'Landscape'];
const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor', 'Endangered'];
const AUTHORITIES = ['DBKU', 'MBKS', 'Bau District Council'];

const initialData = [
  {
    id: '1',
    name: 'The Astana',
    type: 'Building',
    description: 'A palace on the north bank of the Sarawak River, built in 1870 by Charles Brooke, the second White Rajah of Sarawak.',
    historicalSignificance: 'Currently serves as the official residence of the Governor of Sarawak.',
    location: 'Petra Jaya, Kuching, Sarawak',
    gpsCoordinates: '1.5606, 110.3441',
    managedBy: 'Sarawak State Government',
    localAuthority: 'DBKU',
    yearBuilt: '1870',
    condition: 'Excellent',
    imageUrl: 'https://images.unsplash.com/photo-1608620864353-83eb26c45e41?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: '2',
    name: 'Tua Pek Kong Temple',
    type: 'Building',
    description: 'The oldest Chinese temple in Kuching, situated near the waterfront.',
    historicalSignificance: 'Survived the 1884 Great Fire of Kuching and remains a vital cultural and religious center.',
    location: 'Jalan Tunku Abdul Rahman, Kuching, Sarawak',
    gpsCoordinates: '1.5574, 110.3486',
    managedBy: 'Temple Committee',
    localAuthority: 'MBKS',
    yearBuilt: '1843',
    condition: 'Good',
    imageUrl: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?q=80&w=600&auto=format&fit=crop'
  }
];

const MapView = ({ items }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const initMap = () => {
      if (!window.L || !mapRef.current || mapInstance.current) return;
      
      const DefaultIcon = window.L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });
      window.L.Marker.prototype.options.icon = DefaultIcon;

      // Default center on Kuching
      mapInstance.current = window.L.map(mapRef.current).setView([1.5533, 110.3440], 13);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstance.current);

      const bounds = [];

      items.forEach(item => {
        if (item.gpsCoordinates) {
          const coords = item.gpsCoordinates.split(',').map(c => parseFloat(c.trim()));
          if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
            const marker = window.L.marker(coords).addTo(mapInstance.current);
            
            const popupContent = `
              <div style="font-family: inherit; min-width: 160px; padding: 4px;">
                ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.name}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 6px; margin-bottom: 10px;" />` : ''}
                <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 800; color: #0f172a;">${item.name}</h4>
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 600; color: #4f46e5;">${item.type} • ${item.localAuthority}</p>
                <p style="margin: 0; font-size: 11px; color: #64748b;">${item.location}</p>
              </div>
            `;
            marker.bindPopup(popupContent);
            bounds.push(coords);
          }
        }
      });

      if (bounds.length > 0) {
        mapInstance.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      }
    };

    const loadScripts = () => {
      if (window.L) {
        initMap();
        return;
      }

      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      if (!document.getElementById('leaflet-js')) {
        const script = document.createElement('script');
        script.id = 'leaflet-js';
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
          if (isMounted) initMap();
        };
        document.head.appendChild(script);
      } else {
        const checkL = setInterval(() => {
          if (window.L && isMounted) {
            clearInterval(checkL);
            initMap();
          }
        }, 100);
      }
    };

    loadScripts();

    return () => {
      isMounted = false;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [items]);

  return (
    <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 isolate z-0">
       <div ref={mapRef} className="w-full h-[600px] rounded-lg z-0" style={{ zIndex: 0 }} />
    </div>
  );
};

export default function App() {
  const [inventory, setInventory] = useState(initialData);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', type: 'Building', description: '', historicalSignificance: '',
    location: '', gpsCoordinates: '', managedBy: '', localAuthority: 'DBKU', yearBuilt: '',
    condition: 'Good', imageUrl: ''
  });

  const handleOpenModal = (record = null) => {
    if (record) {
      setCurrentRecord(record);
      setFormData({
        ...record,
        localAuthority: record.localAuthority || 'DBKU'
      });
    } else {
      setCurrentRecord(null);
      setFormData({
        name: '', type: 'Building', description: '', historicalSignificance: '',
        location: '', gpsCoordinates: '', managedBy: '', localAuthority: 'DBKU', yearBuilt: '',
        condition: 'Good', imageUrl: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentRecord) {
      setInventory(inventory.map(item => item.id === currentRecord.id ? { ...formData, id: currentRecord.id } : item));
    } else {
      setInventory([...inventory, { ...formData, id: Date.now().toString() }]);
    }
    handleCloseModal();
  };

  const handleDelete = (id) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'All' || item.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getTypeStyles = (type) => {
    switch(type) {
      case 'Building': return { color: 'text-blue-700 bg-blue-50 border-blue-200', icon: <Landmark className="w-3 h-3 mr-1" /> };
      case 'Monument': return { color: 'text-amber-700 bg-amber-50 border-amber-200', icon: <Shield className="w-3 h-3 mr-1" /> };
      case 'Site': return { color: 'text-emerald-700 bg-emerald-50 border-emerald-200', icon: <MapPin className="w-3 h-3 mr-1" /> };
      default: return { color: 'text-slate-700 bg-slate-50 border-slate-200', icon: <Info className="w-3 h-3 mr-1" /> };
    }
  };

  const getConditionStyles = (condition) => {
    switch(condition) {
      case 'Excellent': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Good': return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'Fair': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Poor': return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'Endangered': return 'text-rose-700 bg-rose-50 border-rose-200';
      default: return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-indigo-100 pb-12">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-indigo-900 text-white pb-24 pt-8 px-6 sm:px-10 shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 flex items-center">
              <Landmark className="w-8 h-8 mr-3 text-indigo-400" />
              Pre-Inventory Heritage
            </h1>
            <p className="text-slate-300 font-medium">Database for Buildings, Monuments, and Sites</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="mt-6 sm:mt-0 bg-indigo-500 hover:bg-indigo-400 text-white px-5 py-2.5 rounded-lg font-bold shadow-md hover:shadow-lg transition-all duration-200 flex items-center group"
          >
            <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
            Add New Record
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center">
            <div className="bg-indigo-50 p-3 rounded-lg mr-4">
              <Landmark className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs lg:text-sm font-bold text-slate-500 uppercase tracking-wider">Total Assets</p>
              <p className="text-2xl font-black text-slate-900">{inventory.length}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center">
            <div className="bg-emerald-50 p-3 rounded-lg mr-4">
              <Shield className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs lg:text-sm font-bold text-slate-500 uppercase tracking-wider">Assets Under DBKU</p>
              <p className="text-2xl font-black text-slate-900">
                {inventory.filter(i => i.localAuthority === 'DBKU').length}
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center">
            <div className="bg-sky-50 p-3 rounded-lg mr-4">
              <Building className="w-6 h-6 text-sky-600" />
            </div>
            <div>
              <p className="text-xs lg:text-sm font-bold text-slate-500 uppercase tracking-wider">Assets Under MBKS</p>
              <p className="text-2xl font-black text-slate-900">
                {inventory.filter(i => i.localAuthority === 'MBKS').length}
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center">
            <div className="bg-amber-50 p-3 rounded-lg mr-4">
              <Compass className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-xs lg:text-sm font-bold text-slate-500 uppercase tracking-wider" title="Assets Under Bau District Council">Assets Under Bau DC</p>
              <p className="text-2xl font-black text-slate-900">
                {inventory.filter(i => i.localAuthority === 'Bau District Council').length}
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="relative w-full sm:w-96 group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search by name or location..."
              className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg leading-5 bg-slate-50 hover:bg-white focus:bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <span className="text-sm font-medium text-slate-500 whitespace-nowrap">Filter:</span>
              <div className="relative w-full sm:w-48">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="block w-full pl-3 pr-10 py-2.5 text-base border-slate-300 bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg border appearance-none transition-all duration-200 cursor-pointer text-slate-700 font-medium"
                >
                  <option value="All">All Categories</option>
                  {HERITAGE_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            </div>
            
            {/* View Toggle */}
            <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md flex items-center justify-center transition-all duration-200 ${viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'}`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md flex items-center justify-center transition-all duration-200 ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'}`}
                title="List View"
              >
                <ListIcon className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-md flex items-center justify-center transition-all duration-200 ${viewMode === 'map' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'}`}
                title="Map View"
              >
                <MapIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredInventory.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
            <Info className="mx-auto h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-900">No records found</h3>
            <p className="mt-2 text-slate-500">We couldn't find anything matching your search and filter criteria.</p>
            <button 
              onClick={() => {setSearchTerm(''); setFilterType('All');}}
              className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium text-sm"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            {/* Conditional Rendering */}
            {viewMode === 'map' ? (
              <MapView items={filteredInventory} />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                {filteredInventory.map(item => {
                  const typeStyle = getTypeStyles(item.type);
                  const conditionStyle = getConditionStyles(item.condition);

                  return (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300 group flex flex-col">
                      <div className="h-56 relative overflow-hidden bg-slate-100 flex-shrink-0">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full text-slate-400">
                            <ImageIcon className="w-12 h-12 opacity-50" />
                          </div>
                        )}
                        <div className="absolute top-4 left-4 flex space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold shadow-sm border ${typeStyle.color}`}>
                            {typeStyle.icon}
                            {item.type}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold shadow-sm uppercase tracking-wider border ${conditionStyle}`}>
                            {item.condition}
                          </span>
                        </div>
                      </div>
                      
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-xl font-extrabold text-slate-900 line-clamp-1" title={item.name}>{item.name}</h3>
                        </div>
                        
                        <div className="space-y-2 mb-4 mt-2">
                          <div className="flex items-start text-sm text-slate-600">
                            <MapPin className="w-4 h-4 mr-2 mt-0.5 text-slate-400 flex-shrink-0" />
                            <span className="line-clamp-2" title={item.location}>{item.location}</span>
                          </div>
                          
                          {item.gpsCoordinates && (
                            <a 
                              href={`https://www.google.com/maps?q=${item.gpsCoordinates}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 font-medium w-max transition-colors"
                            >
                              <Compass className="w-4 h-4 mr-2 flex-shrink-0" />
                              {item.gpsCoordinates}
                            </a>
                          )}

                          <div className="flex items-center text-sm text-slate-600">
                            <Building className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" />
                            <span className="truncate" title={item.localAuthority}>Authority: {item.localAuthority || 'Unassigned'}</span>
                          </div>

                          <div className="flex items-center text-sm text-slate-600">
                            <User className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" />
                            <span className="truncate" title={item.managedBy}>{item.managedBy || 'Manager unassigned'}</span>
                          </div>
                          
                          {item.yearBuilt && (
                            <div className="flex items-center text-sm text-slate-600">
                              <Clock className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" />
                              <span>Built: {item.yearBuilt}</span>
                            </div>
                          )}
                        </div>

                        <p className="text-sm text-slate-500 mb-6 line-clamp-2 flex-1">{item.description}</p>
                        
                        <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-auto">
                          <div className="text-xs font-medium text-slate-400 flex items-center">
                            <Shield className="w-3.5 h-3.5 mr-1" />
                            ID: {item.id.slice(-6)}
                          </div>
                          <div className="flex space-x-1">
                            <button 
                              onClick={() => handleOpenModal(item)}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                              title="Edit Record"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(item.id)}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                              title="Delete Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Asset Name</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Classification</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location & Management</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Historical Context</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Condition</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredInventory.map(item => {
                        const typeStyle = getTypeStyles(item.type);
                        const conditionStyle = getConditionStyles(item.condition);
                        return (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                {item.imageUrl ? (
                                  <img src={item.imageUrl} alt={item.name} className="h-10 w-10 rounded-lg object-cover mr-3 border border-slate-200" />
                                ) : (
                                  <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center mr-3 border border-slate-200 text-slate-400">
                                    <Landmark className="w-5 h-5" />
                                  </div>
                                )}
                                <div>
                                  <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1" title={item.name}>{item.name}</div>
                                  <div className="text-xs text-slate-500 flex items-center mt-0.5">
                                    <Shield className="w-3 h-3 mr-1" /> ID: {item.id.slice(-4)}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border ${typeStyle.color}`}>
                                {typeStyle.icon}
                                {item.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 max-w-[200px]">
                              <div className="text-sm text-slate-600 flex items-start mb-1.5 line-clamp-1">
                                <MapPin className="w-3.5 h-3.5 mr-1.5 mt-0.5 text-slate-400 flex-shrink-0" />
                                <span title={item.location} className="truncate">{item.location}</span>
                              </div>
                              <div className="text-xs text-slate-500 flex items-center truncate">
                                <Building className="w-3.5 h-3.5 mr-1.5 text-slate-400 flex-shrink-0" />
                                <span className="truncate">{item.localAuthority || 'Unassigned'}</span>
                                <span className="mx-2 text-slate-300 flex-shrink-0">•</span>
                                <User className="w-3.5 h-3.5 mr-1.5 text-slate-400 flex-shrink-0" />
                                <span className="truncate">{item.managedBy || 'Unmanaged'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 max-w-[280px] hidden lg:table-cell">
                              {item.description ? (
                                <div className="text-sm text-slate-700 line-clamp-2 mb-1" title={item.description}>
                                  {item.description}
                                </div>
                              ) : (
                                <div className="text-sm text-slate-400 italic mb-1">No description</div>
                              )}
                              {item.historicalSignificance && (
                                <div className="text-xs text-slate-500 line-clamp-1" title={item.historicalSignificance}>
                                  <span className="font-semibold text-slate-600">Significance: </span>
                                  {item.historicalSignificance}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${conditionStyle}`}>
                                {item.condition}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex justify-end space-x-2">
                                {item.gpsCoordinates && (
                                  <a 
                                    href={`https://www.google.com/maps?q=${item.gpsCoordinates}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="p-1.5 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors border border-transparent hover:border-indigo-100"
                                    title="View on Maps"
                                  >
                                    <Compass className="w-4 h-4" />
                                  </a>
                                )}
                                <button 
                                  onClick={() => handleOpenModal(item)}
                                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors border border-transparent hover:border-indigo-100"
                                  title="Edit Record"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDelete(item.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors border border-transparent hover:border-rose-100"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-8 border border-slate-200">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-extrabold text-slate-800 flex items-center">
                {currentRecord ? <Edit2 className="w-5 h-5 mr-2 text-indigo-500" /> : <Plus className="w-5 h-5 mr-2 text-indigo-500" />}
                {currentRecord ? 'Edit Heritage Record' : 'Add New Heritage Record'}
              </h2>
              <button 
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-8">
                {/* Section 1: Basic Details */}
                <section>
                  <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-4 border-b border-indigo-100 pb-2">Basic Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Asset Name *</label>
                      <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="e.g. The Astana" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Classification Type</label>
                      <select name="type" value={formData.type} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white font-medium">
                        {HERITAGE_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Current Condition</label>
                      <select name="condition" value={formData.condition} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white font-medium">
                        {CONDITIONS.map(cond => (
                          <option key={cond} value={cond}>{cond}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Image URL</label>
                      <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="https://example.com/image.jpg" />
                    </div>
                  </div>
                </section>

                {/* Section 2: Location & Management */}
                <section>
                  <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-4 border-b border-indigo-100 pb-2">Location & Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Physical Address / Location *</label>
                      <input type="text" name="location" required value={formData.location} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="Full address" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">GPS Coordinates</label>
                      <input type="text" name="gpsCoordinates" value={formData.gpsCoordinates} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="e.g. 1.5574, 110.3486" />
                      <p className="text-xs text-slate-500 mt-1">Latitude, Longitude</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Local Authority</label>
                      <select name="localAuthority" value={formData.localAuthority} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white font-medium">
                        {AUTHORITIES.map(auth => (
                          <option key={auth} value={auth}>{auth}</option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Owner / Occupier / Manager</label>
                      <input type="text" name="managedBy" value={formData.managedBy} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="e.g. Sarawak Museum Department" />
                    </div>
                  </div>
                </section>

                {/* Section 3: Historical Context */}
                <section>
                  <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-4 border-b border-indigo-100 pb-2">Historical Context</h3>
                  <div className="grid grid-cols-1 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Year Built / Era</label>
                      <input type="text" name="yearBuilt" value={formData.yearBuilt} onChange={handleChange} className="w-full md:w-1/2 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="e.g. 1870 or 19th Century" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">General Description</label>
                      <textarea name="description" rows="3" value={formData.description} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="Brief description of the asset..."></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Historical / Cultural Significance</label>
                      <textarea name="historicalSignificance" rows="3" value={formData.historicalSignificance} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-slate-50 focus:bg-white" placeholder="Why is this site historically significant?"></textarea>
                    </div>
                  </div>
                </section>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-200 flex justify-end space-x-3">
                <button type="button" onClick={handleCloseModal} className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">
                  {currentRecord ? 'Save Changes' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}