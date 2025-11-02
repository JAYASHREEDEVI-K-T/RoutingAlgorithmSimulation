// ===================================
// GLOBAL VARIABLES
// ===================================
let canvas, ctx;
let nodes = [];
let edges = [];
let currentAlgo = 'dijkstra';
let isAnimating = false;

// Algorithm descriptions
const algoDescriptions = {
    'dijkstra': {
        title: 'Shortest Path Routing (Dijkstra\'s Algorithm)',
        desc: 'Finds the shortest path between nodes using edge weights. Uses a greedy approach with a priority queue to guarantee optimal path in weighted graphs. Complexity: O(V²) or O(E log V) with heap.'
    },
    'flooding': {
        title: 'Flooding Routing Protocol',
        desc: 'Every incoming packet is sent out on every outgoing line except the one it arrived on. Simple but generates many duplicate packets. Used in link-state routing discovery and emergency broadcasts.'
    },
    'distance-vector': {
        title: 'Distance Vector Routing (Bellman-Ford)',
        desc: 'Each router maintains a table (vector) of minimum distances to every destination. Routers exchange vectors with neighbors periodically. Used in RIP protocol. Convergence can be slow (count-to-infinity problem).'
    },
    'link-state': {
        title: 'Link State Routing (OSPF)',
        desc: 'Each router discovers neighbors, measures link costs, builds packets with link-state info, and floods to all routers. Each router independently computes shortest paths using Dijkstra. Used in OSPF protocol.'
    },
    'hierarchical': {
        title: 'Hierarchical Routing',
        desc: 'Network is divided into regions/clusters. Routers within region know details, but only summarized info about other regions. Reduces routing table size in large networks. Used in Internet backbone routing.'
    },
    'broadcast': {
        title: 'Broadcast Routing',
        desc: 'Sends a packet to all nodes in the network. Uses techniques like reverse path forwarding or spanning tree to avoid infinite loops and duplicates. Essential for network discovery and updates.'
    },
    'multicast': {
        title: 'Multicast Routing',
        desc: 'Sends packets to a specific group of receivers. More efficient than broadcasting. Uses protocols like IGMP to manage group membership and spanning trees for efficient delivery.'
    }
};

// ===================================
// INITIALIZATION
// ===================================
function init() {
    canvas = document.getElementById('networkCanvas');
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    resizeCanvas();
    
    // Generate initial topology
    generateTopology();
    
    // Update algorithm description
    updateAlgoDescription();
    
    // Setup event listeners
    setupEventListeners();
}

function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
}

function setupEventListeners() {
    // Algorithm selection
    document.querySelectorAll('.algo-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectAlgorithm(this.dataset.algo);
        });
    });
    
    // Control buttons
    document.getElementById('runBtn').addEventListener('click', runSimulation);
    document.getElementById('resetBtn').addEventListener('click', resetSimulation);
    document.getElementById('failBtn').addEventListener('click', failLink);
    
    // Topology change
    document.getElementById('topology').addEventListener('change', generateTopology);
    document.getElementById('nodeCount').addEventListener('change', generateTopology);
    
    // Window resize
    window.addEventListener('resize', () => {
        resizeCanvas();
        drawNetwork();
    });
}

// ===================================
// ALGORITHM SELECTION
// ===================================
function selectAlgorithm(algo) {
    currentAlgo = algo;
    
    // Update button states
    document.querySelectorAll('.algo-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.algo-btn').classList.add('active');
    
    updateAlgoDescription();
    resetSimulation();
}

function updateAlgoDescription() {
    const info = algoDescriptions[currentAlgo];
    document.getElementById('algoDescription').innerHTML = `
        <h3>${info.title}</h3>
        <p>${info.desc}</p>
    `;
}

// ===================================
// LOGGING UTILITY
// ===================================
function log(message, type = 'info') {
    const logContainer = document.getElementById('logContainer');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    const timestamp = new Date().toLocaleTimeString();
    entry.textContent = `[${timestamp}] ${message}`;
    logContainer.appendChild(entry);
    logContainer.scrollTop = logContainer.scrollHeight;
}

function clearLog() {
    document.getElementById('logContainer').innerHTML = '';
}

