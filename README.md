# AI Team Workflow

An interactive AI team workflow management system built with React. Manage virtual AI team members (Strategist, Writer, Designer, Editor) as they collaborate on tasks in real-time.

## Features

- 🤖 **AI Team Management**: Four specialized AI team members with distinct roles
- 📋 **Task Assignment**: Assign tasks to specific team members or the entire team
- 🎯 **Visual Workflow**: Watch documents flow between team members on an interactive table
- 💬 **Team Meetings**: Chat with AI team members in real-time
- 📄 **PDF Export**: Download completed work as formatted PDF documents
- 🔧 **Request Changes**: Provide feedback and request revisions
- ⚙️ **API Integration**: Powered by Google Gemini AI

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Google Gemini API key

### Installation

1. Clone this repository
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   npm install
   ```

### Configuration

1. Start the development server:
   ```bash
   npm start
   ```
2. Open your browser to `http://localhost:3000`
3. Click the settings gear icon in the top-left corner
4. Enter your Google Gemini API key

### Usage

1. **Assign Tasks**: Click "New Task" to assign work to team members
2. **Watch Progress**: See the document move between team members as they work
3. **Review Results**: Click on completed documents to review AI-generated content
4. **Team Meetings**: Use "Meeting" to chat with your AI team
5. **Export Work**: Download completed tasks as PDF files

## Team Members

- **The Strategist (S)**: Big-picture planner, creates campaign outlines
- **The Writer (W)**: Content creator, writes engaging copy and captions
- **The Designer (D)**: Visual conceptualist, creates design ideas
- **The Editor (E)**: Quality controller, polishes and perfects content

## API Setup

To use this application, you'll need a Google Gemini API key:

1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Create an API key
3. Enter it in the application settings

## Scripts

- `npm start`: Run the development server
- `npm build`: Build for production
- `npm test`: Run tests

## License

MIT License
