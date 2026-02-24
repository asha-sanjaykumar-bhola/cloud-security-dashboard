import React, { useState, useEffect, useCallback } from 'react';

// === Third-party Libraries (Simulated Imports) ===
// Tailwind CSS is assumed to be available
// Lucide icons are used for a modern, high-contrast dark theme look.
import { Shield, AlertTriangle, CheckCircle, Clock, BarChart3, TrendingUp, TrendingDown, Info, Zap } from 'lucide-react';

/**
 * --- SIMULATED DATA AND XAI LOGIC ---
 * NOTE: Data is simulated to reflect the format and presence of events from the 
 * 'DDoS-Friday-no-metadata.parquet' file, along with other attack types for a 
 * complete multi-class view. In a real application, these data structures would 
 * be fetched from the backend API.
 */

// Simulated Data structure (representing processed Parquet and other sources)
const rawDataDDoS = [
    // DDoS Attack 1 (Strong SYN Flood profile)
    { 
        id: 106, timestamp: '2025-10-22 09:40:00', type: 'DDoS', severity: 'Critical', source_ip: '192.168.1.100', status: 'Alert',
        raw_data: { 'Flow Duration': 800, 'Total Fwd Packets': 12000, 'Idle Mean': 0, 'Pkt Len Mean': 6.0, 'Subflow Fwd Bytes': 500, 'Min Packet Length': 6, 'URG Flag Count': 0, 'SYN Flag Count': 12000 } 
    },
    // PortScan Attack
    { 
        id: 105, timestamp: '2025-10-22 09:35:12', type: 'PortScan', severity: 'High', source_ip: '192.168.1.10', status: 'Alert',
        raw_data: { 'Flow Duration': 54000, 'Total Fwd Packets': 1500, 'Idle Mean': 0, 'Pkt Len Mean': 120.5, 'Subflow Fwd Bytes': 2000, 'Min Packet Length': 6, 'URG Flag Count': 1, 'SYN Flag Count': 25 } 
    },
    // Benign Traffic
    { 
        id: 104, timestamp: '2025-10-22 09:30:45', type: 'Benign', severity: 'Low', source_ip: '172.16.0.5', status: 'Normal',
        raw_data: { 'Flow Duration': 120000, 'Total Fwd Packets': 10, 'Idle Mean': 60000, 'Pkt Len Mean': 550.2, 'Subflow Fwd Bytes': 15000, 'Min Packet Length': 50, 'URG Flag Count': 0, 'SYN Flag Count': 2 } 
    },
    // DDoS Attack 2 (Volumetric profile)
    { 
        id: 103, timestamp: '2025-10-22 09:25:30', type: 'DDoS', severity: 'Critical', source_ip: '203.0.113.88', status: 'Alert',
        raw_data: { 'Flow Duration': 1000, 'Total Fwd Packets': 9800, 'Idle Mean': 0, 'Pkt Len Mean': 6.0, 'Subflow Fwd Bytes': 100, 'Min Packet Length': 6, 'URG Flag Count': 0, 'SYN Flag Count': 9800 } 
    },
    // WebAttack (e.g., Cross-Site Scripting or Injection attempt)
    { 
        id: 102, timestamp: '2025-10-22 09:15:59', type: 'WebAttack', severity: 'Medium', source_ip: '10.0.0.12', status: 'Alert',
        raw_data: { 'Flow Duration': 3500, 'Total Fwd Packets': 5, 'Idle Mean': 1000, 'Pkt Len Mean': 800.5, 'Subflow Fwd Bytes': 10000, 'Min Packet Length': 100, 'URG Flag Count': 0, 'SYN Flag Count': 1 } 
    },
    // Benign Traffic 2
    { 
        id: 101, timestamp: '2025-10-22 09:10:01', type: 'Benign', severity: 'Low', source_ip: '192.168.1.1', status: 'Normal',
        raw_data: { 'Flow Duration': 250000, 'Total Fwd Packets': 20, 'Idle Mean': 120000, 'Pkt Len Mean': 600.1, 'Subflow Fwd Bytes': 25000, 'Min Packet Length': 70, 'URG Flag Count': 0, 'SYN Flag Count': 4 } 
    },
];