// ===================================
// STATISTICS UPDATE
// ===================================
function updateStats(result) {
    document.getElementById('statHops').textContent = 
        result.path && result.path.length > 0 ? result.path.length - 1 : '∞';
    document.getElementById('statCost').textContent = 
        result.cost === Infinity ? '∞' : result.cost;
    document.getElementById('statTime').textContent = result.time + 'ms';
}

function resetStats() {
    document.getElementById('statHops').textContent = '0';
    document.getElementById('statCost').textContent = '0';
    document.getElementById('statTime').textContent = '0ms';
}

// ===================================
// NETWORK TOPOLOGY GENERATION
// ===================================
function generateTopology() {
    const nodeCount = parseInt(document.getElementById('nodeCount').value);
    const topology = document.getElementById('topology').value;
    
    nodes = [];
    edges = [];
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) * 0.35;
    
    // Create nodes in circular layout
    for (let i = 0; i < nodeCount; i++) {
        const angle = (2 * Math.PI * i) / nodeCount - Math.PI / 2; // Start from top
        nodes.push({
            id: i,
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle),
            label: String.fromCharCode(65 + i) // A, B, C, ...
        });
    }
    
    // Create edges based on topology
    switch(topology) {
        case 'mesh':
            createMeshTopology(nodeCount);
            break;
        case 'star':
            createStarTopology(nodeCount);
            break;
        case 'ring':
            createRingTopology(nodeCount);
            break;
        case 'tree':
            createTreeTopology(nodeCount);
            break;
    }
    
    updateNodeSelectors();
    drawNetwork();
    log(`Generated ${topology} topology with ${nodeCount} nodes`);
}

function createMeshTopology(nodeCount) {
    // Partial mesh - not all nodes connected to avoid overcrowding
    for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
            // Connect with 50% probability for better visualization
            if (Math.random() > 0.5) {
                edges.push({
                    from: i,
                    to: j,
                    weight: Math.floor(Math.random() * 10) + 1,
                    failed: false
                });
            }
        }
    }
    
    // Ensure connectivity - add minimum spanning edges
    for (let i = 0; i < nodeCount - 1; i++) {
        const hasConnection = edges.some(e => 
            (e.from === i && e.to === i + 1) || (e.from === i + 1 && e.to === i)
        );
        if (!hasConnection) {
            edges.push({
                from: i,
                to: i + 1,
                weight: Math.floor(Math.random() * 10) + 1,
                failed: false
            });
        }
    }
}

function createStarTopology(nodeCount) {
    const hub = Math.floor(nodeCount / 2);
    for (let i = 0; i < nodeCount; i++) {
        if (i !== hub) {
            edges.push({
                from: hub,
                to: i,
                weight: Math.floor(Math.random() * 10) + 1,
                failed: false
            });
        }
    }
}

function createRingTopology(nodeCount) {
    for (let i = 0; i < nodeCount; i++) {
        edges.push({
            from: i,
            to: (i + 1) % nodeCount,
            weight: Math.floor(Math.random() * 10) + 1,
            failed: false
        });
    }
}

function createTreeTopology(nodeCount) {
    for (let i = 1; i < nodeCount; i++) {
        const parent = Math.floor((i - 1) / 2);
        edges.push({
            from: parent,
            to: i,
            weight: Math.floor(Math.random() * 10) + 1,
            failed: false
        });
    }
}

function updateNodeSelectors() {
    const sourceSelect = document.getElementById('sourceNode');
    const destSelect = document.getElementById('destNode');
    
    sourceSelect.innerHTML = '';
    destSelect.innerHTML = '';
    
    nodes.forEach(node => {
        sourceSelect.innerHTML += `<option value="${node.id}">${node.label}</option>`;
        destSelect.innerHTML += `<option value="${node.id}">${node.label}</option>`;
    });
    
    if (nodes.length > 1) {
        destSelect.selectedIndex = Math.min(1, nodes.length - 1);
    }
}

