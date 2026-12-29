// Space Operations Watch Floor Dashboard
// Dummy Data Generator and Renderer

// ============================================
// STATE
// ============================================
let state = {
    spaceWeather: {},
    systems: { spaceSgmt: [], groundSgmt: [] },
    requests: { ccirs: [], ssrs: [], rfis: [] },
    events: [],
    opsSupport: {},
    lastUpdated: null,
    activeRequestTab: 'ccirs',
    filters: {
        timeSensitive: false,
        commanderDecision: false
    }
};

const LAYOUT_STORAGE_KEY = 'spaceOpsDashboardLayout.v1';
const DEFAULT_LAYOUT = {
    left: ['space-weather', 'system-status', 'requests-status'],
    right: ['recent-events', 'ops-support', 'morning-brief']
};

let draggedCardId = null;

// ============================================
// UTILITY FUNCTIONS
// ============================================
function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour12: false });
}

function formatDateTime(date) {
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
}

function generateTimeAgo(minHours, maxHours) {
    const hours = randomInt(minHours, maxHours);
    const mins = randomInt(0, 59);
    const d = new Date();
    d.setHours(d.getHours() - hours, d.getMinutes() - mins);
    return formatTime(d);
}

function generateTimeFuture(minHours, maxHours) {
    const hours = randomInt(minHours, maxHours);
    const d = new Date();
    d.setHours(d.getHours() + hours);
    return formatDateTime(d);
}

// ============================================
// DUMMY DATA GENERATORS
// ============================================
function generateSpaceWeather() {
    const statuses = ['Nominal', 'Elevated', 'Severe'];
    const weights = [0.6, 0.3, 0.1];
    const r = Math.random();
    let status = statuses[0];
    if (r > weights[0] + weights[1]) status = statuses[2];
    else if (r > weights[0]) status = statuses[1];

    const flareActivities = ['Low', 'Moderate', 'High'];
    const kpValues = [1, 2, 3, 4, 5, 6, 7, 8];

    const impacts = {
        'Nominal': [
            'No significant impact expected on operations',
            'All systems operating within normal parameters',
            'Minimal space weather effects anticipated'
        ],
        'Elevated': [
            'Minor comms degradation possible at high latitudes',
            'Potential GPS accuracy reduction of 2-5 meters',
            'Increased radiation exposure for LEO assets'
        ],
        'Severe': [
            'Significant HF radio blackouts expected polar regions',
            'GPS service disruptions likely, backup nav recommended',
            'Satellite anomalies possible, enhanced monitoring active'
        ]
    };

    const horizons = {
        'Nominal': 'Next 24-72 hours: stable conditions expected',
        'Elevated': 'Next 24 hours: conditions may intensify; monitoring CME arrival',
        'Severe': 'Next 12-24 hours: peak activity expected; recovery in 48-72 hours'
    };

    return {
        overallStatus: status,
        flareActivity: status === 'Severe' ? 'High' : (status === 'Elevated' ? 'Moderate' : randomChoice(['Low', 'Moderate'])),
        geomagneticIndex: `Kp ${status === 'Severe' ? randomInt(6, 8) : (status === 'Elevated' ? randomInt(4, 5) : randomInt(1, 3))}`,
        impactAssessment: randomChoice(impacts[status]),
        horizon: horizons[status]
    };
}

function generateSystems() {
    const satellites = [
        { name: 'SAPPHIRE', mission: 'Space Surveillance' },
        { name: 'NEOSAT-1', mission: 'Near Earth Object Tracking' },
        { name: 'SofS2 Demo', mission: 'Sensor Demonstration' },
        { name: 'RADARSAT-C1', mission: 'Maritime Domain Awareness' },
        { name: 'CASSIOPE-2', mission: 'Space Weather Monitoring' },
        { name: 'M3MSat', mission: 'AIS Maritime Tracking' }
    ];

    const groundStations = [
        { name: 'Abbotsford Antenna', location: 'BC, Canada' },
        { name: 'Ottawa Uplink', location: 'ON, Canada' },
        { name: 'Masstown TT&C', location: 'NS, Canada' },
        { name: 'Alert Ground Station', location: 'NU, Canada' },
        { name: 'Backup Site Alpha', location: 'AB, Canada' },
        { name: 'Mobile Unit 3', location: 'Deployed' }
    ];

    const satStatuses = ['Nominal', 'Degraded', 'Out of Service'];
    const satNotes = {
        'Nominal': ['All systems green', 'Operating normally', 'No issues reported', 'Performing within spec'],
        'Degraded': ['Reduced sensor capacity', 'Backup power active', 'Thermal regulation issue', 'Antenna gain reduced'],
        'Out of Service': ['Under safe mode', 'Awaiting recovery command', 'Investigating anomaly']
    };

    const gndStatuses = ['Operational', 'Degraded', 'Down'];
    const gndNotes = {
        'Operational': ['Fully operational', 'All links active', 'Normal operations'],
        'Degraded': ['Reduced bandwidth', 'Weather impact', 'Maintenance window'],
        'Down': ['Scheduled maintenance', 'Power outage', 'Equipment failure']
    };

    const numSats = randomInt(4, 6);
    const numGnd = randomInt(4, 6);

    const spaceSgmt = satellites.slice(0, numSats).map(sat => {
        const status = randomChoice(satStatuses.filter((_, i) => Math.random() > 0.3 * i));
        return {
            name: sat.name,
            mission: sat.mission,
            status: status,
            note: randomChoice(satNotes[status]),
            lastContact: generateTimeAgo(0, 4)
        };
    });

    const groundSgmt = groundStations.slice(0, numGnd).map(stn => {
        const status = randomChoice(gndStatuses.filter((_, i) => Math.random() > 0.25 * i));
        return {
            name: stn.name,
            location: stn.location,
            status: status,
            note: randomChoice(gndNotes[status])
        };
    });

    return { spaceSgmt, groundSgmt };
}

