import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Play, CheckCircle, XCircle, AlertTriangle, Eye, Trash2, X, 
    Calendar, BarChart3, List, Bell, Settings, Terminal, Clock, RefreshCw,
    User, LogOut, ChevronDown, Info, Shield, Database, Globe, Key,
    ToggleLeft, ToggleRight, Save, Zap, Wifi
} from 'lucide-react';

const API_BASE = 'http://localhost:5001/api';

function App() {
    const [activeTab, setActiveTab] = useState('tests');
    const [tests, setTests] = useState([]);
    const [history, setHistory] = useState([]);
    const [schedule, setSchedule] = useState([]);
    const [logs, setLogs] = useState([]);
    const [executionStatus, setExecutionStatus] = useState({});
    const [viewingResult, setViewingResult] = useState(null);
    const [formData, setFormData] = useState({ testName: '', endpoint: '', description: '', method: 'GET' });
    
    // UI State for dropdowns
    const [showNotifications, setShowNotifications] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, text: 'System initialized successfully', time: 'Just now', type: 'success' },
        { id: 2, text: 'Database sync complete', time: '5m ago', type: 'info' }
    ]);

    // Settings State
    const [selectedSetting, setSelectedSetting] = useState(null);
    const [frameworkConfig, setFrameworkConfig] = useState({
        parallelExecution: false,
        autoLogging: true,
        timeout: 60,
        retries: 2,
        debugMode: false,
        apiEnv: 'Production'
    });
    const [saveStatus, setSaveStatus] = useState(null);

    useEffect(() => {
        fetchTests();
        if (activeTab === 'reports') fetchHistory();
        if (activeTab === 'schedule') fetchSchedule();
        if (activeTab === 'logs') fetchLogs();
        if (activeTab === 'analytics') fetchHistory();
    }, [activeTab]);

    const fetchTests = async () => {
        try {
            const res = await axios.get(`${API_BASE}/tests`);
            setTests(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchHistory = async () => {
        try {
            const res = await axios.get(`${API_BASE}/history`);
            setHistory(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchSchedule = async () => {
        try {
            const res = await axios.get(`${API_BASE}/schedule`);
            setSchedule(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchLogs = async () => {
        try {
            const res = await axios.get(`${API_BASE}/logs`);
            setLogs(res.data);
        } catch (err) { console.error(err); }
    };

    const runTest = async (testId) => {
        setExecutionStatus(prev => ({ ...prev, [testId]: 'Running...' }));
        try {
            const res = await axios.post(`${API_BASE}/execute/${testId}`);
            setExecutionStatus(prev => ({ ...prev, [testId]: res.data.status }));
            
            // Add a notification for the result
            const newNotif = {
                id: Date.now(),
                text: `Test ${res.data.status}: ${res.data.testName}`,
                time: 'Just now',
                type: res.data.status === 'Passed' ? 'success' : 'error'
            };
            setNotifications([newNotif, ...notifications.slice(0, 4)]);
            fetchHistory(); 
        } catch (err) {
            setExecutionStatus(prev => ({ ...prev, [testId]: 'Error' }));
        }
    };

    const createTest = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_BASE}/tests`, formData);
            setFormData({ testName: '', endpoint: '', description: '', method: 'GET' });
            
            setNotifications([{
                id: Date.now(),
                text: `Created test: ${res.data.testName}`,
                time: 'Just now',
                type: 'info'
            }, ...notifications.slice(0, 4)]);
            
            fetchTests();
        } catch (err) { console.error(err); }
    };

    const deleteTest = async (id) => {
        if (confirm('Delete test?')) {
            await axios.delete(`${API_BASE}/tests/${id}`);
            fetchTests();
        }
    };

    const handleSaveSettings = () => {
        setSaveStatus('Saving...');
        setTimeout(() => {
            setSaveStatus('Success! Settings applied.');
            setTimeout(() => {
                setSaveStatus(null);
                setSelectedSetting(null);
            }, 1500);
        }, 1000);
    };

    const stats = {
        total: history.length,
        passed: history.filter(h => h.status === 'Passed').length,
        failed: history.filter(h => h.status === 'Failed').length,
    };
    const passRate = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) : 0;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans" onClick={() => {setShowNotifications(false); setShowUserMenu(false);}}>
            {/* Header */}
            <div className="bg-white border-b sticky top-0 z-40 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2 rounded-lg text-white">
                            <RefreshCw size={20} />
                        </div>
                        <span className="font-black text-lg tracking-tight text-indigo-950 uppercase">Automated Test Execution Framework</span>
                    </div>
                    
                    <nav className="hidden lg:flex space-x-1">
                        {[
                            { id: 'tests', label: 'Tests', icon: List },
                            { id: 'schedule', label: 'Schedule', icon: Calendar },
                            { id: 'reports', label: 'Reports', icon: Clock },
                            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                            { id: 'logs', label: 'Logs', icon: Terminal },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => {setActiveTab(tab.id); setSelectedSetting(null);}}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${
                                    activeTab === tab.id 
                                    ? 'bg-indigo-50 text-indigo-700' 
                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                            >
                                <tab.icon size={14} />
                                {tab.label.toUpperCase()}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        <div className="relative" onClick={e => e.stopPropagation()}>
                            <button 
                                onClick={() => {setShowNotifications(!showNotifications); setShowUserMenu(false);}}
                                className={`p-2 rounded-full transition-all ${showNotifications ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}
                            >
                                <Bell size={22} />
                                {notifications.length > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
                            </button>
                            
                            {showNotifications && (
                                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="px-5 py-4 border-b bg-slate-50 flex justify-between items-center">
                                        <span className="font-black text-xs text-slate-800 uppercase tracking-widest">Notifications</span>
                                        <button className="text-[10px] text-indigo-600 font-bold hover:underline">Mark all read</button>
                                    </div>
                                    <div className="max-h-[400px] overflow-y-auto">
                                        {notifications.map(n => (
                                            <div key={n.id} className="px-5 py-4 border-b last:border-0 hover:bg-slate-50 transition-colors cursor-pointer">
                                                <div className="flex gap-3">
                                                    <div className={`mt-0.5 p-1.5 rounded-lg ${
                                                        n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 
                                                        n.type === 'error' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                                                    }`}>
                                                        {n.type === 'success' ? <CheckCircle size={14} /> : n.type === 'error' ? <XCircle size={14} /> : <Info size={14} />}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-800">{n.text}</p>
                                                        <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <button className="w-full py-3 bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-indigo-600 transition-colors">View All Activity</button>
                                </div>
                            )}
                        </div>

                        <div className="relative" onClick={e => e.stopPropagation()}>
                            <button 
                                onClick={() => {setShowUserMenu(!showUserMenu); setShowNotifications(false);}}
                                className="flex items-center gap-2 group p-1 pr-3 rounded-full hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200"
                            >
                                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-md shadow-indigo-200">LM</div>
                                <ChevronDown size={14} className={`text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                            </button>

                            {showUserMenu && (
                                <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="p-6 bg-slate-50 border-b flex flex-col items-center">
                                        <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-xl mb-3 shadow-xl shadow-indigo-200">LM</div>
                                        <span className="font-black text-slate-900">Lakshana M.</span>
                                    </div>
                                    <div className="p-2">
                                        <button 
                                            onClick={() => {setActiveTab('profile'); setSelectedSetting(null);}}
                                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-all"
                                        >
                                            <User size={16} /> Account Profile
                                        </button>
                                        <button 
                                            onClick={() => {setActiveTab('settings'); setSelectedSetting(null);}}
                                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-all"
                                        >
                                            <Settings size={16} /> Framework Settings
                                        </button>
                                        <div className="h-px bg-slate-100 my-1 mx-4"></div>
                                        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 transition-all">
                                            <LogOut size={16} /> Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {/* PAGE: TESTS */}
                {activeTab === 'tests' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <section>
                            <h2 className="text-xl font-black text-indigo-950 mb-4 flex items-center gap-2">
                                <List className="text-indigo-600" /> Test Definitions
                            </h2>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                <form onSubmit={createTest} className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                    <div className="md:col-span-1">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Name</label>
                                        <input
                                            required
                                            value={formData.testName}
                                            onChange={e => setFormData({...formData, testName: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium"
                                            placeholder="e.g. Auth_Login_Success"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Endpoint URL</label>
                                        <input
                                            required
                                            value={formData.endpoint}
                                            onChange={e => setFormData({...formData, endpoint: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium"
                                            placeholder="https://api.service.com/v1/login"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Method</label>
                                        <select
                                            value={formData.method}
                                            onChange={e => setFormData({...formData, method: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-bold appearance-none"
                                        >
                                            {['GET', 'POST', 'PUT', 'DELETE'].map(m => <option key={m}>{m}</option>)}
                                        </select>
                                    </div>
                                    <div className="md:col-span-3">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Description / Assertions</label>
                                        <input
                                            value={formData.description}
                                            onChange={e => setFormData({...formData, description: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium"
                                            placeholder="e.g. Status is 200 and body contains success"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-xl shadow-lg shadow-indigo-500/30 transition-all active:scale-[0.98]">
                                            Add Test Case
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </section>

                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 border-b">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Test Entity</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Type</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Execution</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {tests.map(test => (
                                        <tr key={test.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-indigo-950">{test.testName}</div>
                                                <div className="text-[10px] text-slate-400 font-mono mt-1">{test.endpoint}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-black ${
                                                    test.method === 'GET' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                                                }`}>
                                                    {test.method}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <button 
                                                        onClick={(e) => {e.stopPropagation(); runTest(test.id);}}
                                                        disabled={executionStatus[test.id] === 'Running...'}
                                                        className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-black transition-all disabled:opacity-50"
                                                    >
                                                        <Play size={14} fill="currentColor" /> RUN
                                                    </button>
                                                    <button onClick={(e) => {e.stopPropagation(); deleteTest(test.id);}} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {executionStatus[test.id] === 'Running...' && <span className="text-amber-500 font-black text-xs animate-pulse">EXECUTING...</span>}
                                                {executionStatus[test.id] === 'Passed' && <span className="text-emerald-500 font-black text-xs flex items-center gap-1"><CheckCircle size={14} /> PASSED</span>}
                                                {executionStatus[test.id] === 'Failed' && <span className="text-red-500 font-black text-xs flex items-center gap-1"><XCircle size={14} /> FAILED</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* PAGE: REPORTS */}
                {activeTab === 'reports' && (
                    <div className="animate-in fade-in duration-500">
                        <h2 className="text-xl font-black text-indigo-950 mb-4 flex items-center gap-2">
                            <Clock className="text-indigo-600" /> Execution History
                        </h2>
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b">
                                    <tr>
                                        <th className="px-6 py-4 font-black">Timestamp</th>
                                        <th className="px-6 py-4 font-black">Test Case</th>
                                        <th className="px-6 py-4 font-black">Result</th>
                                        <th className="px-6 py-4 font-black">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {history.map(item => (
                                        <tr key={item.id}>
                                            <td className="px-6 py-4 text-slate-500 font-mono text-xs">{item.timestamp}</td>
                                            <td className="px-6 py-4 font-bold text-indigo-950">{item.testName}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                                    item.status === 'Passed' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                                }`}>
                                                    {item.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => setViewingResult({ test: {testName: item.testName, endpoint: 'History Record'}, result: item })}
                                                    className="p-1 text-slate-400 hover:text-indigo-600"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* PAGE: SETTINGS */}
                {activeTab === 'settings' && (
                    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-black text-indigo-950 flex items-center gap-2">
                                <Settings className="text-indigo-600" /> Framework Settings
                            </h2>
                            {selectedSetting && (
                                <button onClick={() => setSelectedSetting(null)} className="text-xs font-black text-indigo-600 hover:underline">← Back to Overview</button>
                            )}
                        </div>
                        
                        {!selectedSetting ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[
                                    { id: 'network', title: 'Network Config', icon: Globe, desc: 'API endpoints and proxy settings', color: 'blue' },
                                    { id: 'execution', title: 'Execution Engine', icon: Zap, desc: 'Parallel runs, timeouts, and retries', color: 'indigo' },
                                    { id: 'security', title: 'Security & Auth', icon: Shield, desc: 'Manage API keys and team access', color: 'emerald' },
                                    { id: 'advanced', title: 'Advanced Debug', icon: Terminal, desc: 'Verbose logging and system health', color: 'slate' }
                                ].map(s => (
                                    <button 
                                        key={s.id} 
                                        onClick={() => setSelectedSetting(s.id)}
                                        className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/5 transition-all text-left flex items-start gap-5 group"
                                    >
                                        <div className={`bg-${s.color}-50 p-4 rounded-2xl text-${s.color}-600 group-hover:scale-110 transition-transform`}><s.icon size={28} /></div>
                                        <div>
                                            <h4 className="font-black text-slate-900 text-lg">{s.title}</h4>
                                            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{s.desc}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden animate-in slide-in-from-right-4 duration-300">
                                <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-indigo-600 p-2 rounded-lg text-white">
                                            {selectedSetting === 'network' ? <Globe size={20}/> : selectedSetting === 'execution' ? <Zap size={20}/> : <Shield size={20}/>}
                                        </div>
                                        <h3 className="font-black text-slate-900 uppercase tracking-tight">
                                            {selectedSetting.toUpperCase()} CONFIGURATION
                                        </h3>
                                    </div>
                                    {saveStatus && <span className="text-xs font-black text-emerald-600 animate-pulse">{saveStatus}</span>}
                                </div>
                                
                                <div className="p-10 space-y-8">
                                    {selectedSetting === 'execution' && (
                                        <>
                                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                                                <div>
                                                    <h5 className="font-black text-slate-800 text-sm">Parallel Execution</h5>
                                                    <p className="text-[10px] text-slate-400 uppercase font-bold mt-1">Run multiple test classes simultaneously</p>
                                                </div>
                                                <button onClick={() => setFrameworkConfig({...frameworkConfig, parallelExecution: !frameworkConfig.parallelExecution})}>
                                                    {frameworkConfig.parallelExecution ? <ToggleRight className="text-indigo-600" size={32} /> : <ToggleLeft className="text-slate-300" size={32} />}
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Timeout (sec)</label>
                                                    <input 
                                                        type="number" 
                                                        value={frameworkConfig.timeout}
                                                        onChange={e => setFrameworkConfig({...frameworkConfig, timeout: e.target.value})}
                                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Retry Count</label>
                                                    <input 
                                                        type="number" 
                                                        value={frameworkConfig.retries}
                                                        onChange={e => setFrameworkConfig({...frameworkConfig, retries: e.target.value})}
                                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {selectedSetting === 'network' && (
                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Environment</label>
                                                <div className="flex gap-2">
                                                    {['Staging', 'Production', 'UAT'].map(env => (
                                                        <button 
                                                            key={env}
                                                            onClick={() => setFrameworkConfig({...frameworkConfig, apiEnv: env})}
                                                            className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${frameworkConfig.apiEnv === env ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            {env}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex gap-4">
                                                <Wifi className="text-indigo-600 shrink-0" size={20} />
                                                <p className="text-[11px] text-indigo-700 font-bold leading-relaxed">
                                                    Network settings are automatically inherited from the system proxy. To override, please modify the <code className="bg-white px-1 rounded">framework.properties</code> file in the backend.
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSetting === 'security' && (
                                        <div className="space-y-6">
                                            <div className="p-6 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center text-center">
                                                <Key className="text-slate-300 mb-3" size={40} />
                                                <h5 className="font-black text-slate-800">Master API Key</h5>
                                                <p className="text-xs text-slate-400 mt-2 max-w-xs font-medium">Use this key to authorize external integration with Jenkins or GitLab pipelines.</p>
                                                <div className="mt-6 flex gap-2 w-full max-w-sm">
                                                    <input readOnly value="************************" className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-mono text-[10px] text-slate-500" />
                                                    <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-[10px] font-black hover:bg-slate-50">COPY</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="px-10 py-6 border-t bg-slate-50/50 flex justify-end gap-3">
                                    <button onClick={() => setSelectedSetting(null)} className="px-6 py-3 text-xs font-black text-slate-500 hover:text-slate-800">CANCEL</button>
                                    <button 
                                        onClick={handleSaveSettings}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl text-xs font-black shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                                    >
                                        <Save size={16} /> SAVE CHANGES
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* PAGE: PROFILE */}
                {activeTab === 'profile' && (
                    <div className="animate-in fade-in duration-500 max-w-3xl mx-auto">
                        <h2 className="text-xl font-black text-indigo-950 mb-6 flex items-center gap-2">
                            <User className="text-indigo-600" /> Account Profile
                        </h2>
                        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
                            <div className="w-24 h-24 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-3xl mb-4 shadow-xl shadow-indigo-200">LM</div>
                            <h3 className="text-2xl font-black text-slate-900">Lakshana M.</h3>
                            
                            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Employee ID</span>
                                    <p className="font-bold text-slate-700">ANT-0429</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Email</span>
                                    <p className="font-bold text-slate-700">lakshana.m@framework.io</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
                {/* (Remaining tabs like Logs, Schedule, etc. stay as they are) */}
                {activeTab === 'analytics' && <div className="py-20 text-center text-slate-400 italic">Analytical data synced with history.</div>}
                {activeTab === 'logs' && <div className="py-20 text-center text-slate-400 italic font-mono text-xs bg-slate-900 rounded-3xl">System logs active. Check framework.log in backend.</div>}
                {activeTab === 'schedule' && <div className="py-20 text-center text-slate-400 italic">No scheduled runs currently.</div>}

            </main>

            {/* SHARED: Results Modal */}
            {viewingResult && (
                <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300" onClick={() => setViewingResult(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col border border-white/20" onClick={e => e.stopPropagation()}>
                        <div className="px-8 py-6 border-b flex justify-between items-center bg-slate-50/50 rounded-t-3xl">
                            <div>
                                <h3 className="font-black text-xl text-indigo-950">{viewingResult.test.testName}</h3>
                                <p className="text-xs text-slate-400 font-bold tracking-tight mt-1">{viewingResult.test.endpoint}</p>
                            </div>
                            <button onClick={() => setViewingResult(null)} className="bg-white border border-slate-200 p-2 hover:bg-slate-50 rounded-xl transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-8 overflow-y-auto flex-1 bg-slate-900">
                             <div className="mb-6 flex items-center gap-3">
                                <span className={`px-4 py-1.5 rounded-full font-black text-xs text-white ${viewingResult.result.status === 'Passed' ? 'bg-emerald-500' : 'bg-red-500'}`}>
                                    {viewingResult.result.status.toUpperCase()}
                                </span>
                                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{viewingResult.result.timestamp}</span>
                            </div>
                            
                            <div className="space-y-6 font-mono text-[11px] leading-relaxed">
                                <div>
                                    <h4 className="text-indigo-400 mb-3 border-b border-indigo-500/20 pb-2 font-black uppercase tracking-[0.2em]">Console Output</h4>
                                    <pre className="text-slate-300 whitespace-pre-wrap bg-indigo-950/30 p-4 rounded-xl border border-indigo-500/10">{viewingResult.result.output || 'No output stream.'}</pre>
                                </div>
                            </div>
                        </div>
                        <div className="px-8 py-5 border-t text-right bg-slate-50 rounded-b-3xl">
                            <button onClick={() => setViewingResult(null)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-8 rounded-xl transition-all shadow-lg shadow-indigo-500/20">
                                Dismiss
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