// ===================================
// NETWORK VISUALIZATION
// ===================================
function drawNetwork(highlightPath = [], activeNodes = []) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const source = parseInt(document.getElementById('sourceNode').value);
    const dest = parseInt(document.getElementById('destNode').value);
    
    // Draw edges
    edges.forEach(edge => {
        const fromNode = nodes[edge.from];
        const toNode = nodes[edge.to];
        
        const isInPath = highlightPath.some(p => 
            (p.from === edge.from && p.to === edge.to) || 
            (p.from === edge.to && p.to === edge.from)
        );
        
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        
        if (edge.failed) {
            ctx.strokeStyle = '#E91E63';
            ctx.setLineDash([5, 5]);
        } else if (isInPath) {
            ctx.strokeStyle = '#4CAF50';
            ctx.setLineDash([]);
        } else {
            ctx.strokeStyle = '#ccc';
            ctx.setLineDash([]);
        }
        
        ctx.lineWidth = isInPath ? 4 : 2;
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw weight label
        const midX = (fromNode.x + toNode.x) / 2;
        const midY = (fromNode.y + toNode.y) / 2;
        
        ctx.fillStyle = 'white';
        ctx.fillRect(midX - 15, midY - 12, 30, 24);
        
        ctx.fillStyle = edge.failed ? '#E91E63' : (isInPath ? '#4CAF50' : '#666');
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(edge.weight, midX, midY);
    });
    
    // Draw nodes
    nodes.forEach(node => {
        let color = '#9E9E9E';
        
        if (node.id === source) {
            color = '#2196F3';
        } else if (node.id === dest) {
            color = '#FF9800';
        } else if (activeNodes.includes(node.id)) {
            color = '#4CAF50';
        }
        
        // Node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, 28, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Node label
        ctx.fillStyle = 'white';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.label, node.x, node.y);
    });
}

function animatePath(path) {
    if (!path || path.length === 0) return;
    
    isAnimating = true;
    let step = 0;
    
    const interval = setInterval(() => {
        if (step >= path.length) {
            clearInterval(interval);
            isAnimating = false;
            return;
        }
        
        const highlightPath = [];
        for (let i = 0; i < step; i++) {
            highlightPath.push({from: path[i], to: path[i + 1]});
        }
        
        const activeNodes = path.slice(0, step + 1);
        drawNetwork(highlightPath, activeNodes);
        
        step++;
    }, 600);
}

// ===================================
// DIJKSTRA'S ALGORITHM
// ===================================
function dijkstra(source, dest) {
    const startTime = performance.now();
    const dist = Array(nodes.length).fill(Infinity);
    const prev = Array(nodes.length).fill(null);
    const visited = new Set();
    
    dist[source] = 0;
    log(`Starting Dijkstra from ${nodes[source].label} to ${nodes[dest].label}`);
    
    while (visited.size < nodes.length) {
        let minDist = Infinity;
        let current = -1;
        
        for (let i = 0; i < nodes.length; i++) {
            if (!visited.has(i) && dist[i] < minDist) {
                minDist = dist[i];
                current = i}
        }
        
        if (current === -1 || dist[current] === Infinity) break;
        
        visited.add(current);
        log(`Visiting ${nodes[current].label}, distance: ${dist[current]}`);
        
        // Check all neighbors
        edges.forEach(edge => {
            if (edge.failed) return;
            
            let neighbor = -1;
            if (edge.from === current) neighbor = edge.to;
            else if (edge.to === current) neighbor = edge.from;
            
            if (neighbor !== -1 && !visited.has(neighbor)) {
                const newDist = dist[current] + edge.weight;
                if (newDist < dist[neighbor]) {
                    dist[neighbor] = newDist;
                    prev[neighbor] = current;
                    log(`Updated ${nodes[neighbor].label}: distance=${newDist}, via ${nodes[current].label}`);
                }
            }
        });
    }
    
    // Reconstruct path
    const path = [];
    let current = dest;
    while (current !== null) {
        path.unshift(current);
        current = prev[current];
    }
    
    const endTime = performance.now();
    
    if (path[0] !== source) {
        log('No path found!');
        return { path: [], cost: Infinity, time: (endTime - startTime).toFixed(2) };
    }
    
    log(`Path found: ${path.map(id => nodes[id].label).join(' → ')}`);
    return {
        path,
        cost: dist[dest],
        time: (endTime - startTime).toFixed(2)
    };
}