function generateRequests() {
    const ccirTitles = [
        'Unusual orbital maneuver detected - RSO 45892',
        'Potential conjunction threat to allied asset',
        'Unattributed launch detection - Central Asia',
        'Space debris field expansion observed',
        'Anomalous RF emissions from tracked object'
    ];

    const ssrCategories = ['Conjunction Assessment', 'Re-entry Prediction', 'SDA Query', 'Launch Analysis', 'Breakup Assessment'];
    const ssrRequesters = ['CJOC', 'CFINTCOM', 'Allied Partner', 'NORAD', 'USSPACECOM'];

    const rfiTopics = [
        'Historical tracking data for RSO cluster',
        'Orbital decay projection for derelict',
        'Sensor coverage gap analysis',
        'Maneuver detection methodology',
        'Space weather impact on surveillance'
    ];
    const rfiRequesters = ['DND Policy', 'GAC', 'CSIS', 'PCO', 'Allied Intel'];

    const ccirs = [];
    const numCcirs = randomInt(2, 4);
    for (let i = 0; i < numCcirs; i++) {
        const severity = randomChoice(['High', 'Medium', 'Low']);
        ccirs.push({
            id: `CCIR-${String(randomInt(1, 15)).padStart(2, '0')}`,
            title: randomChoice(ccirTitles),
            severity: severity,
            status: randomChoice(['Active', 'Monitoring', 'Resolved']),
            timeOpened: generateTimeAgo(1, 48),
            narrative: `Operators detected this condition at ${generateTimeAgo(2, 24)}. Initial assessment indicates ${severity.toLowerCase()} priority based on potential impact to ongoing operations. Coordination with external stakeholders is ${severity === 'High' ? 'required' : 'recommended'}.`
        });
    }

    const ssrs = [];
    const numSsrs = randomInt(3, 6);
    for (let i = 0; i < numSsrs; i++) {
        const feasibility = randomChoice(['Supported', 'Constrained', 'Not Supported']);
        const requiresCmd = Math.random() > 0.7;
        ssrs.push({
            id: `SSR-${randomInt(100, 200)}`,
            requester: randomChoice(ssrRequesters),
            category: randomChoice(ssrCategories),
            timeDue: generateTimeFuture(2, 48),
            feasibility: feasibility,
            requiresCommanderDecision: requiresCmd,
            timeSensitive: Math.random() > 0.6,
            narrative: `Request received from ${randomChoice(ssrRequesters)} for ${randomChoice(ssrCategories).toLowerCase()}. Current assessment: ${feasibility.toLowerCase()}. ${requiresCmd ? 'Commander decision required due to resource constraints or policy implications.' : 'Standard processing applies.'}`
        });
    }

    const rfis = [];
    const numRfis = randomInt(2, 5);
    for (let i = 0; i < numRfis; i++) {
        rfis.push({
            id: `RFI-${randomInt(200, 400)}`,
            requester: randomChoice(rfiRequesters),
            topic: randomChoice(rfiTopics),
            timeDue: generateTimeFuture(4, 72),
            status: randomChoice(['New', 'In Work', 'Sent']),
            timeSensitive: Math.random() > 0.7,
            narrative: `Information request regarding ${randomChoice(rfiTopics).toLowerCase()}. Analyst assigned and currently researching available data sources.`
        });
    }

    return { ccirs, ssrs, rfis };
}

function generateEvents() {
    const eventTypes = ['Launch', 'Re-entry', 'Maneuver', 'Conjunction', 'Anomaly'];
    const impacts = ['No Impact', 'Monitor', 'Action Required'];

    const eventTemplates = {
        'Launch': [
            { title: 'Falcon 9 Starlink deployment', summary: 'Commercial launch from Cape Canaveral. 23 satellites deployed to LEO constellation.' },
            { title: 'Soyuz crew rotation launch', summary: 'ISS crew rotation mission from Baikonur. Nominal trajectory confirmed.' },
            { title: 'Long March 5B orbital insertion', summary: 'Heavy lift launch detected. Payload assessment ongoing.' }
        ],
        'Re-entry': [
            { title: 'Debris re-entry over Pacific', summary: 'Predicted impact zone clear of population centers. No action required.' },
            { title: 'Defunct satellite decay', summary: 'Natural orbital decay. Re-entry window 24-48 hours.' }
        ],
        'Maneuver': [
            { title: 'RSO 42851 station-keeping burn', summary: 'Routine GEO maintenance detected. Pattern consistent with previous.' },
            { title: 'Unusual maneuver - Object 48291', summary: 'Significant delta-V observed. Trajectory change under analysis.' }
        ],
        'Conjunction': [
            { title: 'Close approach: ISS vs debris', summary: 'TCA in 8 hours. Miss distance 450m. Avoidance maneuver planning.' },
            { title: 'Commercial sat conjunction alert', summary: 'Probability of collision elevated. Owner notified for coordination.' }
        ],
        'Anomaly': [
            { title: 'Telemetry dropout - SAPPHIRE', summary: 'Brief telemetry loss. Signal recovered. Root cause analysis ongoing.' },
            { title: 'Unexpected brightness change', summary: 'Object attitude change suspected. Additional observations requested.' }
        ]
    };

    const numEvents = randomInt(5, 10);
    const events = [];

    for (let i = 0; i < numEvents; i++) {
        const type = randomChoice(eventTypes);
        const template = randomChoice(eventTemplates[type]);
        const impact = randomChoice(impacts);

        events.push({
            type: type,
            title: template.title,
            time: generateTimeAgo(0, 12),
            impact: impact,
            summary: template.summary,
            narrative: `Event detected at ${generateTimeAgo(0, 12)} local time. ${template.summary} Current assessment: ${impact.toLowerCase()}. ${impact === 'Action Required' ? 'Immediate coordination with operations team required.' : 'Monitoring continues per standard protocols.'}`
        });
    }

    // Sort by impact priority
    const impactOrder = { 'Action Required': 0, 'Monitor': 1, 'No Impact': 2 };
    events.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

    return events;
}

