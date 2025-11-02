# 🌐 Network Routing Algorithms Simulator

A comprehensive web-based simulator for visualizing 7 different network routing algorithms.

## 📋 Features

### Algorithms Implemented
1. **Shortest Path (Dijkstra)** - Optimal path finding with weighted edges
2. **Flooding** - Broadcast packets to all neighbors
3. **Distance Vector (Bellman-Ford)** - Distributed routing with periodic updates
4. **Link State (OSPF)** - Independent shortest path calculation at each router
5. **Hierarchical Routing** - Cluster-based routing for large networks
6. **Broadcast Routing** - Spanning tree construction for network-wide delivery
7. **Multicast Routing** - Efficient group-based packet delivery

### Interactive Features
- **4 Network Topologies**: Mesh, Star, Ring, Tree
- **Adjustable Node Count**: 4-15 nodes
- **Source/Destination Selection**
- **Link Failure Simulation** - Test network resilience
- **Animated Path Visualization**
- **Real-time Execution Logs**
- **Routing Table Display** (Distance Vector)
- **Performance Statistics** (Hops, Cost, Time)

## 🚀 How to Run

### Method 1: Direct Open
1. Download all files to a folder 
2. Open `index.html` in any modern web browser
3. No server or installation required!

### Method 2: Local Server (Recommended)
```bash
# Using Python 3
cd routing-simulator
python -m http.server 8000

# Then open: http://localhost:8000
```
```bash
# Using Node.js (if you have it)
npx serve
```

## 📖 Usage Guide

### Basic Usage
1. **Select Algorithm** - Click any algorithm in the sidebar
2. **Configure Network** - Choose topology and number of nodes
3. **Set Source/Destination** - Select nodes from dropdowns
4. **Run Simulation** - Click "▶ Run" button
5. **Watch Animation** - See the algorithm execute step-by-step

### Advanced Features
- **Link Failure**: Click "⚠ Fail Link" to simulate network failures
- **Reset**: Click "↻ Reset" to restore network to original state
- **Change Topology**: Switch between different network structures

### Understanding the Visualization
- **Blue Node** = Source
- **Orange Node** = Destination
- **Green Path** = Active routing path
- **Red Dashed Line** = Failed link
- **Numbers on Edges** = Link weights/costs

## 📊 Algorithm Comparison

| Algorithm       | Best For                      | Time Complexity | Space   | Overhead   |
|-----------------|-------------------------------|-----------------|---------|-------------|
| Dijkstra        | Static networks, shortest path | O(V²)           | O(V)    | Low         |
| Flooding        | Network discovery, simple      | O(E)            | O(V)    | Very High   |
| Distance Vector | Small networks, RIP            | O(V³)           | O(V²)   | Medium      |
| Link State      | ISP networks, OSPF             | O(V²)           | O(V²)   | Medium      |
| Hierarchical    | Large networks, scalability    | O(V log V)      | O(V)    | Low         |
| Broadcast       | Network updates                | O(V)            | O(V)    | High        |
| Multicast       | Group communication            | O(V+E)          | O(V)    | Medium      |


## 🎓 Educational Use

Perfect for:
- Computer Networks courses
- Algorithm visualization
- Network protocol demonstrations
- Student projects and presentations
- Understanding routing fundamentals

## 📝 Project Structure
```
routing-simulator/
├── index.html       # Main HTML structure
├── styles.css       # All styling and animations
├── script.js        # Complete JavaScript logic
└── README.md        # This file
```

## 🐛 Troubleshooting

**Canvas not displaying?**
- Ensure JavaScript is enabled in browser
- Check browser console for errors

**Animation not working?**
- Refresh the page
- Click Reset button
- Try a different browser (Chrome/Firefox recommended)

**Path not found?**
- Some topologies may not have paths between all nodes
- Try generating a new topology
- Use mesh topology for maximum connectivity

## 📚 Learning Resources

### Dijkstra's Algorithm
- Used in GPS navigation
- Internet routing protocols
- Network path optimization

### Distance Vector
- RIP (Routing Information Protocol)
- Count-to-infinity problem
- Periodic routing updates

### Link State
- OSPF (Open Shortest Path First)
- IS-IS protocol
- Fast convergence

### Broadcast/Multicast
- IGMP (Internet Group Management Protocol)
- Video streaming
- Software updates

## 🎯 Project Report Tips

### What to Include
1. **Algorithm comparison** - Performance metrics
2. **Topology analysis** - How structure affects routing
3. **Failure recovery** - Network resilience testing
4. **Screenshots** - Capture different scenarios
5. **Complexity analysis** - Time and space complexity
6. **Use cases** - Real-world applications

### Demo Scenarios
1. Compare Dijkstra vs Distance Vector on same network
2. Show link failure recovery
3. Demonstrate broadcast vs multicast efficiency
4. Analyze different topologies

## 📄 License

Free to use for educational purposes.

## 👨‍💻 Author

Created for Computer Networks and Communication course projects.

**Happy Learning! 🚀**