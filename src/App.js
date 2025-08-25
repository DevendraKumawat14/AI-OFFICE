import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- Data ---
const initialEmployees = [
    { id: 'S', name: 'The Strategist', role: 'Big-picture planner, creates campaign outlines and content calendars.', color: 'bg-slate-500', borderColor: 'border-slate-400' },
    { id: 'W', name: 'The Writer', role: 'Words wizard, writes posts, captions, and engaging long-form copy.', color: 'bg-blue-500', borderColor: 'border-blue-400' },
    { id: 'D', name: 'The Designer', role: 'Visual mind, turns ideas into graphics, layouts, and creative concepts.', color: 'bg-purple-500', borderColor: 'border-purple-400' },
    { id: 'E', name: 'The Editor', role: 'Polisher, fact-checks, improves clarity, and ensures content is professional.', color: 'bg-red-500', borderColor: 'border-red-400' },
];

const workflowOrder = ['S', 'W', 'D', 'E'];

// Positions for the document to travel to on the table
const employeePositions = {
    'S': { top: '15%', left: '30%' },
    'W': { top: '15%', left: '70%' },
    'D': { top: '50%', left: '15%' },
    'E': { top: '50%', right: '15%', left: '85%' }, // Use left for consistency
    'M': { top: '85%', left: '50%' } // Manager/You position
};

// --- Components ---

// ProgressBar component
const ProgressBar = ({ progress }) => {
    return (
        <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden mt-1">
            <div 
                className="h-full bg-green-500 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
            ></div>
        </div>
    );
};