function generateOpsSupport() {
    const loads = ['Normal', 'Elevated', 'Surge'];
    const missions = [
        'Op VIGILANCE - Arctic Surveillance Support',
        'NATO Space Ops Coordination',
        'NORAD/USNORTHCOM SSA Data Exchange',
        'Coalition Maritime Domain Support',
        'Op LENTUS - Domestic Emergency Support',
        'Combined Space Ops Center Integration',
        'Ballistic Missile Warning Support',
        'Allied Re-entry Tracking'
    ];

    const stakeholders = ['CJOC', 'CFINTCOM', 'USSPACECOM', 'NORAD', 'NATO Space Centre', 'Five Eyes Partners', 'CSA'];

    const risks = [
        'Sensor maintenance window may impact coverage 0200-0400Z',
        'Elevated space weather may degrade HF communications',
        'Allied data-sharing agreement renewal pending',
        'Staffing constraints on night shift',
        'Backup processing facility offline for upgrade',
        'Increased conjunction screening load expected',
        'Weather impact on ground station operations'
    ];

    const focusItems = [
        'Tracking object cluster from recent breakup event',
        'Supporting NATO exercise space component',
        'Monitoring potential adversary repositioning',
        'Pre-positioning for expected launch activity',
        'Coordinating allied sensor tasking optimization'
    ];

    const load = randomChoice(loads);
    const numMissions = load === 'Surge' ? randomInt(5, 7) : (load === 'Elevated' ? randomInt(4, 5) : randomInt(3, 4));
    const numRisks = randomInt(2, 4);

    return {
        overallLoad: load,
        activeSupportMissions: missions.slice(0, numMissions).map(m => ({
            name: m,
            narrative: `Active support mission providing space domain awareness and coordination. Priority level: ${randomChoice(['HIGH', 'MEDIUM', 'ROUTINE'])}.`
        })),
        externalStakeholders: stakeholders.slice(0, randomInt(4, 6)),
        constraintsRisks: risks.slice(0, numRisks),
        focusToday: randomChoice(focusItems)
    };
}

function generateAllData() {
    state.spaceWeather = generateSpaceWeather();
    state.systems = generateSystems();
    state.requests = generateRequests();
    state.events = generateEvents();
    state.opsSupport = generateOpsSupport();
    state.lastUpdated = new Date();
}

// ============================================
// RENDER FUNCTIONS
// ============================================
function getBadgeClass(value) {
    const normalized = value.toLowerCase().replace(/\s+/g, '-');
    return `badge-${normalized}`;
}

function renderSpaceWeather() {
    const sw = state.spaceWeather;
    const statusBadge = document.getElementById('space-weather-status');
    const content = document.getElementById('space-weather-content');

    statusBadge.textContent = sw.overallStatus;
    statusBadge.className = `status-badge ${getBadgeClass(sw.overallStatus)}`;

    content.innerHTML = `
        <div class="data-row" onclick="openModal('spaceWeather', null)">
            <span class="data-label">Flare Activity</span>
            <span class="data-value"><span class="status-badge ${getBadgeClass(sw.flareActivity)}">${sw.flareActivity}</span></span>
        </div>
        <div class="data-row" onclick="openModal('spaceWeather', null)">
            <span class="data-label">Geomagnetic Index</span>
            <span class="data-value">${sw.geomagneticIndex}</span>
        </div>
        <div class="data-row" onclick="openModal('spaceWeather', null)">
            <span class="data-label">Impact Assessment</span>
            <span class="data-value">${sw.impactAssessment}</span>
        </div>
        <div class="data-row" onclick="openModal('spaceWeather', null)">
            <span class="data-label">Outlook</span>
            <span class="data-value">${sw.horizon}</span>
        </div>
    `;
}

function renderSystemStatus() {
    const sys = state.systems;
    const content = document.getElementById('system-status-content');

    let spaceRows = sys.spaceSgmt.map((sat, idx) => `
        <tr onclick="openModal('satellite', ${idx})">
            <td>${sat.name}</td>
            <td><span class="status-badge ${getBadgeClass(sat.status)}">${sat.status}</span></td>
            <td>${sat.note}</td>
            <td>${sat.lastContact}</td>
        </tr>
    `).join('');

    let groundRows = sys.groundSgmt.map((stn, idx) => `
        <tr onclick="openModal('groundStation', ${idx})">
            <td>${stn.name}</td>
            <td><span class="status-badge ${getBadgeClass(stn.status)}">${stn.status}</span></td>
            <td>${stn.note}</td>
        </tr>
    `).join('');

    content.innerHTML = `
        <div class="subsection">
            <div class="subsection-title">Space Segment</div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Satellite</th>
                        <th>Status</th>
                        <th>Note</th>
                        <th>Last Contact</th>
                    </tr>
                </thead>
                <tbody>${spaceRows}</tbody>
            </table>
        </div>
        <div class="subsection">
            <div class="subsection-title">Ground Segment</div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Station</th>
                        <th>Status</th>
                        <th>Note</th>
                    </tr>
                </thead>
                <tbody>${groundRows}</tbody>
            </table>
        </div>
    `;
}