// --- UI Helper Functions ---

const getSeverityColor = (severity) => {
    switch (severity) {
        case 'Critical': return 'bg-red-600';
        case 'High': return 'bg-orange-500';
        case 'Medium': return 'bg-yellow-500';
        default: return 'bg-green-600';
    }
};

const getIcon = (type) => {
    switch (type) {
        case 'DDoS': return <Shield className="w-5 h-5 text-red-400" />;
        case 'PortScan': return <BarChart3 className="w-5 h-5 text-orange-400" />;
        case 'WebAttack': return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
        case 'Benign': return <CheckCircle className="w-5 h-5 text-green-400" />;
        default: return <Info className="w-5 h-5 text-gray-500" />;
    }
};

// --- XAI Logic ---

// Simulated XAI Explanation (LIME/SHAP simplification)
const getXAIExplanation = (event) => {
    const type = event.type;
    if (type === 'DDoS') {
        return {
            title: 'High Volume SYN Flood Detected',
            description: "The model's confidence in this being a DDoS attack is overwhelmingly driven by the sheer volume of SYN packets observed in a very short flow duration, strongly indicating a flood attack.",
            features: [
                { name: 'SYN Flag Count', value: event.raw_data['SYN Flag Count'], contribution: 'Strong Positive', icon: TrendingUp, color: 'text-red-400', reason: 'High number of SYN packets indicates an attempt to overwhelm the connection handshake process (SYN Flood).' },
                { name: 'Total Fwd Packets', value: event.raw_data['Total Fwd Packets'], contribution: 'Strong Positive', icon: TrendingUp, color: 'text-red-400', reason: 'Anomalously high packet count in a short time frame, characteristic of volumetric attacks.' },
                { name: 'Idle Mean', value: event.raw_data['Idle Mean'], contribution: 'Strong Positive', icon: TrendingDown, color: 'text-red-400', reason: 'Zero idle time between packets confirms the sustained, aggressive nature of the attack.' },
            ]
        };
    } else if (type === 'PortScan') {
        return {
            title: 'Unusual Connection Scanning Pattern',
            description: "This classification is primarily based on characteristics suggesting network probing, identified by the ratio of total packets to the flow duration.",
            features: [
                { name: 'Flow Duration', value: event.raw_data['Flow Duration'], contribution: 'Strong Positive', icon: TrendingUp, color: 'text-red-400', reason: 'The relatively long duration with low overall activity suggests methodical scanning or probing over time.' },
                { name: 'Total Fwd Packets', value: event.raw_data['Total Fwd Packets'], contribution: 'Positive', icon: TrendingUp, color: 'text-orange-400', reason: 'Elevated number of forward packets for the short flow duration, consistent with multiple probe attempts.' },
                { name: 'Pkt Len Mean', value: event.raw_data['Pkt Len Mean'], contribution: 'Negative', icon: TrendingDown, color: 'text-cyan-400', reason: 'Mean packet length is higher than expected for simple scan packets, slightly reducing model confidence.' },
            ]
        };
    } else if (type === 'WebAttack') {
        return {
            title: 'Suspicious HTTP/Application Layer Activity',
            description: "The model detected anomalies consistent with application-level exploits, likely due to unusual segment size or short, targeted requests.",
            features: [
                { name: 'Pkt Len Mean', value: event.raw_data['Pkt Len Mean'], contribution: 'Strong Positive', icon: TrendingUp, color: 'text-red-400', reason: 'A high mean packet length often signals large HTTP payloads or application headers used in exploits/fuzzing.' },
                { name: 'Subflow Fwd Bytes', value: event.raw_data['Subflow Fwd Bytes'], contribution: 'Positive', icon: TrendingUp, color: 'text-orange-400', reason: 'Larger-than-normal subflow byte count, characteristic of complex HTTP requests/payloads.' },
                { name: 'Flow Duration', value: event.raw_data['Flow Duration'], contribution: 'Negative', icon: TrendingDown, color: 'text-cyan-400', reason: 'The short flow duration is typical, but other metrics are more dominant in this prediction.' },
            ]
        };
    }
    return null;
};

