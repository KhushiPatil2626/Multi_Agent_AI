# Coding Agent & Artifacts Guide

## Overview
The coding agent is now fully functional and displays generated code in an interactive artifact panel with syntax highlighting and file management.

## Features

### ✅ Coding Agent
- **Intent Detection**: Automatically classifies requests into:
  - `code_generation` - Writing new code, fixing bugs, implementing features
  - `code_explanation` - Explaining existing code
  - `documentation` - Creating docs, comments, README files
  - `conversation` - General coding discussions

### ✅ Artifact Panel
- **Syntax Highlighting**: Beautiful VS Code Dark+ theme for all code
- **Multi-File Support**: 
  - Tab navigation for projects with multiple files
  - Easy switching between files
- **Language Detection**: Automatic language detection from file extensions
- **Copy & Download**: 
  - Copy individual files to clipboard
  - Download files with original names
- **Supported Languages**:
  - JavaScript, TypeScript, JSX, TSX
  - Python, Java, C, C++, C#
  - Go, Rust, PHP, Ruby, Swift, Kotlin
  - HTML, CSS, SCSS
  - JSON, YAML, XML, SQL, Markdown
  - Bash/Shell scripts

## How to Use

### 1. Select the Coding Agent
Click on the "Code" agent button in the input area (purple icon with code brackets).

### 2. Ask for Code
Examples:
```
"Write a React component for a user profile card"
"Create a Python function to sort an array"
"Build a REST API endpoint for user authentication"
"Fix the bug in this function: [paste code]"
```

### 3. View in Artifact Panel
- Generated code appears in the right panel
- If multiple files are generated, tabs appear at the top
- Click tabs to switch between files
- Syntax highlighting automatically applied

### 4. Copy or Download
- Click "Copy" to copy the current file to clipboard
- Click "Download" to save the file with its original name

## Backend Structure

### Coding Agent (`backend/services/agent/agents/coding.agent.js`)
```javascript
{
  explanation: "Natural language explanation",
  files: [
    { name: "src/component.jsx", content: "..." },
    { name: "src/styles.css", content: "..." }
  ]
}
```

### Response Format
```javascript
{
  aiResponse: "The explanation text shown in chat",
  artifacts: [
    {
      id: 1234567890,
      type: "Project",
      files: [
        { name: "file.js", content: "code..." }
      ]
    }
  ]
}
```

## UI Components

### Artifact Component (`frontend/src/components/Artifact.jsx`)
- Uses `react-syntax-highlighter` with `vscDarkPlus` theme
- Prism for syntax highlighting
- Tab-based file navigation
- Copy/download functionality

### Integration (`frontend/src/pages/home.jsx`)
- Receives artifacts from backend
- Opens artifact panel automatically when code is generated
- Maintains artifact state across conversations

## Examples

### Single File Generation
**User**: "Create a login form in React"
**Result**: One file displayed with syntax highlighting

### Multi-File Project
**User**: "Create a full-stack todo app with React and Node.js"
**Result**: Multiple files with tabs for navigation

### Code Explanation
**User**: "Explain how async/await works"
**Result**: Text explanation in chat (no artifact panel)

### Documentation
**User**: "Write JSDoc comments for this function"
**Result**: Documented code shown in artifact panel

## Tips
1. Be specific about language and framework
2. For multi-file projects, describe the structure
3. Code explanations won't show artifacts (by design)
4. Use "Code" agent for best results (or "Auto" will detect)

## Technical Details

### Dependencies
- `react-syntax-highlighter` v15.x
- Prism as the highlighter engine
- `vscDarkPlus` theme matching VS Code

### Styling
- Dark theme: `#1e1e1e` background
- Border: `#ffffff10` (10% white)
- Line numbers enabled
- Responsive with horizontal scroll for long lines

### Performance
- Lazy loading of syntax highlighter
- Efficient re-renders with React keys
- Tab state management with useState

## Future Enhancements
- [ ] Download all files as ZIP
- [ ] Code execution preview
- [ ] Diff view for code modifications
- [ ] Fork/edit code in artifact panel
- [ ] Save artifacts to project history