function renderRequestsStatus() {
    const req = state.requests;
    const content = document.getElementById('requests-status-content');
    const activeTab = state.activeRequestTab;

    // Apply filters
    let filteredCcirs = [...req.ccirs];
    let filteredSsrs = [...req.ssrs];
    let filteredRfis = [...req.rfis];

    if (state.filters.timeSensitive) {
        filteredSsrs = filteredSsrs.filter(s => s.timeSensitive);
        filteredRfis = filteredRfis.filter(r => r.timeSensitive);
    }

    if (state.filters.commanderDecision) {
        filteredSsrs = filteredSsrs.filter(s => s.requiresCommanderDecision);
        filteredCcirs = filteredCcirs.filter(c => c.severity === 'High');
    }

    const tabs = `
        <div class="request-tabs">
            <button class="request-tab ${activeTab === 'ccirs' ? 'active' : ''}" onclick="setRequestTab('ccirs')">
                CCIRs<span class="request-count">${filteredCcirs.length}</span>
            </button>
            <button class="request-tab ${activeTab === 'ssrs' ? 'active' : ''}" onclick="setRequestTab('ssrs')">
                SSRs<span class="request-count">${filteredSsrs.length}</span>
            </button>
            <button class="request-tab ${activeTab === 'rfis' ? 'active' : ''}" onclick="setRequestTab('rfis')">
                RFIs<span class="request-count">${filteredRfis.length}</span>
            </button>
        </div>
    `;

    let tableContent = '';

    if (activeTab === 'ccirs') {
        const rows = filteredCcirs.map((c, idx) => `
            <tr onclick="openModal('ccir', ${idx})">
                <td>${c.id}</td>
                <td>${c.title}</td>
                <td><span class="status-badge ${getBadgeClass(c.severity)}">${c.severity}</span></td>
                <td><span class="status-badge ${getBadgeClass(c.status)}">${c.status}</span></td>
                <td>${c.timeOpened}</td>
            </tr>
        `).join('');

        tableContent = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Severity</th>
                        <th>Status</th>
                        <th>Opened</th>
                    </tr>
                </thead>
                <tbody>${rows || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">No items</td></tr>'}</tbody>
            </table>
        `;
    } else if (activeTab === 'ssrs') {
        const rows = filteredSsrs.map((s, idx) => `
            <tr onclick="openModal('ssr', ${idx})">
                <td>${s.id}</td>
                <td>${s.requester}</td>
                <td>${s.category}</td>
                <td>${s.timeDue}</td>
                <td><span class="status-badge ${getBadgeClass(s.feasibility)}">${s.feasibility}</span></td>
                <td>${s.requiresCommanderDecision ? '<span class="commander-flag">CMD</span>' : ''}</td>
            </tr>
        `).join('');

        tableContent = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Requester</th>
                        <th>Category</th>
                        <th>Due</th>
                        <th>Feasibility</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>${rows || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">No items</td></tr>'}</tbody>
            </table>
        `;
    } else if (activeTab === 'rfis') {
        const rows = filteredRfis.map((r, idx) => `
            <tr onclick="openModal('rfi', ${idx})">
                <td>${r.id}</td>
                <td>${r.requester}</td>
                <td>${r.topic}</td>
                <td>${r.timeDue}</td>
                <td><span class="status-badge ${getBadgeClass(r.status)}">${r.status}</span></td>
            </tr>
        `).join('');

        tableContent = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Requester</th>
                        <th>Topic</th>
                        <th>Due</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>${rows || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">No items</td></tr>'}</tbody>
            </table>
        `;
    }

    content.innerHTML = tabs + tableContent;
}

function renderRecentEvents() {
    const events = state.events;
    const content = document.getElementById('recent-events-content');

    const eventItems = events.map((evt, idx) => `
        <div class="event-item impact-${evt.impact.toLowerCase().replace(/\s+/g, '-')}" onclick="openModal('event', ${idx})">
            <div class="event-time">${evt.time}</div>
            <div class="event-content">
                <div class="event-title">
                    <span class="event-type">${evt.type}</span>
                    ${evt.title}
                </div>
                <div class="event-summary">${evt.summary}</div>
            </div>
            <div>
                <span class="status-badge ${getBadgeClass(evt.impact)}">${evt.impact}</span>
            </div>
        </div>
    `).join('');

    content.innerHTML = eventItems || '<p class="placeholder-text">No recent events</p>';
}

function renderOpsSupport() {
    const ops = state.opsSupport;
    const statusBadge = document.getElementById('ops-support-status');
    const content = document.getElementById('ops-support-content');

    statusBadge.textContent = ops.overallLoad;
    statusBadge.className = `status-badge ${getBadgeClass(ops.overallLoad)}`;

    const missionsList = ops.activeSupportMissions.map((m, idx) =>
        `<li onclick="openModal('mission', ${idx})" style="cursor:pointer;">${m.name}</li>`
    ).join('');

    const stakeholdersList = ops.externalStakeholders.map(s => `<li>${s}</li>`).join('');
    const risksList = ops.constraintsRisks.map(r => `<li>${r}</li>`).join('');

    content.innerHTML = `
        <div class="subsection">
            <div class="subsection-title">Active Support Missions (${ops.activeSupportMissions.length})</div>
            <ul class="ops-list">${missionsList}</ul>
        </div>
        <div class="subsection">
            <div class="subsection-title">External Stakeholders</div>
            <ul class="ops-list">${stakeholdersList}</ul>
        </div>
        <div class="subsection">
            <div class="subsection-title">Constraints & Risks</div>
            <ul class="ops-list constraints">${risksList}</ul>
        </div>
        <div class="focus-box">
            <div class="focus-label">Today's Focus</div>
            <div class="focus-text">${ops.focusToday}</div>
        </div>
    `;
}

function render() {
    renderSpaceWeather();
    renderSystemStatus();
    renderRequestsStatus();
    renderRecentEvents();
    renderOpsSupport();
    document.getElementById('last-updated').textContent = formatTime(state.lastUpdated);
}

// ============================================
// MODAL FUNCTIONS
// ============================================
function openModal(type, index) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');

    let modalHtml = '';
    let modalTitle = '';

    switch(type) {
        case 'spaceWeather':
            const sw = state.spaceWeather;
            modalTitle = 'Space Weather Details';
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">Overall Status</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(sw.overallStatus)}">${sw.overallStatus}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Flare Activity</div>
                    <div class="modal-field-value">${sw.flareActivity}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Geomagnetic Index</div>
                    <div class="modal-field-value">${sw.geomagneticIndex}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Impact Assessment</div>
                    <div class="modal-field-value">${sw.impactAssessment}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Outlook</div>
                    <div class="modal-field-value">${sw.horizon}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Detailed Analysis</div>
                    <div class="modal-narrative-text">
                        Current space weather conditions are assessed as ${sw.overallStatus.toLowerCase()}. Solar flare activity is ${sw.flareActivity.toLowerCase()} with geomagnetic storm index at ${sw.geomagneticIndex}. ${sw.impactAssessment}. Forecast: ${sw.horizon}. Operators should continue standard monitoring protocols and report any anomalies to the watch floor supervisor.
                    </div>
                </div>
            `;
            break;

        case 'satellite':
            const sat = state.systems.spaceSgmt[index];
            modalTitle = `Satellite: ${sat.name}`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">Name</div>
                    <div class="modal-field-value">${sat.name}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Mission</div>
                    <div class="modal-field-value">${sat.mission}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Status</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(sat.status)}">${sat.status}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Current Note</div>
                    <div class="modal-field-value">${sat.note}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Last Contact</div>
                    <div class="modal-field-value">${sat.lastContact}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Asset Summary</div>
                    <div class="modal-narrative-text">
                        ${sat.name} is a ${sat.mission.toLowerCase()} asset currently in ${sat.status.toLowerCase()} status. Last telemetry was received at ${sat.lastContact}. ${sat.note}. Standard health and status monitoring continues. Contact the satellite operations center for detailed subsystem status.
                    </div>
                </div>
            `;
            break;

        case 'groundStation':
            const stn = state.systems.groundSgmt[index];
            modalTitle = `Ground Station: ${stn.name}`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">Name</div>
                    <div class="modal-field-value">${stn.name}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Location</div>
                    <div class="modal-field-value">${stn.location}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Status</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(stn.status)}">${stn.status}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Current Note</div>
                    <div class="modal-field-value">${stn.note}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Station Summary</div>
                    <div class="modal-narrative-text">
                        ${stn.name} located at ${stn.location} is currently ${stn.status.toLowerCase()}. ${stn.note}. This station provides telemetry, tracking, and command capabilities for assigned space assets. Contact ground operations for maintenance schedules and capacity updates.
                    </div>
                </div>
            `;
            break;

        case 'ccir':
            const ccir = state.requests.ccirs[index];
            modalTitle = `CCIR: ${ccir.id}`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">ID</div>
                    <div class="modal-field-value">${ccir.id}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Title</div>
                    <div class="modal-field-value">${ccir.title}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Severity</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(ccir.severity)}">${ccir.severity}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Status</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(ccir.status)}">${ccir.status}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Time Opened</div>
                    <div class="modal-field-value">${ccir.timeOpened}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Details</div>
                    <div class="modal-narrative-text">${ccir.narrative}</div>
                </div>
            `;
            break;

        case 'ssr':
            const ssr = state.requests.ssrs[index];
            modalTitle = `SSR: ${ssr.id}`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">ID</div>
                    <div class="modal-field-value">${ssr.id}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Requester</div>
                    <div class="modal-field-value">${ssr.requester}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Category</div>
                    <div class="modal-field-value">${ssr.category}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Time Due</div>
                    <div class="modal-field-value">${ssr.timeDue}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Feasibility</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(ssr.feasibility)}">${ssr.feasibility}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Commander Decision Required</div>
                    <div class="modal-field-value">${ssr.requiresCommanderDecision ? '<span class="commander-flag">YES</span>' : 'No'}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Time Sensitive</div>
                    <div class="modal-field-value">${ssr.timeSensitive ? 'Yes' : 'No'}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Details</div>
                    <div class="modal-narrative-text">${ssr.narrative}</div>
                </div>
            `;
            break;

        case 'rfi':
            const rfi = state.requests.rfis[index];
            modalTitle = `RFI: ${rfi.id}`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">ID</div>
                    <div class="modal-field-value">${rfi.id}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Requester</div>
                    <div class="modal-field-value">${rfi.requester}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Topic</div>
                    <div class="modal-field-value">${rfi.topic}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Time Due</div>
                    <div class="modal-field-value">${rfi.timeDue}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Status</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(rfi.status)}">${rfi.status}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Time Sensitive</div>
                    <div class="modal-field-value">${rfi.timeSensitive ? 'Yes' : 'No'}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Details</div>
                    <div class="modal-narrative-text">${rfi.narrative}</div>
                </div>
            `;
            break;

        case 'event':
            const evt = state.events[index];
            modalTitle = `Event: ${evt.title}`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">Type</div>
                    <div class="modal-field-value"><span class="status-badge badge-info">${evt.type}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Title</div>
                    <div class="modal-field-value">${evt.title}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Time</div>
                    <div class="modal-field-value">${evt.time}</div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Impact</div>
                    <div class="modal-field-value"><span class="status-badge ${getBadgeClass(evt.impact)}">${evt.impact}</span></div>
                </div>
                <div class="modal-field">
                    <div class="modal-field-label">Summary</div>
                    <div class="modal-field-value">${evt.summary}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Full Details</div>
                    <div class="modal-narrative-text">${evt.narrative}</div>
                </div>
            `;
            break;

        case 'mission':
            const mission = state.opsSupport.activeSupportMissions[index];
            modalTitle = `Mission Support`;
            modalHtml = `
                <div class="modal-field">
                    <div class="modal-field-label">Mission Name</div>
                    <div class="modal-field-value">${mission.name}</div>
                </div>
                <div class="modal-narrative">
                    <div class="modal-narrative-title">Details</div>
                    <div class="modal-narrative-text">${mission.narrative}</div>
                </div>
            `;
            break;
    }

    title.textContent = modalTitle;
    content.innerHTML = modalHtml;
    overlay.style.display = 'flex';
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
}