// --- Remediation Logic ---

const getRemediationStrategies = (type, source_ip) => {
    const immediateAction = `Immediately **block the source IP address** (${source_ip}) at the perimeter firewall or network access control list (ACL).`;
    
    if (type === 'DDoS') {
        return {
            immediate: immediateAction,
            salvage: [
                "**Activate Cloud DDoS Protection:** Enable rate limiting, SYN cookie protection, and scrubbing services provided by your cloud provider (e.g., AWS Shield Advanced, Azure DDoS Protection).",
                "**Traffic Sinkholing/Blackholing:** Direct all traffic from the attack source to a null route if the attack volume overwhelms infrastructure.",
            ],
            prevent: [
                "**Implement Adaptive Rate Limiting:** Enforce strict request limits across all network layers and APIs, adjusting thresholds dynamically based on baseline traffic.",
                "**Use Content Delivery Networks (CDNs):** Distribute traffic geographically and leverage CDN edge locations to absorb volumetric attacks before they reach the origin server.",
                "**Cloud WAF Protection:** Configure your Web Application Firewall (WAF) to filter high-volume, low-payload traffic consistent with SYN floods.",
            ]
        };
    } else if (type === 'PortScan') {
        return {
            immediate: immediateAction,
            salvage: [
                "**Disable Unnecessary Ports:** Review and immediately close any ports detected in the scan that are not essential for public access (Principle of Least Port Exposure).",
                "**Implement Adaptive Firewall Rules:** Configure firewalls to automatically block IPs that trigger sequential connection failures or rapidly probe ports within a short time window.",
            ],
            prevent: [
                "**Network Segmentation:** Use private subnets, VPCs, and security groups to isolate critical assets, ensuring exposed ports lead only to non-sensitive zones.",
                "**Intrusion Prevention System (IPS):** Deploy IPS signatures specifically designed to detect and drop sequential port sweeping and host discovery attempts.",
                "**Regular Vulnerability Scanning:** Proactively scan your own network boundaries to ensure no unexpected or unauthorized ports are open to the public internet.",
            ]
        };
    } else if (type === 'WebAttack') {
        return {
            immediate: immediateAction,
            salvage: [
                "**Web Application Firewall (WAF) Review:** Verify that the WAF is enabled and configured with the latest rule sets against common injection attacks (SQLi, XSS, Command Injection).",
                "**Input Sanitization Audit:** Review application logs for the specific payload used in the attack and prioritize patching the vulnerable endpoint by escaping or validating user input.",
            ],
            prevent: [
                "**Principle of Least Privilege (PoLP):** Ensure the cloud service account or web application backend process only runs with the minimum permissions required.",
                "**Regular Code Security Audits (SAST/DAST):** Integrate Static and Dynamic Application Security Testing tools into your CI/CD pipeline to catch vulnerabilities before deployment.",
                "**Parameterized Queries:** Always use parameterized statements (prepared statements) for all database interactions to eliminate SQL injection risks.",
            ]
        };
    }
    return null;
};


// --- Component Definitions ---