// ===================================
// DISTANCE VECTOR ALGORITHM
// ===================================
function distanceVector() {
    const startTime = performance.now();
    const nodeCount = nodes.length;
    
    // Initialize distance matrices
    const distances = Array(nodeCount).fill(null).map(() => 
        Array(nodeCount).fill(Infinity)
    );
    const nextHop = Array(nodeCount).fill(null).map(() => 
        Array(nodeCount).fill(null)
    );
    
    // Set self distances
    for (let i = 0; i < nodeCount; i++) {
        distances[i][i] = 0;
        nextHop[i][i] = i;
    }
    
    // Set direct neighbor distances
    edges.forEach(edge => {
        if (!edge.failed) {
            distances[edge.from][edge.to] = edge.weight;
            distances[edge.to][edge.from] = edge.weight;
            nextHop[edge.from][edge.to] = edge.to;
            nextHop[edge.to][edge.from] = edge.from;
        }
    });
    
    log('Initialized distance vectors for all nodes');
    
    // Bellman-Ford iterations
    let converged = false;
    let iteration = 0;
    
    while (!converged && iteration < nodeCount - 1) {
        converged = true;
        iteration++;
        
        for (let i = 0; i < nodeCount; i++) {
            edges.forEach(edge => {
                if (edge.failed) return;
                
                const neighbors = [];
                if (edge.from === i) neighbors.push(edge.to);
                if (edge.to === i) neighbors.push(edge.from);
                
                neighbors.forEach(neighbor => {
                    for (let dest = 0; dest < nodeCount; dest++) {
                        const newDist = distances[i][neighbor] + distances[neighbor][dest];
                        if (newDist < distances[i][dest]) {
                            distances[i][dest] = newDist;
                            nextHop[i][dest] = neighbor;
                            converged = false;
                        }
                    }
                });
            });
        }
        
        log(`Iteration ${iteration}: ${converged ? 'Converged' : 'Updated routes'}`);
    }
    
    const endTime = performance.now();
    
    const source = parseInt(document.getElementById('sourceNode').value);
    const dest = parseInt(document.getElementById('destNode').value);
    
    // Reconstruct path
    const path = [];
    let current = source;
    const visited = new Set();
    
    while (current !== dest && current !== null && !visited.has(current)) {
        path.push(current);
        visited.add(current);
        current = nextHop[current][dest];
    }
    
    if (current === dest) {
        path.push(dest);
        log(`Path: ${path.map(id => nodes[id].label).join(' → ')}`);
    }
    
    return {
        path,
        cost: distances[source][dest],
        time: (endTime - startTime).toFixed(2),
        tables: { distances, nextHop }
    };
}

// ===================================
// FLOODING ALGORITHM
// ===================================
function flooding(source, dest) {
    const startTime = performance.now();
    const visited = new Set();
    const queue = [[source, [source], 0]];
    let shortestPath = [];
    let minCost = Infinity;
    let packetsGenerated = 0;
    
    log('Starting flooding from source');
    
    while (queue.length > 0) {
        const [current, path, cost] = queue.shift();
        packetsGenerated++;
        
        if (visited.has(current)) {
            log(`${nodes[current].label} already visited - duplicate packet dropped`);
            continue;
        }
        
        visited.add(current);
        log(`Packet reached ${nodes[current].label}`);
        
        if (current === dest) {
            if (cost < minCost) {
                minCost = cost;
                shortestPath = path;
                log(`Destination reached! Cost: ${cost}`);
            }
            continue;
        }
        
        // Flood to all neighbors
        edges.forEach(edge => {
            if (edge.failed) return;
            
            let neighbor = -1;
            if (edge.from === current) neighbor = edge.to;
            else if (edge.to === current) neighbor = edge.from;
            
            if (neighbor !== -1 && !visited.has(neighbor)) {
                queue.push([neighbor, [...path, neighbor], cost + edge.weight]);
            }
        });
    }
    
    const endTime = performance.now();
    log(`Flooding complete. Total packets: ${packetsGenerated}`);
    
    return {
        path: shortestPath,
        cost: minCost,
        time: (endTime - startTime).toFixed(2)
    };
}