// ============================================
// BRIEF GENERATOR
// ============================================
function generateMorningBrief() {
    const sw = state.spaceWeather;
    const sys = state.systems;
    const req = state.requests;
    const events = state.events;
    const ops = state.opsSupport;

    const briefDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const degradedSats = sys.spaceSgmt.filter(s => s.status !== 'Nominal');
    const degradedGnd = sys.groundSgmt.filter(s => s.status !== 'Operational');
    const activeCcirs = req.ccirs.filter(c => c.status === 'Active');
    const cmdDecisionSsrs = req.ssrs.filter(s => s.requiresCommanderDecision);
    const topEvents = events.slice(0, 5);

    let brief = `SPACE OPERATIONS WATCH FLOOR
COMMANDER'S MORNING BRIEF
${briefDate}
Generated: ${formatTime(new Date())}

${'='.repeat(50)}

1. SPACE WEATHER
${'─'.repeat(50)}
Overall Status: ${sw.overallStatus.toUpperCase()}
Flare Activity: ${sw.flareActivity}
Geomagnetic Index: ${sw.geomagneticIndex}

Assessment: ${sw.impactAssessment}

Outlook: ${sw.horizon}

${'='.repeat(50)}

2. SYSTEM STATUS
${'─'.repeat(50)}
SPACE SEGMENT (${sys.spaceSgmt.length} assets):
${sys.spaceSgmt.map(s => `  • ${s.name}: ${s.status.toUpperCase()} - ${s.note}`).join('\n')}

GROUND SEGMENT (${sys.groundSgmt.length} stations):
${sys.groundSgmt.map(s => `  • ${s.name}: ${s.status.toUpperCase()} - ${s.note}`).join('\n')}

${degradedSats.length + degradedGnd.length > 0 ? `
DEGRADED/OFFLINE SYSTEMS REQUIRING ATTENTION:
${degradedSats.map(s => `  • [SAT] ${s.name}: ${s.status} - ${s.note}`).join('\n')}
${degradedGnd.map(s => `  • [GND] ${s.name}: ${s.status} - ${s.note}`).join('\n')}
` : 'All systems nominal.\n'}

${'='.repeat(50)}

3. CCIR / SSR / RFI STATUS
${'─'.repeat(50)}
CCIRs: ${req.ccirs.length} total (${activeCcirs.length} active)
${activeCcirs.map(c => `  • ${c.id}: ${c.title} [${c.severity}]`).join('\n') || '  No active CCIRs'}

SSRs: ${req.ssrs.length} total
${req.ssrs.map(s => `  • ${s.id}: ${s.category} from ${s.requester} - ${s.feasibility}${s.requiresCommanderDecision ? ' [CMD DECISION REQ]' : ''}`).join('\n')}

RFIs: ${req.rfis.length} total
${req.rfis.map(r => `  • ${r.id}: ${r.topic} - ${r.status}`).join('\n')}

${cmdDecisionSsrs.length > 0 ? `
** ITEMS REQUIRING COMMANDER DECISION:
${cmdDecisionSsrs.map(s => `  • ${s.id}: ${s.category} from ${s.requester}`).join('\n')}
` : ''}

${'='.repeat(50)}

4. RECENT EVENTS (Top 5)
${'─'.repeat(50)}
${topEvents.map(e => `[${e.time}] ${e.type.toUpperCase()}: ${e.title}
         Impact: ${e.impact} - ${e.summary}`).join('\n\n')}

${'='.repeat(50)}

5. CURRENT OPERATIONS SUPPORT
${'─'.repeat(50)}
Overall Load: ${ops.overallLoad.toUpperCase()}

Active Support Missions (${ops.activeSupportMissions.length}):
${ops.activeSupportMissions.map(m => `  • ${m.name}`).join('\n')}

External Stakeholders: ${ops.externalStakeholders.join(', ')}

Constraints & Risks:
${ops.constraintsRisks.map(r => `  • ${r}`).join('\n')}

TODAY'S FOCUS: ${ops.focusToday}

${'='.repeat(50)}
END OF BRIEF
${'='.repeat(50)}
`;

    const content = document.getElementById('morning-brief-content');
    const copyBtn = document.getElementById('copy-brief-btn');

    content.innerHTML = `<pre class="brief-content">${brief}</pre>`;
    copyBtn.style.display = 'inline-block';
    copyBtn.onclick = () => copyBriefToClipboard(brief);

    // Open summary page in new tab
    openBriefSummaryPage();
}

