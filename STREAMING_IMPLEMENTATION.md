# Live Streaming Implementation for BWP Assistant

## Overview

This implementation provides ChatGPT-like live streaming functionality for the BWP Assistant, enabling real-time token generation and display for a more engaging user experience.

## Key Features

### 1. Enhanced Streaming API
- **Real-time token display**: Text appears as it's generated, similar to ChatGPT
- **Better error handling**: Comprehensive error management with user-friendly messages
- **Session management**: Automatic session creation and management
- **Abort functionality**: Users can cancel ongoing requests

### 2. Improved UI/UX
- **Smooth animations**: Fade-in effects and smooth scrolling
- **Visual feedback**: Loading indicators and streaming progress bars
- **Enhanced markdown rendering**: Better formatting for code, lists, tables, and more
- **Responsive design**: Optimized for mobile and desktop

### 3. Configuration Options
- **Streaming toggle**: Enable/disable streaming mode
- **Reranking**: Enable LLM-based document reranking
- **Source selection**: Choose which document sources to query

## Implementation Details

### Core Components

#### 1. `bwpAssistant.jsx`
- Main chat container with streaming logic
- Handles API calls and state management
- Manages session creation and message history

#### 2. `ChatMessenger.jsx`
- Displays messages and streaming content
- Enhanced text cleaning for better formatting
- Smooth scrolling and animations

#### 3. `CustomMarkdown.jsx`
- Enhanced markdown rendering with custom styles
- Better handling of code blocks, tables, and lists
- Improved typography and spacing

### Streaming Flow

1. **User Input**: User types message and presses Enter
2. **Request Initiation**: Creates AbortController for request management
3. **Streaming Response**: 
   - Fetches from `/stream_query` endpoint
   - Processes Server-Sent Events (SSE)
   - Updates `currentResponse` state in real-time
4. **Content Display**: Shows streaming text with loading indicator
5. **Completion**: Finalizes message and adds to chat history

### API Endpoints

- **Streaming**: `POST /stream_query`
- **Regular**: `POST /query`
- **Session Management**: Various session endpoints

### Configuration

```javascript
const [config, setConfig] = useState({
  enableStreaming: true,    // Enable real-time streaming
  enableReranking: false,   // Enable document reranking
  enableDirectQA: false,    // Direct Q&A mode
});
```

## CSS Enhancements

### Streaming Styles
- `.streaming-message`: Special styling for streaming content
- `.streaming-indicator`: Animated loading indicator
- `.streaming-content`: Enhanced content display with progress bar

### Animations
- `fadeInUp`: Smooth message appearance
- `streamingProgress`: Animated progress bar
- `pulse`: Loading indicator animation

### Responsive Design
- Mobile-optimized streaming indicators
- Adaptive typography for different screen sizes
- Touch-friendly interface elements

## Usage

### Basic Streaming
1. Enable streaming in configuration panel
2. Type a message and press Enter
3. Watch as the response appears in real-time
4. Use the abort button to cancel if needed

### Advanced Features
- **Session Management**: Automatically creates and manages chat sessions
- **Source Selection**: Choose specific document sources to query
- **Reranking**: Enable for better document relevance
- **Error Handling**: Graceful error display and recovery

## Technical Notes

### Performance Optimizations
- Efficient state updates during streaming
- Debounced scrolling for better performance
- Optimized markdown rendering

### Error Handling
- Network error recovery
- Abort request handling
- Graceful fallback to non-streaming mode

### Browser Compatibility
- Modern browsers with Fetch API support
- Fallback for older browsers
- Mobile-responsive design

## Future Enhancements

1. **Typing Indicators**: Show when AI is "thinking"
2. **Message Editing**: Edit and regenerate responses
3. **Voice Input**: Speech-to-text integration
4. **File Uploads**: Support for document uploads
5. **Multi-modal**: Image and video support

## Troubleshooting

### Common Issues
1. **Streaming not working**: Check API endpoint configuration
2. **Slow response**: Verify network connectivity
3. **Formatting issues**: Ensure markdown is properly sanitized
4. **Session errors**: Check session management configuration

### Debug Mode
Enable console logging for detailed debugging:
```javascript
console.log('Streaming data:', data);
console.log('Message content:', messageContent);
```

## Dependencies

- `markdown-to-jsx`: Enhanced markdown rendering
- `dompurify`: Content sanitization
- `axios`: HTTP requests (fallback)
- React hooks for state management

This implementation provides a modern, responsive, and user-friendly streaming experience similar to ChatGPT while maintaining compatibility with the existing BWP Assistant architecture. 