// ===================================
// HIERARCHICAL ROUTING
// ===================================
function hierarchical(source, dest) {
    const clusterSize = 3;
    const sourceCluster = Math.floor(source / clusterSize);
    const destCluster = Math.floor(dest / clusterSize);
    
    log(`Network divided into clusters of size ${clusterSize}`);
    log(`Source cluster: ${sourceCluster}, Dest cluster: ${destCluster}`);
    
    if (sourceCluster === destCluster) {
        log('Intra-cluster routing: using local routing table');
    } else {
        log('Inter-cluster routing: routing through cluster gateways');
    }
    
    // Use Dijkstra for actual routing
    return dijkstra(source, dest);
}

// ===================================
// BROADCAST ROUTING
// ===================================
function broadcast(source) {
    const startTime = performance.now();
    const visited = new Set([source]);
    const queue = [source];
    const spanningTree = [];
    
    log(`Broadcasting from ${nodes[source].label} using spanning tree`);
    
    while (queue.length > 0) {
        const current = queue.shift();
        
        edges.forEach(edge => {
            if (edge.failed) return;
            
            let neighbor = -1;
            if (edge.from === current) neighbor = edge.to;
            else if (edge.to === current) neighbor = edge.from;
            
            if (neighbor !== -1 && !visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor);
                spanningTree.push({from: current, to: neighbor});
                log(`${nodes[current].label} → ${nodes[neighbor].label}`);
            }
        });
    }
    
    const endTime = performance.now();
    log(`Broadcast complete. Reached ${visited.size} nodes`);
    
    return {
        path: Array.from(visited),
        cost: spanningTree.length,
        time: (endTime - startTime).toFixed(2),
        edges: spanningTree
    };
}

// ===================================
// MULTICAST ROUTING
// ===================================
function multicast(source) {
    const startTime = performance.now();
    
    // Select multicast group (first half of nodes)
    const groupSize = Math.ceil(nodes.length / 2);
    const groupMembers = nodes.slice(0, groupSize).map(n => n.id);
    
    log(`Multicast group size: ${groupSize} members`);
    log(`Members: ${groupMembers.map(id => nodes[id].label).join(', ')}`);
    
    const visited = new Set([source]);
    const queue = [source];
    const multicastTree = [];
    
    while (queue.length > 0) {
        const current = queue.shift();
        
        edges.forEach(edge => {
            if (edge.failed) return;
            
            let neighbor = -1;
            if (edge.from === current) neighbor = edge.to;
            else if (edge.to === current) neighbor = edge.from;
            
            if (neighbor !== -1 && !visited.has(neighbor) && groupMembers.includes(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor);
                multicastTree.push({from: current, to: neighbor});
                log(`Multicast: ${nodes[current].label} → ${nodes[neighbor].label}`);
            }
        });
    }
    
    const endTime = performance.now();
    log(`Multicast complete. Delivered to ${visited.size} group members`);
    
    return {
        path: Array.from(visited),
        cost: multicastTree.length,
        time: (endTime - startTime).toFixed(2),
        edges: multicastTree
    };
}

// ===================================
// DISPLAY ROUTING INFORMATION
// ===================================
function displayRoutingInfo(result) {
    const routingInfo = document.getElementById('routingInfo');
    
    if (currentAlgo === 'distance-vector' && result.tables) {
        // Display routing table for Distance Vector
        const source = parseInt(document.getElementById('sourceNode').value);
        let html = `<table class="routing-table">
            <tr>
                <th>Destination</th>
                <th>Distance</th>
                <th>Next Hop</th>
            </tr>`;
        
        for (let i = 0; i < nodes.length; i++) {
            const dist = result.tables.distances[source][i];
            const next = result.tables.nextHop[source][i];
            html += `<tr>
                <td><strong>${nodes[i].label}</strong></td>
                <td>${dist === Infinity ? '∞' : dist}</td>
                <td>${next !== null ? nodes[next].label : '-'}</td>
            </tr>`;
        }
        
        html += '</table>';
        routingInfo.innerHTML = html;
        
    } else if ((currentAlgo === 'broadcast' || currentAlgo === 'multicast') && result.path) {
        // Display broadcast/multicast information
        const pathStr = result.path.map(id => nodes[id].label).join(', ');
        routingInfo.innerHTML = `
            <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 10px;">
                <strong>Nodes Reached:</strong><br>
                <span style="color: #667eea; font-size: 1.05em;">${pathStr}</span>
            </div>
            <div style="background: white; padding: 15px; border-radius: 8px;">
                <strong>Statistics:</strong><br>
                Total Nodes: ${result.path.length}<br>
                Tree Edges: ${result.cost}
            </div>
        `;
        
    } else if (result.path && result.path.length > 0) {
        // Display path for unicast routing
        const pathStr = result.path.map(id => nodes[id].label).join(' → ');
        routingInfo.innerHTML = `
            <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 10px;">
                <strong>Path Found:</strong><br>
                <span style="color: #667eea; font-size: 1.1em; font-weight: 600;">${pathStr}</span>
            </div>
            <div style="background: white; padding: 15px; border-radius: 8px;">
                <strong>Path Details:</strong><br>
                Hops: ${result.path.length - 1}<br>
                Total Cost: ${result.cost === Infinity ? '∞' : result.cost}
            </div>
        `;
    } else {
        routingInfo.innerHTML = '<p style="color: #E91E63; padding: 10px;">No path found</p>';
    }
}

