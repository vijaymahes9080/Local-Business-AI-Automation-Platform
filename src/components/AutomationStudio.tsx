import React, { useState, useRef } from 'react';
import { Play, Trash2, Zap, CheckSquare, Settings2, Sliders } from 'lucide-react';

interface StudioProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
}

export const AutomationStudio: React.FC<StudioProps> = ({ db, setDb, addNotification }) => {
  const { workflows } = db;
  const [activeWorkflowId, setActiveWorkflowId] = useState('wf-1');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // Drag state
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Workflow execution simulator state
  const [executionActive, setExecutionActive] = useState(false);
  const [activeExecutionNodes, setActiveExecutionNodes] = useState<string[]>([]);
  const [simulationLog, setSimulationLog] = useState<string[]>([]);

  const activeWorkflow = workflows.find((w: any) => w.id === activeWorkflowId) || workflows[0];

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setDraggingNodeId(nodeId);

    const node = activeWorkflow.nodes.find((n: any) => n.id === nodeId);
    if (node && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      setDragOffset({
        x: mouseX - node.position.x,
        y: mouseY - node.position.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingNodeId || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Bounds check
    const newX = Math.max(10, Math.min(1200, mouseX - dragOffset.x));
    const newY = Math.max(10, Math.min(600, mouseY - dragOffset.y));

    // Update node coordinate state
    setDb((prev: any) => {
      const updatedWorkflows = prev.workflows.map((wf: any) => {
        if (wf.id === activeWorkflowId) {
          return {
            ...wf,
            nodes: wf.nodes.map((n: any) => {
              if (n.id === draggingNodeId) {
                return { ...n, position: { x: newX, y: newY } };
              }
              return n;
            })
          };
        }
        return wf;
      });
      return { ...prev, workflows: updatedWorkflows };
    });
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };

  const handleAddNode = (type: 'trigger' | 'condition' | 'action', label: string) => {
    const newId = `n-${Date.now()}`;
    const newNode = {
      id: newId,
      type,
      label,
      data: type === 'trigger' ? { channel: "Web Chat" } : type === 'condition' ? { intent: "appointment" } : { method: "Auto Reply" },
      position: { x: 150, y: 150 }
    };

    setDb((prev: any) => {
      const updated = prev.workflows.map((wf: any) => {
        if (wf.id === activeWorkflowId) {
          return { ...wf, nodes: [...wf.nodes, newNode] };
        }
        return wf;
      });
      return { ...prev, workflows: updated };
    });

    addNotification("Node Added", `Created new ${type} node on canvas.`);
  };

  const handleDeleteNode = (nodeId: string) => {
    setDb((prev: any) => {
      const updated = prev.workflows.map((wf: any) => {
        if (wf.id === activeWorkflowId) {
          return {
            ...wf,
            nodes: wf.nodes.filter((n: any) => n.id !== nodeId),
            connections: wf.connections.filter((c: any) => c.from !== nodeId && c.to !== nodeId)
          };
        }
        return wf;
      });
      return { ...prev, workflows: updated };
    });

    setSelectedNodeId(null);
    addNotification("Node Removed", "Node deleted from canvas successfully.");
  };

  // Run a visual step-by-step pipeline simulation
  const runWorkflowSimulation = () => {
    if (executionActive) return;
    
    setExecutionActive(true);
    setSimulationLog([]);
    addNotification("Running Simulation", `Initializing flow test for '${activeWorkflow.name}'`);

    const nodes = activeWorkflow.nodes;
    const connections = activeWorkflow.connections;

    // Start sequence
    const triggerNode = nodes.find((n: any) => n.type === 'trigger');
    if (!triggerNode) {
      setSimulationLog(["Error: No Trigger node found on canvas!"]);
      setExecutionActive(false);
      return;
    }

    let currentStep = 0;
    const steps: string[] = [triggerNode.id];
    const logText: string[] = [`[0s] 🟢 TRIGGER Fired: "${triggerNode.label}"`];

    // Simple BFS sequence traversal to preview pathing
    let currentId = triggerNode.id;
    let safeguard = 0;
    while (safeguard < 10) {
      const conn = connections.find((c: any) => c.from === currentId);
      if (!conn) break;
      const targetNode = nodes.find((n: any) => n.id === conn.to);
      if (!targetNode) break;
      
      steps.push(targetNode.id);
      logText.push(`[+0.5s] ➡️ Executing node: "${targetNode.label}" (${targetNode.type.toUpperCase()})`);
      currentId = targetNode.id;
      safeguard++;
    }

    // Step-by-step visual illumination timer
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        const activeNodes = steps.slice(0, currentStep + 1);
        setActiveExecutionNodes(activeNodes);
        setSimulationLog(prev => [...prev, logText[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        setExecutionActive(false);
        setActiveExecutionNodes([]);
        addNotification("Simulation Succeeded", "All nodes completed without execution failures.");
        
        // Log telemetry event back to Express database simulation
        fetch('/api/webhook/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: "Automation Engine",
            type: "workflow_triggered",
            detail: `Workflow '${activeWorkflow.name}' execution completed. Nodes hit: ${steps.length}`
          })
        }).catch(() => console.log("Offline or server not running. Normal."));
      }
    }, 800);
  };

  const getSelectedNode = () => {
    return activeWorkflow.nodes.find((n: any) => n.id === selectedNodeId);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="header-section">
        <div>
          <h1 className="page-title">Automation Studio</h1>
          <p className="page-subtitle">Design multi-channel communication pipelines with conditional decision routes.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <select 
            className="select-input" 
            style={{ width: '220px' }}
            value={activeWorkflowId}
            onChange={(e) => {
              setActiveWorkflowId(e.target.value);
              setSelectedNodeId(null);
            }}
          >
            {workflows.map((wf: any) => (
              <option key={wf.id} value={wf.id}>{wf.name} {wf.enabled ? '(Enabled)' : '(Disabled)'}</option>
            ))}
          </select>
          <button 
            className="btn btn-primary" 
            onClick={runWorkflowSimulation}
            disabled={executionActive}
            style={{ opacity: executionActive ? 0.6 : 1 }}
          >
            <Play size={16} /> Run Pipeline Simulator
          </button>
        </div>
      </div>

      <div className="studio-container">
        {/* Node Drawer panel */}
        <div className="studio-sidebar">
          <div className="glass-panel">
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Triggers</h4>
            <div className="node-item trigger" onClick={() => handleAddNode('trigger', 'SMS Inbound')}>
              <Zap /> SMS Received
            </div>
            <div className="node-item trigger" onClick={() => handleAddNode('trigger', 'Call Answered')}>
              <Zap /> Call Answered
            </div>
            <div className="node-item trigger" onClick={() => handleAddNode('trigger', 'WhatsApp Inbound')}>
              <Zap /> WhatsApp Msg
            </div>
          </div>

          <div className="glass-panel">
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Conditions</h4>
            <div className="node-item condition" onClick={() => handleAddNode('condition', 'Check Intent')}>
              <Sliders /> Intent Filter
            </div>
            <div className="node-item condition" onClick={() => handleAddNode('condition', 'Business Hours')}>
              <Sliders /> Store Open?
            </div>
          </div>

          <div className="glass-panel">
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Actions</h4>
            <div className="node-item action" onClick={() => handleAddNode('action', 'Reply Text')}>
              <CheckSquare /> Send SMS reply
            </div>
            <div className="node-item action" onClick={() => handleAddNode('action', 'Update CRM')}>
              <CheckSquare /> Upsert CRM Contact
            </div>
            <div className="node-item action" onClick={() => handleAddNode('action', 'Book Slot')}>
              <CheckSquare /> Calendar Booking
            </div>
          </div>
        </div>

        {/* Studio canvas grids */}
        <div 
          className="studio-canvas" 
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {/* SVGs linking lines */}
          <svg className="connection-svg">
            {activeWorkflow.connections.map((conn: any, idx: number) => {
              const fromNode = activeWorkflow.nodes.find((n: any) => n.id === conn.from);
              const toNode = activeWorkflow.nodes.find((n: any) => n.id === conn.to);
              
              if (!fromNode || !toNode) return null;
              
              // Anchor coordinates (Outputs on the right of node, Inputs on the left)
              const startX = fromNode.position.x + 200;
              const startY = fromNode.position.y + 40;
              const endX = toNode.position.x;
              const endY = toNode.position.y + 40;

              // Cubic bezier routing
              const pathString = `M ${startX} ${startY} C ${(startX + endX) / 2} ${startY}, ${(startX + endX) / 2} ${endY}, ${endX} ${endY}`;
              const isFlowActive = activeExecutionNodes.includes(fromNode.id) && activeExecutionNodes.includes(toNode.id);

              return (
                <g key={idx}>
                  <path 
                    d={pathString} 
                    className={`connection-path ${isFlowActive ? 'active' : ''}`} 
                    style={{ stroke: isFlowActive ? 'var(--accent-violet)' : 'rgba(255,255,255,0.1)' }}
                  />
                  {conn.label && (
                    <text x={(startX + endX) / 2} y={(startY + endY) / 2 - 6} fill="var(--text-muted)" fontSize="10" textAnchor="middle">
                      {conn.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Draggable canvas nodes */}
          {activeWorkflow.nodes.map((node: any) => {
            const isExecuted = activeExecutionNodes.includes(node.id);
            return (
              <div 
                key={node.id} 
                className={`canvas-node ${node.type} ${selectedNodeId === node.id ? 'selected' : ''}`}
                style={{ 
                  left: `${node.position.x}px`, 
                  top: `${node.position.y}px`,
                  borderColor: isExecuted ? 'var(--accent-emerald)' : '',
                  boxShadow: isExecuted ? 'var(--shadow-glow-emerald)' : ''
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNodeId(node.id);
                }}
              >
                {/* Node Drag Header anchor */}
                <div 
                  className="canvas-node-header" 
                  onMouseDown={(e) => handleMouseDown(e, node.id)}
                  style={{ cursor: 'grab' }}
                >
                  <Zap size={12} />
                  <span>{node.label}</span>
                </div>
                
                <div className="canvas-node-body">
                  <span className="node-prop-title">ID</span>
                  <div className="node-prop-value">{node.id}</div>
                  
                  {node.data && Object.keys(node.data).map(key => (
                    <div key={key} style={{ marginTop: '6px' }}>
                      <span className="node-prop-title">{key}</span>
                      <div className="node-prop-value" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        {node.data[key]}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pin visual ports */}
                <div className="port port-in"></div>
                <div className="port port-out"></div>
              </div>
            );
          })}
        </div>

        {/* Selected parameters adjustment panel */}
        <div style={{ width: '280px' }}>
          <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings2 size={16} /> Node Properties
            </h3>
            
            {selectedNodeId && getSelectedNode() ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                <div className="config-group">
                  <label className="config-label">Label</label>
                  <input 
                    type="text" 
                    className="input-text" 
                    value={getSelectedNode()?.label || ''} 
                    onChange={(e) => {
                      const text = e.target.value;
                      setDb((prev: any) => {
                        const updated = prev.workflows.map((wf: any) => {
                          if (wf.id === activeWorkflowId) {
                            return {
                              ...wf,
                              nodes: wf.nodes.map((n: any) => n.id === selectedNodeId ? { ...n, label: text } : n)
                            };
                          }
                          return wf;
                        });
                        return { ...prev, workflows: updated };
                      });
                    }}
                  />
                </div>

                {/* Editable Data values */}
                {getSelectedNode()?.data && Object.keys(getSelectedNode()!.data).map(key => (
                  <div className="config-group" key={key}>
                    <label className="config-label" style={{ textTransform: 'capitalize' }}>{key}</label>
                    <input 
                      type="text" 
                      className="input-text" 
                      value={getSelectedNode()!.data[key]} 
                      onChange={(e) => {
                        const text = e.target.value;
                        setDb((prev: any) => {
                          const updated = prev.workflows.map((wf: any) => {
                            if (wf.id === activeWorkflowId) {
                              return {
                                ...wf,
                                nodes: wf.nodes.map((n: any) => {
                                  if (n.id === selectedNodeId) {
                                    return { ...n, data: { ...n.data, [key]: text } };
                                  }
                                  return n;
                                })
                              };
                            }
                            return wf;
                          });
                          return { ...prev, workflows: updated };
                        });
                      }}
                    />
                  </div>
                ))}

                <button 
                  className="btn w-full" 
                  onClick={() => handleDeleteNode(selectedNodeId!)}
                  style={{ marginTop: 'auto', background: 'var(--accent-rose-glow)', borderColor: 'rgba(244,63,94,0.2)', color: 'var(--accent-rose)' }}
                >
                  <Trash2 size={14} /> Delete Node
                </button>
              </div>
            ) : (
              <div className="flex-center text-muted" style={{ flex: 1, fontSize: '13px', textAlign: 'center' }}>
                Select a canvas node to inspect and edit its parameters.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Simulator Execution Terminal logs */}
      {executionActive || simulationLog.length > 0 ? (
        <div className="glass-panel" style={{ marginTop: '20px', padding: '16px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-emerald)', marginBottom: '8px' }}>Simulation Execution Pipeline logs</h4>
          <div 
            style={{ 
              background: 'black', 
              color: 'var(--accent-cyan)', 
              fontFamily: 'var(--font-mono)', 
              fontSize: '11px', 
              padding: '12px', 
              borderRadius: '8px', 
              height: '100px', 
              overflowY: 'auto' 
            }}
          >
            {simulationLog.map((log, idx) => (
              <div key={idx} style={{ marginBottom: '4px' }}>{log}</div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};
