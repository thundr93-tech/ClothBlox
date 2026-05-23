# 🎨 ClothBlox - AI-Powered Roblox Item Generator

ClothBlox is a web application that leverages AI (via OpenRouter) to help users create custom Roblox clothing, accessories, and other items using text descriptions and images. Users can directly publish their creations to the Roblox marketplace.

## Features

✨ **AI-Powered Design Generation** - Describe your item and let AI create detailed specifications
🔐 **Secure Authentication** - Username/password login and signup system
🎨 **Image Support** - Upload reference images for better AI generation
📦 **Item Management** - Create, view, and organize your generated items
🚀 **Direct Roblox Publishing** - Publish items directly to Roblox marketplace
📊 **Dashboard** - Track your creations and published items

## Tech Stack

**Backend:**
- Node.js & Express.js
- SQLite Database
- JWT Authentication
- OpenRouter AI API
- Roblox API Integration

**Frontend:**
- Vanilla HTML/CSS/JavaScript
- Responsive Design
- Real-time Feedback

## Setup & Installation

### Prerequisites
- Node.js v14+
- npm or yarn
- OpenRouter API Key (get it at https://openrouter.ai)
- Roblox Developer Account (for publishing)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/thundr93-tech/ClothBlox.git
   cd ClothBlox
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add:
   - Your OpenRouter API Key
   - Roblox API credentials
   - JWT secret

4. **Start the server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:5000
   ```

## Usage

1. **Sign Up** - Create a new account
2. **Generate Items** - Describe your clothing/accessory and upload reference images
3. **Review AI Output** - Check the AI-generated specifications
4. **Publish** - Send to Roblox marketplace with pricing
5. **Track** - Monitor your published items in the dashboard

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login to account

### Generator
- `POST /api/generator/generate` - Generate new item with AI
- `GET /api/generator/items` - Get user's items
- `GET /api/generator/items/:id` - Get specific item

### Roblox
- `POST /api/roblox/publish/:itemId` - Publish to Roblox
- `GET /api/roblox/published` - Get published items

### User
- `GET /api/user/profile` - Get user profile

## File Structure

```
ClothBlox/
├── backend/
│   ├── db/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       ├── generator.js
│       ├── roblox.js
│       └── user.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Environment Variables

```
PORT=5000
NODE_ENV=development
DB_PATH=./data/clothblox.db
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
OPENROUTER_API_KEY=your_api_key
OPENROUTER_SITE_URL=http://localhost:5000
OPENROUTER_SITE_NAME=ClothBlox
ROBLOX_API_KEY=your_roblox_api_key
ROBLOX_USER_ID=your_user_id
FRONTEND_URL=http://localhost:3000
```

## Roblox Integration

To publish items to Roblox:

1. Get your Roblox API credentials from the Roblox Creator Dashboard
2. Add them to your `.env` file
3. ClothBlox will handle OAuth2 authentication
4. Items are published with metadata for the Roblox marketplace

## Security

- Passwords are hashed with bcryptjs
- JWT tokens for secure API access
- CORS enabled for cross-origin requests
- Input validation on all endpoints

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project

## Support

For issues or questions:
- Open an issue on GitHub
- Check the documentation
- Contact the maintainers

## Roadmap

- [ ] Advanced AI models for better designs
- [ ] Real-time preview of items
- [ ] Texture and material customization
- [ ] Bulk item generation
- [ ] Marketplace analytics
- [ ] Social sharing features
- [ ] Mobile app

## Disclaimer

This tool is for educational purposes. Make sure you comply with Roblox Terms of Service when creating and publishing items.