// ===================================
// RUN SIMULATION
// ===================================
function runSimulation() {
    if (isAnimating) {
        log('Animation in progress...');
        return;
    }
    
    const source = parseInt(document.getElementById('sourceNode').value);
    const dest = parseInt(document.getElementById('destNode').value);
    
    if (source === dest) {
        log('Source and destination cannot be the same!');
        return;
    }
    
    clearLog();
    log(`=== Running ${currentAlgo.toUpperCase()} algorithm ===`);
    
    let result;
    
    try {
        switch(currentAlgo) {
            case 'dijkstra':
                result = dijkstra(source, dest);
                break;
            case 'distance-vector':
                result = distanceVector();
                break;
            case 'flooding':
                result = flooding(source, dest);
                break;
            case 'link-state':
                log('Link State: Each router independently runs Dijkstra');
                result = dijkstra(source, dest);
                break;
            case 'hierarchical':
                result = hierarchical(source, dest);
                break;
            case 'broadcast':
                result = broadcast(source);
                break;
            case 'multicast':
                result = multicast(source);
                break;
            default:
                result = dijkstra(source, dest);
        }
        
        // Display results
        if (result.path && result.path.length > 0) {
            displayRoutingInfo(result);
            updateStats(result);
            
            // Animate path for unicast algorithms
            if (['dijkstra', 'distance-vector', 'link-state', 'hierarchical', 'flooding'].includes(currentAlgo)) {
                animatePath(result.path);
            } else {
                // For broadcast/multicast, show all edges
                const highlightEdges = result.edges || [];
                drawNetwork(highlightEdges, result.path);
            }
            
            log('=== Simulation complete ===');
        } else {
            log('No valid path exists!');
            updateStats({ path: [], cost: Infinity, time: result.time });
        }
        
    } catch (error) {
        log(`Error: ${error.message}`);
        console.error(error);
    }
}

// ===================================
// RESET SIMULATION
// ===================================
function resetSimulation() {
    // Reset all failed links
    edges.forEach(edge => edge.failed = false);
    
    // Clear displays
    clearLog();
    document.getElementById('routingInfo').innerHTML = '';
    resetStats();
    
    // Redraw network
    drawNetwork();
    
    log('Simulation reset');
}

// ===================================
// FAIL RANDOM LINK
// ===================================
function failLink() {
    const activeEdges = edges.filter(e => !e.failed);
    
    if (activeEdges.length === 0) {
        log('No active links to fail!');
        return;
    }
    
    // Select random active edge
    const randomEdge = activeEdges[Math.floor(Math.random() * activeEdges.length)];
    randomEdge.failed = true;
    
    const fromLabel = nodes[randomEdge.from].label;
    const toLabel = nodes[randomEdge.to].label;
    
    log(`⚠ LINK FAILED: ${fromLabel} ↔ ${toLabel}`);
    log('Recalculating routes...');
    
    drawNetwork();
    
    // Automatically recalculate routes after 1 second
    setTimeout(() => {
        runSimulation();
    }, 1000);
}

// ===================================
// INITIALIZE ON PAGE LOAD
// ===================================
window.addEventListener('DOMContentLoaded', init);