# Chat Frontend Application

A modern, real-time chat application built with React, featuring comprehensive API integration, WebSocket support, and advanced user management capabilities.

## 🚀 Features

### Core Functionality
- **Real-time Messaging**: Instant message delivery with WebSocket support
- **Channel Management**: Create, join, leave, and manage channels
- **User Authentication**: Secure JWT-based authentication system
- **Responsive Design**: Mobile-first design with modern UI/UX

### Advanced Features
- **Message Management**: Edit, delete, and flag messages with permission controls
- **Channel Settings**: Comprehensive channel management with member lists
- **User Management**: Admin and moderator tools for user management
- **Profile Settings**: User profile customization and password management
- **Role-based Access Control**: Admin, moderator, and user roles with appropriate permissions

## 🏗️ Architecture

### Frontend Stack
- **React 18**: Modern React with hooks and functional components
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Beautiful, customizable icons
- **React Hot Toast**: Elegant toast notifications

### State Management
- **React Context**: Centralized state management for authentication and chat
- **Custom Hooks**: Reusable logic for API calls and WebSocket management

### API Integration
- **Centralized API Service**: Unified API client with error handling
- **WebSocket Service**: Robust WebSocket management with reconnection logic
- **JWT Authentication**: Secure token-based authentication

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── Login.jsx           # User login form
│   │   ├── Register.jsx        # User registration form
│   │   └── ProfileSettings.jsx # User profile management
│   ├── channels/
│   │   ├── ChannelBrowser.jsx  # Channel discovery and management
│   │   └── ChannelSettings.jsx # Channel configuration
│   ├── chat/
│   │   ├── ChatInterface.jsx   # Main chat interface
│   │   ├── Message.jsx         # Individual message component
│   │   ├── MessageList.jsx     # Message list with pagination
│   │   ├── MessageComposition.jsx # Message input and composition
│   │   └── MessageActions.jsx  # Message editing and moderation
│   ├── layout/
│   │   ├── ChatLayout.jsx      # Main application layout
│   │   └── Sidebar.jsx         # Navigation sidebar
│   └── users/
│       ├── UserList.jsx        # User directory and management
│       └── UserManagement.jsx  # User moderation tools
├── contexts/
│   ├── AuthContext.jsx         # Authentication state management
│   └── ChatContext.jsx         # Chat and WebSocket state management
├── services/
│   ├── api.js                  # Centralized API client
│   └── websocket.js            # WebSocket service
└── docs/
    ├── api-documentation.json  # Complete API specification
    └── websocket-api.md        # WebSocket event documentation
```

## 🔌 API Integration

### Authentication APIs
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout

### User Management APIs
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Change password
- `GET /api/users` - Get all users (with search/filtering)
- `GET /api/users/{id}` - Get user by ID
- `PUT /api/users/{id}/ban` - Ban user
- `PUT /api/users/{id}/unban` - Unban user
- `PUT /api/users/{id}/role` - Change user role
- `DELETE /api/users/{id}` - Delete user

### Channel Management APIs
- `POST /api/channels` - Create channel
- `GET /api/channels` - Get user's channels
- `GET /api/channels/public` - Get public channels
- `GET /api/channels/{id}` - Get channel details
- `POST /api/channels/{id}/join` - Join channel
- `POST /api/channels/{id}/leave` - Leave channel
- `GET /api/channels/{id}/members` - Get channel members
- `PUT /api/channels/{id}` - Update channel
- `DELETE /api/channels/{id}` - Delete channel

### Messaging APIs
- `GET /api/messages/channel/{id}` - Get channel messages
- `POST /api/messages/channel/{id}` - Send message
- `GET /api/messages/{id}` - Get message by ID
- `PUT /api/messages/{id}` - Update message
- `DELETE /api/messages/{id}` - Delete message
- `POST /api/messages/{id}/flag` - Flag message
- `GET /api/messages/flagged` - Get flagged messages

## 🌐 WebSocket Events

### Connection Events
- `connect` - WebSocket connected
- `disconnect` - WebSocket disconnected
- `connect_error` - Connection error
- `reconnect` - Reconnection successful

### Message Events
- `message_received` - New message received
- `message_updated` - Message updated
- `message_deleted` - Message deleted
- `message_flagged` - Message flagged

### Channel Events
- `channel_joined` - User joined channel
- `channel_updated` - Channel updated
- `channel_deleted` - Channel deleted
- `public_channel_created` - New public channel created

### User Events
- `user_joined_channel` - User joined channel
- `user_left_channel` - User left channel
- `user_online` - User came online
- `user_offline` - User went offline

### Typing Events
- `user_typing` - User started typing
- `user_stopped_typing` - User stopped typing

## 🔐 Security Features

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (Admin, Moderator, User)
- Secure password handling
- Token refresh mechanism

### Permission System
- **Admins**: Full system access, user management, channel management
- **Moderators**: Message moderation, user banning, channel management
- **Users**: Basic chat functionality, profile management

### Data Protection
- Input validation and sanitization
- XSS protection
- CSRF protection through JWT tokens

## 🎨 UI/UX Features

### Modern Design
- Clean, minimalist interface
- Responsive design for all devices
- Smooth animations and transitions
- Consistent color scheme and typography

### User Experience
- Real-time typing indicators
- Message status indicators
- Intuitive navigation
- Contextual actions and menus
- Toast notifications for feedback

### Accessibility
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Responsive touch targets

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Backend API server running on `http://localhost:3000`

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd chat-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Configuration
Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000
```

### Build for Production
```bash
npm run build
npm run preview
```

## 🔧 Configuration

### API Endpoints
All API endpoints are configurable through the `src/services/api.js` file. Update the `API_BASE_URL` constant to point to your backend server.

### WebSocket Configuration
WebSocket settings can be modified in `src/services/websocket.js`:
- Reconnection attempts
- Reconnection delay
- Connection timeout
- Transport protocols

### Styling
The application uses Tailwind CSS with custom configuration in `tailwind.config.js`. Customize colors, spacing, and other design tokens as needed.

## 📱 Mobile Support

The application is fully responsive and optimized for mobile devices:
- Touch-friendly interface
- Mobile-optimized navigation
- Responsive message composition
- Adaptive layouts for different screen sizes

## 🧪 Testing

### Running Tests
```bash
npm run test
npm run test:coverage
```

### Test Structure
- Unit tests for utility functions
- Component testing with React Testing Library
- Integration tests for API calls
- WebSocket event testing

## 🚀 Deployment

### Build Optimization
- Code splitting and lazy loading
- Tree shaking for unused code
- Optimized bundle sizes
- CDN-ready static assets

### Deployment Options
- **Vercel**: Zero-config deployment
- **Netlify**: Static site hosting
- **AWS S3**: Cloud storage hosting
- **Docker**: Containerized deployment

## 🤝 Contributing

### Development Guidelines
- Follow React best practices
- Use TypeScript for type safety
- Maintain consistent code style
- Write comprehensive tests
- Update documentation

### Code Style
- ESLint configuration
- Prettier formatting
- Conventional commit messages
- Component documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API specification
- Contact the development team

## 🔮 Roadmap

### Planned Features
- File upload and sharing
- Voice and video calls
- End-to-end encryption
- Advanced search functionality
- Custom themes and branding
- Multi-language support
- Push notifications
- Analytics dashboard

### Performance Improvements
- Virtual scrolling for large message lists
- Advanced caching strategies
- WebSocket connection pooling
- Lazy loading for images and media
- Service worker for offline support