function openBriefSummaryPage() {
    const sw = state.spaceWeather;
    const sys = state.systems;
    const req = state.requests;
    const events = state.events;
    const ops = state.opsSupport;

    const briefDate = new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    const briefTime = formatTime(new Date());

    // Helper to get status color
    const getStatusColor = (status) => {
        const s = status.toLowerCase();
        if (['nominal', 'operational', 'supported', 'no impact', 'low', 'resolved', 'sent', 'normal'].some(x => s.includes(x))) return '#22c55e';
        if (['elevated', 'degraded', 'constrained', 'monitor', 'medium', 'moderate', 'in work', 'monitoring'].some(x => s.includes(x))) return '#f59e0b';
        if (['severe', 'out of service', 'down', 'not supported', 'action required', 'high', 'surge', 'new', 'active'].some(x => s.includes(x))) return '#ef4444';
        return '#3b82f6';
    };

    const getStatusBgColor = (status) => {
        const color = getStatusColor(status);
        if (color === '#22c55e') return 'rgba(34, 197, 94, 0.15)';
        if (color === '#f59e0b') return 'rgba(245, 158, 11, 0.15)';
        if (color === '#ef4444') return 'rgba(239, 68, 68, 0.15)';
        return 'rgba(59, 130, 246, 0.15)';
    };

    const makeBadge = (text) => {
        const color = getStatusColor(text);
        return `<span style="display:inline-block;padding:2px 6px;font-size:10px;font-weight:600;text-transform:uppercase;border-radius:3px;background:${getStatusBgColor(text)};color:${color};">${text}</span>`;
    };

    // Summary counts
    const nominalSats = sys.spaceSgmt.filter(s => s.status === 'Nominal').length;
    const nominalGnd = sys.groundSgmt.filter(s => s.status === 'Operational').length;
    const activeCcirs = req.ccirs.filter(c => c.status === 'Active').length;
    const cmdDecisionItems = req.ssrs.filter(s => s.requiresCommanderDecision).length;
    const actionEvents = events.filter(e => e.impact === 'Action Required').length;
    const monitorEvents = events.filter(e => e.impact === 'Monitor').length;

    // Event type counts
    const eventCounts = {
        'Launch': events.filter(e => e.type === 'Launch').length,
        'Re-entry': events.filter(e => e.type === 'Re-entry').length,
        'Maneuver': events.filter(e => e.type === 'Maneuver').length,
        'Conjunction': events.filter(e => e.type === 'Conjunction').length,
        'Anomaly': events.filter(e => e.type === 'Anomaly').length
    };

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Morning Brief - ${briefDate}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body {
            height: 100%;
            overflow: hidden;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #0a0e14;
            color: #e6e8eb;
            padding: 12px;
            display: flex;
            flex-direction: column;
        }
        .header {
            text-align: center;
            padding-bottom: 10px;
            border-bottom: 1px solid #2d3748;
            flex-shrink: 0;
        }
        .header h1 {
            font-size: 1.1rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .header .meta {
            color: #8b949e;
            font-size: 0.75rem;
            margin-top: 2px;
        }
        .header .meta span { color: #3b82f6; }
        .grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(2, 1fr);
            gap: 10px;
            flex: 1;
            margin-top: 10px;
            min-height: 0;
        }
        .box {
            background: #161d27;
            border: 1px solid #2d3748;
            border-radius: 6px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .box-header {
            background: #111820;
            padding: 6px 10px;
            border-bottom: 1px solid #2d3748;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-shrink: 0;
        }
        .box-header h2 {
            font-size: 0.7rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .box-body {
            padding: 8px 10px;
            font-size: 0.75rem;
            flex: 1;
            overflow: hidden;
        }
        .stat-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 3px 0;
            border-bottom: 1px solid rgba(45,55,72,0.5);
        }
        .stat-row:last-child { border-bottom: none; }
        .stat-label { color: #8b949e; }
        .stat-value { font-weight: 600; }
        .summary-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 6px;
        }
        .summary-item {
            background: #111820;
            padding: 6px 8px;
            border-radius: 4px;
            text-align: center;
        }
        .summary-number {
            font-size: 1.2rem;
            font-weight: 700;
            line-height: 1;
        }
        .summary-label {
            font-size: 0.6rem;
            color: #8b949e;
            text-transform: uppercase;
            margin-top: 2px;
        }
        .green { color: #22c55e; }
        .yellow { color: #f59e0b; }
        .red { color: #ef4444; }
        .blue { color: #3b82f6; }
        .mini-list {
            font-size: 0.7rem;
            color: #8b949e;
        }
        .mini-list div {
            padding: 2px 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .focus-box {
            margin-top: 6px;
            padding: 6px;
            background: rgba(59,130,246,0.1);
            border: 1px solid rgba(59,130,246,0.3);
            border-radius: 4px;
            font-size: 0.7rem;
        }
        .focus-label {
            font-size: 0.6rem;
            text-transform: uppercase;
            color: #3b82f6;
        }
        @media print {
            body { background: white; color: black; }
            .box { border-color: #ccc; }
            .box-header { background: #f5f5f5; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Commander's Morning Brief</h1>
        <div class="meta"><span>${briefDate}</span> | Generated: ${briefTime}</div>
    </div>

    <div class="grid">
        <!-- Box 1: Space Weather -->
        <div class="box">
            <div class="box-header">
                <h2>Space Weather</h2>
                ${makeBadge(sw.overallStatus)}
            </div>
            <div class="box-body">
                <div class="stat-row">
                    <span class="stat-label">Flare Activity</span>
                    <span class="stat-value">${makeBadge(sw.flareActivity)}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Geomagnetic</span>
                    <span class="stat-value">${sw.geomagneticIndex}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Impact</span>
                    <span class="stat-value" style="font-size:0.65rem;font-weight:400;max-width:60%;text-align:right;">${sw.impactAssessment}</span>
                </div>
            </div>
        </div>

        <!-- Box 2: System Status -->
        <div class="box">
            <div class="box-header">
                <h2>System Status</h2>
            </div>
            <div class="box-body">
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="summary-number ${nominalSats === sys.spaceSgmt.length ? 'green' : 'yellow'}">${nominalSats}/${sys.spaceSgmt.length}</div>
                        <div class="summary-label">Space Nominal</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-number ${nominalGnd === sys.groundSgmt.length ? 'green' : 'yellow'}">${nominalGnd}/${sys.groundSgmt.length}</div>
                        <div class="summary-label">Ground Operational</div>
                    </div>
                </div>
                <div class="mini-list" style="margin-top:6px;">
                    ${sys.spaceSgmt.filter(s => s.status !== 'Nominal').map(s => `<div>${makeBadge(s.status)} ${s.name}</div>`).join('')}
                    ${sys.groundSgmt.filter(s => s.status !== 'Operational').map(s => `<div>${makeBadge(s.status)} ${s.name}</div>`).join('')}
                    ${sys.spaceSgmt.filter(s => s.status !== 'Nominal').length + sys.groundSgmt.filter(s => s.status !== 'Operational').length === 0 ? '<div class="green">All systems nominal</div>' : ''}
                </div>
            </div>
        </div>

        <!-- Box 3: CCIR / SSR / RFI -->
        <div class="box">
            <div class="box-header">
                <h2>CCIR / SSR / RFI</h2>
            </div>
            <div class="box-body">
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="summary-number ${activeCcirs > 0 ? 'red' : 'green'}">${activeCcirs}</div>
                        <div class="summary-label">Active CCIRs</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-number blue">${req.ssrs.length}</div>
                        <div class="summary-label">SSRs</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-number blue">${req.rfis.length}</div>
                        <div class="summary-label">RFIs</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-number ${cmdDecisionItems > 0 ? 'red' : 'green'}">${cmdDecisionItems}</div>
                        <div class="summary-label">CMD Decision</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Box 4: Recent Events -->
        <div class="box">
            <div class="box-header">
                <h2>Recent Events</h2>
                <span style="font-size:0.65rem;color:#8b949e;">${events.length} total</span>
            </div>
            <div class="box-body">
                <div class="summary-grid" style="margin-bottom:6px;">
                    <div class="summary-item">
                        <div class="summary-number red">${actionEvents}</div>
                        <div class="summary-label">Action Req'd</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-number yellow">${monitorEvents}</div>
                        <div class="summary-label">Monitor</div>
                    </div>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Launches</span>
                    <span class="stat-value">${eventCounts['Launch']}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Re-entries</span>
                    <span class="stat-value">${eventCounts['Re-entry']}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Maneuvers</span>
                    <span class="stat-value">${eventCounts['Maneuver']}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Conjunctions</span>
                    <span class="stat-value">${eventCounts['Conjunction']}</span>
                </div>
            </div>
        </div>

        <!-- Box 5: Operations Support -->
        <div class="box">
            <div class="box-header">
                <h2>Ops Support</h2>
                ${makeBadge(ops.overallLoad)}
            </div>
            <div class="box-body">
                <div class="stat-row">
                    <span class="stat-label">Active Missions</span>
                    <span class="stat-value blue">${ops.activeSupportMissions.length}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Stakeholders</span>
                    <span class="stat-value">${ops.externalStakeholders.length}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Constraints</span>
                    <span class="stat-value yellow">${ops.constraintsRisks.length}</span>
                </div>
                <div class="focus-box">
                    <div class="focus-label">Today's Focus</div>
                    <div>${ops.focusToday}</div>
                </div>
            </div>
        </div>

        <!-- Box 6: Any Other Business -->
        <div class="box">
            <div class="box-header">
                <h2>Any Other Business</h2>
            </div>
            <div class="box-body">
                <div class="stat-row">
                    <span class="stat-label">CMD Decisions Pending</span>
                    <span class="stat-value ${cmdDecisionItems > 0 ? 'red' : 'green'}">${cmdDecisionItems}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">High Severity CCIRs</span>
                    <span class="stat-value ${req.ccirs.filter(c => c.severity === 'High').length > 0 ? 'red' : 'green'}">${req.ccirs.filter(c => c.severity === 'High').length}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Time-Sensitive SSRs</span>
                    <span class="stat-value ${req.ssrs.filter(s => s.timeSensitive).length > 0 ? 'yellow' : 'green'}">${req.ssrs.filter(s => s.timeSensitive).length}</span>
                </div>
                <div class="mini-list" style="margin-top:6px;color:#6b737d;font-style:italic;">
                    Stakeholders: ${ops.externalStakeholders.slice(0, 4).join(', ')}${ops.externalStakeholders.length > 4 ? '...' : ''}
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
}

function copyBriefToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById('copy-brief-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy: ', err);
        alert('Failed to copy to clipboard');
    });
}

// ============================================
// LAYOUT CUSTOMIZATION
// ============================================
function getColumnCards(columnEl) {
    return Array.from(columnEl.querySelectorAll('.card[id]'));
}

function sanitizeLayout(layout) {
    if (!layout || typeof layout !== 'object') {
        return null;
    }

    const allCardIds = Array.from(document.querySelectorAll('.card[id]')).map(card => card.id);
    const uniqueIds = new Set(allCardIds);

    const left = Array.isArray(layout.left) ? layout.left.filter(id => uniqueIds.has(id)) : [];
    const right = Array.isArray(layout.right) ? layout.right.filter(id => uniqueIds.has(id)) : [];

    const used = new Set([...left, ...right]);
    const remaining = allCardIds.filter(id => !used.has(id));

    const defaultLeft = new Set(DEFAULT_LAYOUT.left);
    const defaultRight = new Set(DEFAULT_LAYOUT.right);

    return {
        left: [...left, ...remaining.filter(id => defaultLeft.has(id))],
        right: [...right, ...remaining.filter(id => defaultRight.has(id) || !defaultLeft.has(id))]
    };
}

function saveLayout() {
    const leftColumn = document.querySelector('.column-left');
    const rightColumn = document.querySelector('.column-right');
    if (!leftColumn || !rightColumn) return;

    const layout = {
        left: getColumnCards(leftColumn).map(card => card.id),
        right: getColumnCards(rightColumn).map(card => card.id)
    };

    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
}

function loadLayout() {
    const rawLayout = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!rawLayout) return sanitizeLayout(DEFAULT_LAYOUT);

    try {
        return sanitizeLayout(JSON.parse(rawLayout));
    } catch (error) {
        console.warn('Invalid saved layout, using default layout.', error);
        return sanitizeLayout(DEFAULT_LAYOUT);
    }
}

function applyLayout(layout) {
    const safeLayout = sanitizeLayout(layout);
    const leftColumn = document.querySelector('.column-left');
    const rightColumn = document.querySelector('.column-right');
    if (!safeLayout || !leftColumn || !rightColumn) return;

    safeLayout.left.forEach(cardId => {
        const card = document.getElementById(cardId);
        if (card) leftColumn.appendChild(card);
    });

    safeLayout.right.forEach(cardId => {
        const card = document.getElementById(cardId);
        if (card) rightColumn.appendChild(card);
    });
}

function clearDropIndicators() {
    document.querySelectorAll('.column.drag-over').forEach(el => el.classList.remove('drag-over'));
    document.querySelectorAll('.card.drop-target-before').forEach(el => el.classList.remove('drop-target-before'));
}

function getDropTarget(column, y) {
    const cards = Array.from(column.querySelectorAll('.card:not(.dragging)'));
    return cards.find(card => y < (card.getBoundingClientRect().top + card.offsetHeight / 2)) || null;
}

function setupDragAndDrop() {
    const cards = Array.from(document.querySelectorAll('.card[id]'));
    const columns = Array.from(document.querySelectorAll('.column'));

    cards.forEach(card => {
        const header = card.querySelector('.card-header');
        if (!header) return;

        let handle = header.querySelector('.drag-handle');
        if (!handle) {
            handle = document.createElement('button');
            handle.type = 'button';
            handle.className = 'drag-handle';
            handle.title = 'Drag to move this block';
            handle.setAttribute('aria-label', 'Drag to move this block');
            handle.textContent = '...';
            header.appendChild(handle);
        }

        handle.setAttribute('draggable', 'true');

        handle.addEventListener('dragstart', (event) => {
            draggedCardId = card.id;
            card.classList.add('dragging');
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', card.id);
        });

        handle.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            draggedCardId = null;
            clearDropIndicators();
        });
    });

    columns.forEach(column => {
        column.addEventListener('dragover', (event) => {
            if (!draggedCardId) return;
            event.preventDefault();

            clearDropIndicators();
            column.classList.add('drag-over');

            const dropTarget = getDropTarget(column, event.clientY);
            if (dropTarget) {
                dropTarget.classList.add('drop-target-before');
            }
        });

        column.addEventListener('dragleave', (event) => {
            if (event.currentTarget === event.target) {
                clearDropIndicators();
            }
        });

        column.addEventListener('drop', (event) => {
            if (!draggedCardId) return;
            event.preventDefault();

            const draggedCard = document.getElementById(draggedCardId);
            if (!draggedCard) return;

            const dropTarget = getDropTarget(column, event.clientY);
            if (dropTarget && dropTarget !== draggedCard) {
                column.insertBefore(draggedCard, dropTarget);
            } else {
                column.appendChild(draggedCard);
            }

            clearDropIndicators();
            saveLayout();
        });
    });
}

function resetLayout() {
    localStorage.removeItem(LAYOUT_STORAGE_KEY);
    applyLayout(DEFAULT_LAYOUT);
    saveLayout();
}

// ============================================
// FILTER & TAB FUNCTIONS
// ============================================
function setRequestTab(tab) {
    state.activeRequestTab = tab;
    renderRequestsStatus();
}

function updateFilters() {
    state.filters.timeSensitive = document.getElementById('filter-time-sensitive').checked;
    state.filters.commanderDecision = document.getElementById('filter-commander-decision').checked;
    renderRequestsStatus();
}

// ============================================
// TIME UPDATE
// ============================================
function updateCurrentTime() {
    document.getElementById('current-time').textContent = formatTime(new Date());
}

// ============================================
// INITIALIZATION
// ============================================
function init() {
    applyLayout(loadLayout());
    setupDragAndDrop();

    // Generate initial data
    generateAllData();
    render();

    // Start clock
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);

    // Event listeners
    document.getElementById('refresh-btn').addEventListener('click', () => {
        generateAllData();
        render();
    });
    document.getElementById('reset-layout-btn').addEventListener('click', resetLayout);

    document.getElementById('generate-brief-btn').addEventListener('click', generateMorningBrief);

    document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    });

    document.getElementById('modal-close').addEventListener('click', closeModal);

    document.getElementById('filter-time-sensitive').addEventListener('change', updateFilters);
    document.getElementById('filter-commander-decision').addEventListener('change', updateFilters);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