// Custom Card for displaying a single XAI feature explanation
const XAIFeatureCard = ({ feature }) => {
    const Icon = feature.icon;
    
    // Format values for readability
    const displayValue = (typeof feature.value === 'number' && feature.value > 1000)
        ? feature.value.toLocaleString()
        : (typeof feature.value === 'number' ? feature.value.toFixed(1) : feature.value); 

    return (
        <div className="bg-gray-700 p-4 rounded-xl shadow-xl border border-gray-700/50 transition-all duration-300 hover:border-cyan-500">
            <div className="flex items-center space-x-3 mb-2">
                <Icon className={`w-5 h-5 ${feature.color}`} />
                <h4 className="text-sm font-semibold text-gray-200">{feature.name}</h4>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full 
                    ${feature.contribution.includes('Strong') ? 'bg-red-900 text-red-300' : feature.contribution.includes('Negative') ? 'bg-cyan-900 text-cyan-300' : 'bg-orange-900 text-orange-300'}`}
                >
                    {feature.contribution}
                </span>
            </div>
            <p className="text-lg font-extrabold text-white font-mono">{displayValue}</p>
            <p className="text-xs text-gray-400 mt-1">{feature.reason}</p>
        </div>
    );
};

// Main Component
const App = () => {
    const [events, setEvents] = useState([]);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    /**
     * Simulates loading and transforming the data from the Parquet file.
     * In a real system, this function would perform a fetch request to the 
     * backend API endpoint for the latest alerts summary.
     */
    const loadData = useCallback(() => {
        setIsLoading(true);
        // Simulate network delay for fetching and processing
        setTimeout(() => {
            const initialData = rawDataDDoS.sort((a, b) => b.id - a.id);
            setEvents(initialData);

            // Select the most recent alert for initial display
            const firstAlert = initialData.find(e => e.status === 'Alert');
            setSelectedAlert(firstAlert || initialData[0]);
            setIsLoading(false);
        }, 1500); 
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);


    /**
     * Handles selecting an event from the timeline.
     * In a real system, this function would call the dedicated XAI API endpoint:
     * fetch(`YOUR_SERVER_URL/api/v1/alert/${eventSummary.id}/explain`)
     */
    const handleSelectAlert = useCallback((event) => {
        // In a real app, you would set a loading state here and fetch
        // the full details + XAI explanation from the backend.
        setSelectedAlert(event);
    }, []);

    // Display state: Loading, Alert, or Normal
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900 font-['Inter']">
                <div className="flex items-center space-x-3 text-lg font-medium text-cyan-400">
                    <svg className="animate-spin h-5 w-5 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Loading and processing security flows...</span>
                </div>
            </div>
        );
    }

    const explanation = selectedAlert ? getXAIExplanation(selectedAlert) : null;
    const remediation = selectedAlert ? getRemediationStrategies(selectedAlert.type, selectedAlert.source_ip) : null;
    const isAlert = selectedAlert?.status === 'Alert';
    const alertCount = events.filter(e => e.status === 'Alert').length;
    
    // Data extraction for the raw metrics table
    const rawDataKeys = selectedAlert?.raw_data ? Object.keys(selectedAlert.raw_data) : [];
    const rawDataValues = selectedAlert?.raw_data ? Object.values(selectedAlert.raw_data) : [];

    return (
        <div className="min-h-screen bg-gray-900 p-4 sm:p-8 font-['Inter']">
            <script src="https://cdn.tailwindcss.com"></script>

            {/* Header */}
            <header className="bg-gray-800 p-6 rounded-xl shadow-2xl mb-8 border-b-4 border-cyan-500">
                <div className="flex items-center space-x-4">
                    <Shield className="w-8 h-8 text-cyan-400" />
                    <h1 className="text-3xl font-extrabold text-white tracking-wider">AI-Enhanced Cloud Security Dashboard</h1>
                </div>
                <p className="text-gray-400 mt-2">Real-time intrusion detection with Explainable AI (XAI) insights. Data simulated from DDoS traffic.</p>
            </header>

            {/* Main Layout: Timeline (Left) and Details (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* 1. Alert Timeline (Left Column) */}
                <div className="lg:col-span-1 bg-gray-800 p-6 rounded-xl shadow-2xl h-fit max-h-[85vh] overflow-y-auto border border-gray-700">
                    <h2 className="text-xl font-bold text-cyan-400 border-b border-gray-700 pb-3 mb-4">Security Timeline ({alertCount} Alerts)</h2>
                    <div className="space-y-4">
                        {events.map((event) => (
                            <button
                                key={event.id}
                                onClick={() => handleSelectAlert(event)}
                                className={`w-full p-3 text-left flex items-center space-x-3 rounded-xl transition-all duration-200 shadow-md
                                    ${event.id === selectedAlert?.id 
                                        ? 'bg-cyan-900/50 border-2 border-cyan-400 shadow-cyan-800/30' 
                                        : 'bg-gray-700 hover:bg-gray-600 border border-gray-700'}`}
                            >
                                <span className={`w-3 h-3 rounded-full ${getSeverityColor(event.severity)}`} title={event.severity}></span>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium truncate ${event.id === selectedAlert?.id ? 'text-white' : 'text-gray-200'}`} title={event.source_ip}>{event.type} from {event.source_ip}</p>
                                    <p className="text-xs text-gray-400 flex items-center space-x-1">
                                        <Clock className="w-3 h-3" />
                                        <span>{selectedAlert && event.timestamp.split(' ')[1]}</span>
                                    </p>
                                </div>
                                <span className={`text-xs font-extrabold ${event.status === 'Alert' ? 'text-red-400' : 'text-green-400'}`}>
                                    {event.status}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. Alert/Flow Details (Right Column - Main Content) */}
                <div className="lg:col-span-3">
                    {selectedAlert ? (
                        <div className="space-y-8">
                            
                            {/* What & When: Basic Alert Details */}
                            <div className={`bg-gray-800 p-6 rounded-xl shadow-2xl border-t-4 ${isAlert ? 'border-red-500' : 'border-green-500'}`}>
                                <div className="flex justify-between items-start">
                                    <h2 className={`text-3xl font-extrabold ${isAlert ? 'text-red-400' : 'text-green-400'} flex items-center space-x-3`}>
                                        {getIcon(selectedAlert.type)}
                                        <span>{selectedAlert.type} {isAlert ? 'Detected' : 'Traffic'}</span>
                                    </h2>
                                    <span className={`px-3 py-1 text-sm font-bold rounded-full text-white ${getSeverityColor(selectedAlert.severity)}`}>
                                        Severity: {selectedAlert.severity}
                                    </span>
                                </div>
                                
                                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-400">
                                    <div className="bg-gray-700 p-3 rounded-xl">
                                        <p className="font-semibold text-gray-200">Timestamp</p>
                                        <p>{selectedAlert.timestamp.split(' ')[0]}</p>
                                        <p>{selectedAlert.timestamp.split(' ')[1]}</p>
                                    </div>
                                    <div className="bg-gray-700 p-3 rounded-xl">
                                        <p className="font-semibold text-gray-200">Source IP</p>
                                        <p className="text-cyan-400 font-mono">{selectedAlert.source_ip}</p>
                                    </div>
                                    <div className="bg-gray-700 p-3 rounded-xl">
                                        <p className="font-semibold text-gray-200">Destination IP</p>
                                        <p className="text-cyan-400 font-mono">10.0.0.1</p>
                                    </div>
                                    <div className="bg-gray-700 p-3 rounded-xl">
                                        <p className="font-semibold text-gray-200">Protocol</p>
                                        <p>TCP/UDP</p>
                                    </div>
                                </div>
                            </div>
                            
                            {/* The WHY: XAI Explanation Block */}
                            {isAlert && explanation ? (
                                <div className="bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-700">
                                    <h3 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center space-x-2">
                                        <BarChart3 className="w-6 h-6 text-cyan-400" />
                                        <span>XAI Insight: Why This Alert?</span>
                                    </h3>
                                    <p className="text-gray-300 mb-6">{explanation.description}</p>
                                    
                                    <h4 className="text-lg font-bold text-gray-200 border-b border-gray-700 pb-2 mb-4">Top Feature Contributions (Simulated SHAP/LIME)</h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {explanation.features.map((feature, index) => (
                                            <XAIFeatureCard key={index} feature={feature} />
                                        ))}
                                    </div>

                                    <div className="mt-6 p-4 bg-gray-700 border-l-4 border-cyan-500 rounded-xl text-sm text-cyan-300">
                                        <p className="font-semibold">Analyst Note:</p>
                                        <p>Features marked **Strong Positive** are the primary indicators that pushed the model's confidence toward the current alert type. These are the key metrics to investigate.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gray-800 p-6 rounded-xl shadow-2xl border-t-4 border-green-500">
                                    <h3 className="text-2xl font-semibold text-green-400 mb-4 flex items-center space-x-2">
                                        <CheckCircle className="w-6 h-6" />
                                        <span>Normal Traffic Profile</span>
                                    </h3>
                                    <p className="text-gray-300">This flow was classified as **Benign**. The model found its characteristics to be consistent with typical, non-malicious network activity.</p>
                                </div>
                            )}

                            {/* Action Plan: Remediation and Prevention Strategies */}
                            {isAlert && remediation && (
                                <div className="bg-gray-800 p-6 rounded-xl shadow-2xl border-t-4 border-blue-500 border border-gray-700">
                                    <h3 className="text-2xl font-bold text-blue-400 mb-4 flex items-center space-x-2">
                                        <Zap className="w-6 h-6 text-blue-400" />
                                        <span>Action Plan: Respond, Salvage, and Prevent</span>
                                    </h3>
                                    
                                    <div className="space-y-4">
                                        {/* Immediate Action */}
                                        <div className="p-4 bg-red-900/50 border-l-4 border-red-400 rounded-xl">
                                            <h4 className="text-sm font-bold text-red-300 mb-1 uppercase">Immediate Response</h4>
                                            <p className="text-red-200 text-sm">{remediation.immediate}</p>
                                        </div>

                                        {/* Salvage/Containment */}
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-200 border-b border-gray-700 pb-2 mb-3">Salvage & Containment ({selectedAlert.type})</h4>
                                            <ul className="list-disc list-inside space-y-2 text-sm text-gray-300 pl-4">
                                                {remediation.salvage.map((step, index) => (
                                                    <li key={index} className="pl-1">{step}</li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Prevention */}
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-200 border-b border-gray-700 pb-2 mb-3">Long-Term Prevention</h4>
                                            <ul className="list-disc list-inside space-y-2 text-sm text-gray-300 pl-4">
                                                {remediation.prevent.map((step, index) => (
                                                    <li key={index} className="pl-1">{step}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}

                             {/* Raw Data Table for Context */}
                            <div className="bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-700">
                                <h3 className="text-xl font-bold text-gray-200 mb-4">Raw Network Flow Metrics</h3>
                                {rawDataKeys.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-700">
                                            <thead className="bg-gray-700">
                                                <tr>
                                                    {rawDataKeys.map(key => (
                                                        <th key={key} className="px-4 py-2 text-left text-xs font-medium text-cyan-400 uppercase tracking-wider">
                                                            {key.replace(/([A-Z])/g, ' $1').trim()} {/* Make column headers readable */}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="bg-gray-800 divide-y divide-gray-700">
                                                <tr>
                                                    {rawDataValues.map((value, index) => (
                                                        <td key={index} className="px-4 py-2 whitespace-nowrap text-sm text-white font-mono">
                                                            {/* Format large numbers for readability, otherwise show one decimal place */}
                                                            {(typeof value === 'number' && value > 1000) ? value.toLocaleString() : value.toFixed(1)}
                                                        </td>
                                                    ))}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-400">No raw metrics available for this event.</p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-800 p-8 rounded-xl shadow-lg text-center border border-gray-700">
                            <p className="text-gray-400">Select an event from the timeline to view details and the XAI explanation.</p>
                        </div>
                    )}
                </div>
            </div>

            <footer className="mt-8 text-center text-sm text-gray-500">
                &copy; 2025 AI-Enhanced Virtual Security Application
            </footer>
        </div>
    );
};

export default App;