// Employee component
const Employee = ({ employee, taskStatus }) => {
    const { status, progress } = taskStatus;
    const positions = {
        'S': { top: '0%', left: '30%', transform: 'translate(-50%, -100%)' },
        'W': { top: '0%', left: '70%', transform: 'translate(-50%, -100%)' },
        'D': { top: '50%', left: '0%', transform: 'translate(-100%, -50%)' },
        'E': { top: '50%', right: '0%', transform: 'translate(100%, -50%)' },
    };

    return (
        <div className="absolute group flex flex-col items-center" style={positions[employee.id]}>
            <div className="relative w-[100px] h-[100px] flex items-center justify-center">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-20 md:h-20 rounded-full ${employee.color} border-4 ${employee.borderColor} flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 cursor-pointer z-10`}>
                    <span className="text-white font-bold text-xl md:text-2xl tracking-wider">{employee.id}</span>
                </div>
            </div>
            <div className="mt-2 text-center h-8">
                <p className="text-gray-300 text-xs font-semibold">{employee.name.split(' ')[1]}</p>
                {status !== 'idle' && <ProgressBar progress={progress} />}
            </div>
        </div>
    );
};

// Task Assignment Modal Component
const TaskModal = ({ isOpen, onClose, onAssign, employees, isGenerating }) => {
    const [selected, setSelected] = useState({});
    const [task, setTask] = useState("");

    if (!isOpen) return null;

    const handleSelect = (id) => setSelected(prev => ({ ...prev, [id]: !prev[id] }));

    const handleAssignClick = () => {
        const assignedEmployees = Object.keys(selected).filter(id => selected[id]);
        if (assignedEmployees.length > 0 && task.trim() !== "") {
            onAssign(assignedEmployees, task);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl">
                <h2 className="text-white text-2xl mb-4">Assign a New Task</h2>
                <textarea className="w-full bg-gray-700 text-white rounded p-2 mb-4 h-24 resize-none" placeholder="Describe the task..." value={task} onChange={(e) => setTask(e.target.value)} disabled={isGenerating}/>
                <h3 className="text-white text-lg mb-2">Select Team Members:</h3>
                <div className="space-y-2 mb-6">
                    {employees.map(emp => (
                        <label key={emp.id} className={`flex items-center text-white ${isGenerating ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                            <input type="checkbox" className="h-5 w-5 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-600" checked={!!selected[emp.id]} onChange={() => handleSelect(emp.id)} disabled={isGenerating} />
                            <span className="ml-3">{emp.name}</span>
                        </label>
                    ))}
                </div>
                <div className="flex justify-end gap-4">
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition" disabled={isGenerating}>Cancel</button>
                    <button onClick={handleAssignClick} className="bg-cyan-500 text-white px-6 py-2 rounded-lg hover:bg-cyan-600 transition disabled:bg-cyan-800 disabled:cursor-wait" disabled={isGenerating}>
                        {isGenerating ? 'Generating...' : 'Assign Task'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Document Detail Modal
const DocumentDetailModal = ({ isOpen, onClose, onDownload, onRequestChanges, document }) => {
    const [isRequestingChanges, setIsRequestingChanges] = useState(false);
    const [changesText, setChangesText] = useState("");

    if (!isOpen || !document) return null;

    const isComplete = document.positionId === 'M';

    const handleRequestChangesClick = () => {
        if (changesText.trim()) {
            onRequestChanges(changesText);
            setIsRequestingChanges(false);
            setChangesText("");
        }
    };
    
    const handleClose = () => {
        setIsRequestingChanges(false);
        setChangesText("");
        onClose();
    }

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg w-full max-w-md shadow-xl flex flex-col max-h-[90vh]">
                <div className="p-6 overflow-y-auto">
                    <h2 className="text-white text-2xl mb-4">Task Document</h2>
                    {isRequestingChanges ? (
                        <div>
                            <h3 className="text-white text-lg mb-2">Request Changes:</h3>
                            <textarea className="w-full bg-gray-700 text-white rounded p-2 mb-4 h-32 resize-none" placeholder="Describe the required changes..." value={changesText} onChange={(e) => setChangesText(e.target.value)} />
                        </div>
                    ) : (
                        <>
                            <div className="bg-gray-700 p-3 rounded mb-4">
                                <h3 className="text-gray-400 text-sm mb-1">Original Task:</h3>
                                <p className="text-white whitespace-pre-wrap">{document.description}</p>
                            </div>
                            <h3 className="text-white text-lg mb-2">AI Team's Work:</h3>
                            <div className="space-y-4">
                                {workflowOrder.map(id => {
                                    const employee = initialEmployees.find(e => e.id === id);
                                    const isAssigned = document.assignedIds.includes(id);
                                    const contribution = document.aiContributions ? document.aiContributions[id] : null;
                                    if (!isAssigned || !contribution) return null;
                                    return (
                                        <div key={id} className="bg-gray-700/50 p-3 rounded">
                                            <h4 className="font-bold text-cyan-300">{employee.name}</h4>
                                            <p className="text-gray-300 whitespace-pre-wrap text-sm">{contribution}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
                <div className="p-4 bg-gray-900/50 border-t border-gray-700 flex justify-between items-center">
                    {isRequestingChanges ? (
                        <div className="flex justify-end w-full gap-4">
                            <button onClick={() => setIsRequestingChanges(false)} className="text-gray-400 hover:text-white transition">Cancel</button>
                            <button onClick={handleRequestChangesClick} className="bg-cyan-500 text-white px-6 py-2 rounded-lg hover:bg-cyan-600 transition">Submit Changes</button>
                        </div>
                    ) : (
                        <>
                            <div>
                                <button onClick={onDownload} className="text-gray-400 hover:text-white transition text-sm">Download PDF</button>
                            </div>
                            <div className="flex gap-4">
                                {isComplete && <button onClick={() => setIsRequestingChanges(true)} className="text-gray-400 hover:text-white transition">Request Changes</button>}
                                <button onClick={handleClose} className="bg-cyan-500 text-white px-6 py-2 rounded-lg hover:bg-cyan-600 transition">{isComplete ? 'Approve & Reset' : 'Close'}</button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// Meeting Modal Component
const MeetingModal = ({ isOpen, onClose, messages, onSendMessage, isAiTyping }) => {
    const [input, setInput] = useState("");
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    if (!isOpen) return null;

    const handleSend = () => {
        if (input.trim() && !isAiTyping) {
            onSendMessage(input);
            setInput("");
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg w-full max-w-2xl h-[70vh] flex flex-col shadow-xl">
                <div className="p-4 border-b border-gray-700">
                    <h2 className="text-white text-xl">Team Meeting</h2>
                    <p className="text-gray-400 text-sm">Chat with your AI team members</p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.map((msg, idx) => {
                        const employee = initialEmployees.find(e => e.id === msg.sender);
                        const isUser = msg.sender === 'You';
                        
                        return (
                            <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                    isUser 
                                        ? 'bg-cyan-500 text-white' 
                                        : 'bg-gray-700 text-gray-100'
                                }`}>
                                    <div className="text-xs opacity-75 mb-1">
                                        {employee ? employee.name : msg.sender}
                                    </div>
                                    <div className="text-sm">{msg.text}</div>
                                </div>
                            </div>
                        );
                    })}
                    {isAiTyping && (
                        <div className="flex justify-start">
                            <div className="bg-gray-700 text-gray-100 px-4 py-2 rounded-lg max-w-xs">
                                <div className="text-xs opacity-75 mb-1">AI is typing...</div>
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                
                <div className="p-4 border-t border-gray-700">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your message... (Use @task to assign tasks)"
                            className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                            disabled={isAiTyping}
                        />
                        <button 
                            onClick={handleSend} 
                            disabled={isAiTyping || !input.trim()}
                            className="bg-cyan-500 text-white px-4 py-2 rounded-lg hover:bg-cyan-600 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            Send
                        </button>
                    </div>
                    <div className="flex justify-between mt-2">
                        <button 
                            onClick={onClose} 
                            className="text-gray-400 hover:text-white transition text-sm"
                        >
                            Close Meeting
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Document Component
const Document = ({ position, onClick }) => {
    if (!position) return null;
    return (
        <div className="absolute transition-all duration-1000 z-20" style={{ top: position.top, left: position.left, transform: 'translate(-50%, -50%)' }} onClick={onClick}>
            <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-white shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
        </div>
    );
};

// Settings Panel Component
const SettingsPanel = ({ apiKey, setApiKey, isOpen, setIsOpen }) => {
    return (
        <div className="absolute top-4 left-4 z-30">
            <button onClick={() => setIsOpen(!isOpen)} className="bg-gray-700/50 p-2 rounded-full text-white hover:bg-gray-600/80 transition">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
            {isOpen && (
                <div className="mt-2 bg-gray-800 p-4 rounded-lg shadow-lg w-64">
                    <label className="block text-sm font-medium text-gray-300">API Provider</label>
                    <select className="w-full bg-gray-700 text-white rounded p-2 mt-1 text-sm">
                        <option>Google Gemini</option>
                    </select>
                    <label className="block text-sm font-medium text-gray-300 mt-4">API Key</label>
                    <input 
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Enter your API key"
                        className="w-full bg-gray-700 text-white rounded p-2 mt-1 text-sm"
                    />
                </div>
            )}
        </div>
    );
};

// --- Main App Component ---
export default function App() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDocModalOpen, setIsDocModalOpen] = useState(false);
    const [isMeetingOpen, setIsMeetingOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [taskStatuses, setTaskStatuses] = useState(initialEmployees.reduce((acc, emp) => ({ ...acc, [emp.id]: { status: 'idle', progress: 0 } }), {}));
    const [currentTask, setCurrentTask] = useState(null);
    const [documentState, setDocumentState] = useState(null);
    const [messages, setMessages] = useState([]);
    const [apiKey, setApiKey] = useState("");
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const handleAssignTask = async (assignedIds, taskDescription) => {
        setIsGenerating(true);
        setIsModalOpen(false);
        setIsMeetingOpen(false);

        const assignedRoles = assignedIds.map(id => initialEmployees.find(e => e.id === id).name).join(', ');
        const prompt = `An AI team is working on a task. The user's request is: "${taskDescription}".
        
        Generate content for the following assigned roles: ${assignedRoles}.
        
        - The Strategist: Provide a brief, high-level plan.
        - The Writer: Write a short, engaging social media caption based on the strategy.
        - The Designer: Describe a visual concept for the post.
        - The Editor: Proofread the writer's copy and provide a clean, revised version.
        
        Only generate content for the roles mentioned as assigned.`;

        try {
            const chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
            const payload = {
                contents: chatHistory,
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            "S": { "type": "STRING", "description": "Strategist's plan" },
                            "W": { "type": "STRING", "description": "Writer's copy" },
                            "D": { "type": "STRING", "description": "Designer's concept" },
                            "E": { "type": "STRING", "description": "Editor's final version" }
                        }
                    }
                }
            };
            
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const result = await response.json();
            const aiContributionsText = result.candidates[0].content.parts[0].text;
            const aiContributions = JSON.parse(aiContributionsText);

            const firstAssignedInWorkflow = workflowOrder.find(id => assignedIds.includes(id));
            if (!firstAssignedInWorkflow) {
                setIsGenerating(false);
                return;
            };

            const newTask = { assignedIds, description: taskDescription, currentStageIndex: workflowOrder.indexOf(firstAssignedInWorkflow) };
            const initialStatuses = initialEmployees.reduce((acc, emp) => ({ ...acc, [emp.id]: { status: assignedIds.includes(emp.id) ? 'pending' : 'idle', progress: 0 } }), {});
            
            setTaskStatuses(initialStatuses);
            setDocumentState({
                positionId: firstAssignedInWorkflow,
                description: taskDescription,
                completedBy: [],
                assignedIds: assignedIds,
                aiContributions: aiContributions
            });
            setCurrentTask(newTask);

        } catch (error) {
            console.error("Error generating content:", error);
        } finally {
            setIsGenerating(false);
        }
    };
    
    const advanceWorkflow = useCallback(() => {
        setCurrentTask(prevTask => {
            if (!prevTask) return null;

            const { assignedIds, currentStageIndex } = prevTask;
            const currentEmployeeId = workflowOrder[currentStageIndex];

            setTaskStatuses(prev => ({ ...prev, [currentEmployeeId]: { ...prev[currentEmployeeId], status: 'completed', progress: 100 } }));
            setDocumentState(prev => ({ ...prev, completedBy: [...prev.completedBy, currentEmployeeId] }));
            
            let nextStageIndex = -1;
            for (let i = currentStageIndex + 1; i < workflowOrder.length; i++) {
                if (assignedIds.includes(workflowOrder[i])) {
                    nextStageIndex = i;
                    break;
                }
            }

            if (nextStageIndex !== -1) {
                setDocumentState(prev => ({ ...prev, positionId: workflowOrder[nextStageIndex] }));
                return { ...prevTask, currentStageIndex: nextStageIndex };
            } else {
                setDocumentState(prev => ({ ...prev, positionId: 'M' }));
                return null; // Task is complete
            }
        });
    }, []);

    useEffect(() => {
        if (!currentTask) return;

        const { assignedIds, currentStageIndex } = currentTask;
        const activeEmployeeId = workflowOrder[currentStageIndex];
        
        if (!assignedIds.includes(activeEmployeeId)) {
            advanceWorkflow();
            return;
        }

        setTaskStatuses(prev => ({ ...prev, [activeEmployeeId]: { ...prev[activeEmployeeId], status: 'inprogress', progress: 0 } }));
        
        const interval = setInterval(() => {
            setTaskStatuses(prevStatuses => {
                const currentProgress = prevStatuses[activeEmployeeId]?.progress || 0;
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    advanceWorkflow();
                    return prevStatuses;
                }
                return {
                    ...prevStatuses,
                    [activeEmployeeId]: { ...prevStatuses[activeEmployeeId], progress: currentProgress + 2 }
                };
            });
        }, 100);

        return () => clearInterval(interval);
    }, [currentTask, advanceWorkflow]);
    
    const handleOpenMeeting = () => {
        setMessages([{ sender: 'S', text: "Alright team, meeting has started. What's on the agenda?" }]);
        setIsMeetingOpen(true);
    };

    const handleSendMessage = async (userInput) => {
        if (userInput.toLowerCase().startsWith('@task ')) {
            const taskDescription = userInput.substring(6);
            
            const assignedIds = initialEmployees
                .filter(emp => taskDescription.toLowerCase().includes(emp.name.split(' ')[1].toLowerCase()))
                .map(emp => emp.id);

            if (assignedIds.length > 0) {
                handleAssignTask(assignedIds, taskDescription);
            } else {
                const allEmployeeIds = initialEmployees.map(e => e.id);
                handleAssignTask(allEmployeeIds, taskDescription);
            }
            
            return;
        }

        const newMessages = [...messages, { sender: 'You', text: userInput }];
        setMessages(newMessages);
        setIsAiTyping(true);

        const chatHistoryForApi = newMessages.map(m => `${initialEmployees.find(e => e.id === m.sender)?.name || m.sender}: ${m.text}`).join('\n');
        
        const prompt = `You are simulating a conversation for an expert marketing team. The team consists of The Strategist (S), The Writer (W), The Designer (D), and The Editor (E). The user is the Manager ('You'). 
        
        Based on the following chat history, continue the conversation. Generate responses from any and all team members (Strategist, Writer, Designer, Editor) who have a relevant contribution. Ensure the conversation feels collaborative with multiple participants. The team can also talk to each other. Keep responses concise and in character.
        
        Chat History:
        ${chatHistoryForApi}`;

        try {
            const payload = {
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "ARRAY",
                        items: {
                          type: "OBJECT",
                          properties: {
                            "senderId": { "type": "STRING", "description": "The ID of the employee responding (S, W, D, or E)." },
                            "text": { "type": "STRING", "description": "The employee's response." }
                          }
                        }
                    }
                }
            };
            
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error(`API Error: ${response.status}`);

            const result = await response.json();
            const aiResponseText = result.candidates[0].content.parts[0].text;
            const aiResponses = JSON.parse(aiResponseText);

            for (let i = 0; i < aiResponses.length; i++) {
                setTimeout(() => {
                    setMessages(prev => [...prev, { sender: aiResponses[i].senderId, text: aiResponses[i].text }]);
                    if (i === aiResponses.length - 1) {
                        setIsAiTyping(false);
                    }
                }, (i + 1) * 1000);
            }
            if (aiResponses.length === 0) {
                setIsAiTyping(false);
            }

        } catch (error) {
            console.error("Meeting AI Error:", error);
            setMessages(prev => [...prev, { sender: 'System', text: "Sorry, I'm having trouble connecting." }]);
            setIsAiTyping(false);
        }
    };

    const handleDocModalClose = () => {
        setIsDocModalOpen(false);
        if (documentState?.positionId === 'M') {
            setDocumentState(null);
            setTaskStatuses(initialEmployees.reduce((acc, emp) => ({ ...acc, [emp.id]: { status: 'idle', progress: 0 } }), {}));
        }
    };

    const handleDownload = () => {
        if (!documentState || !window.jspdf) return;
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        let y = 15;

        doc.setFontSize(18);
        doc.text("AI Task Summary", 10, y);
        y += 10;

        doc.setFontSize(12);
        doc.text("Original Task:", 10, y);
        y += 7;
        
        doc.setFontSize(10);
        const taskLines = doc.splitTextToSize(documentState.description, 180);
        doc.text(taskLines, 10, y);
        y += taskLines.length * 5 + 10;

        doc.setFontSize(14);
        doc.text("AI Team Contributions", 10, y);
        y += 10;

        workflowOrder.forEach(id => {
            if (documentState.assignedIds.includes(id) && documentState.aiContributions[id]) {
                const employee = initialEmployees.find(e => e.id === id);
                doc.setFontSize(12);
                doc.setTextColor(40, 130, 150);
                doc.text(employee.name, 10, y);
                y += 7;

                doc.setFontSize(10);
                doc.setTextColor(0, 0, 0);
                const contributionLines = doc.splitTextToSize(documentState.aiContributions[id], 180);
                doc.text(contributionLines, 10, y);
                y += contributionLines.length * 5 + 10;
            }
        });

        doc.save("ai-task-summary.pdf");
    };

    const handleRequestChanges = (changesText) => {
        if (!documentState) return;
        const newDescription = `${documentState.description}\n\n--- CHANGES REQUESTED ---\n${changesText}`;
        handleAssignTask(documentState.assignedIds, newDescription);
        setIsDocModalOpen(false);
    };

    return (
        <>
            <TaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAssign={handleAssignTask} employees={initialEmployees} isGenerating={isGenerating} />
            <DocumentDetailModal isOpen={isDocModalOpen} onClose={handleDocModalClose} onDownload={handleDownload} onRequestChanges={handleRequestChanges} document={documentState} />
            <MeetingModal isOpen={isMeetingOpen} onClose={() => setIsMeetingOpen(false)} messages={messages} onSendMessage={handleSendMessage} isAiTyping={isAiTyping} />
            <SettingsPanel apiKey={apiKey} setApiKey={setApiKey} isOpen={isSettingsOpen} setIsOpen={setIsSettingsOpen} />
            
            <div className="bg-gray-900 flex items-center justify-center min-h-screen font-sans p-4">
                <div className="relative w-[90vw] h-[55vw] max-w-[900px] max-h-[500px] flex items-center justify-center">
                    <div className="absolute w-[75%] h-[60%] bg-yellow-900/80 rounded-3xl shadow-2xl shadow-black/60 p-3">
                        <div className="w-full h-full bg-green-800 rounded-2xl p-4 shadow-inner shadow-black/50">
                            <div className="w-full h-full bg-green-700 rounded-xl border-4 border-yellow-700/50 shadow-inner shadow-black/30 flex items-center justify-center relative">
                                <Document position={documentState ? employeePositions[documentState.positionId] : null} onClick={() => setIsDocModalOpen(true)} />
                            </div>
                        </div>
                    </div>
                    <div className="absolute w-[75%] h-[60%] z-10 pointer-events-none">
                        {initialEmployees.map(employee => <Employee key={employee.id} employee={employee} taskStatus={taskStatuses[employee.id]} />)}
                        <div className="absolute group pointer-events-auto" style={{ bottom: '0%', left: '50%', transform: 'translate(-50%, 100%)' }}>
                             <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-gray-800 border-4 border-cyan-400 flex flex-col items-center justify-center shadow-lg shadow-cyan-500/30 transition-transform duration-300 group-hover:scale-110 cursor-pointer`}>
                                <span className="text-cyan-300 font-bold text-lg md:text-xl tracking-wider">You</span>
                            </div>
                             <div className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-3 bg-gray-800 px-3 py-1.5 rounded-md text-white text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10`}>Manager</div>
                        </div>
                        <div className="absolute flex items-center gap-2 pointer-events-auto" style={{ bottom: '10%', left: '5%' }}>
                            <button onClick={() => setIsModalOpen(true)} className="bg-cyan-500/20 text-cyan-300 px-4 py-2 rounded-lg hover:bg-cyan-500/40 transition-colors duration-300 shadow-md text-sm" disabled={isGenerating || currentTask}>New Task</button>
                            <button onClick={handleOpenMeeting} className="bg-cyan-500/20 text-cyan-300 px-4 py-2 rounded-lg hover:bg-cyan-500/40 transition-colors duration-300 shadow-md text-sm">Meeting</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
