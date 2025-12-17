# AR Scanner - Complete Setup Guide

Successfully set up a **Web-Based Augmented Reality (AR) Application** with AI object detection, voice control, and interactive 3D visualization.

## ✅ Project Setup Complete

The application has been initialized and built successfully. All dependencies are installed and the TypeScript compilation is passing.

### Build Status
- ✓ Next.js 16.0.10 configured
- ✓ TypeScript compilation successful
- ✓ All dependencies installed
- ✓ Development and production builds working

## 📦 What's Included

### Core Architecture

```
ar/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Landing page with feature showcase
│   │   ├── page-new.tsx              # Alternative home page
│   │   ├── ar/
│   │   │   └── page.tsx              # Main AR Scanner application
│   │   ├── layout.tsx                # Root layout component
│   │   └── globals.css               # Global Tailwind CSS
│   ├── components/
│   │   ├── ARScene.tsx               # 3D AR scene (Three.js + React Three)
│   │   ├── CameraFeed.tsx            # Live camera input with object detection
│   │   ├── Model3D.tsx               # 3D model rendering
│   │   └── VoiceControl.tsx          # Voice recognition & synthesis UI
│   └── lib/
│       ├── types/
│       │   └── index.ts              # Full TypeScript type definitions
│       ├── objectDetection.ts        # TensorFlow.js COCO-SSD wrapper
│       ├── voiceInteraction.ts       # Web Speech API wrapper
│       ├── sketchfab.ts              # Sketchfab 3D model API
│       ├── supabase.ts               # Supabase database integration
│       └── utils.ts                  # Detection & AR utility functions
├── public/
├── .env.local                        # Environment variables (configured)
├── package.json                      # Dependencies manifest
├── tsconfig.json                     # TypeScript configuration
├── next.config.js                    # Next.js configuration
└── tailwind.config.ts                # Tailwind CSS configuration
```

## 🚀 Quick Start

### 1. **Start Development Server**
```bash
cd /home/abhishek/Project/ar
npm run dev
```

Visit `http://localhost:3000` to see the landing page.

### 2. **Access the AR Scanner**
- Click "Launch App" or navigate to `http://localhost:3000/ar`
- Allow camera access when prompted
- Point camera at objects to scan them

### 3. **Build for Production**
```bash
npm run build
npm run start
```

## 🎯 Key Features Implemented

### 1. Real-time Object Detection
- **TensorFlow.js COCO-SSD** - Detects 90 object classes
- Detection confidence filtering (>50% by default)
- Non-maximum suppression to avoid duplicate detections
- Runs at 100ms intervals for optimal performance

**Detected Classes Include:**
- Animals: person, dog, cat, horse, bird, cow, elephant, bear, zebra, giraffe
- Food: apple, banana, orange, sandwich, pizza, donut, cake
- Vehicles: car, truck, bicycle, motorcycle, airplane, bus, train
- Household: chair, couch, bed, table, lamp, cup, bottle, fork, spoon
- Sports: baseball bat, sports ball, frisbee, skateboard, surfboard
- And 40+ more classes...

### 2. 3D AR Visualization
- **React Three Fiber** - React renderer for Three.js
- **Three.js** - 3D graphics rendering
- Interactive camera controls (orbit, zoom, pan)
- Real-time lighting and shading
- Automatic model scaling and centering

### 3. Virtual Anchor System
- Creates dynamic anchors from bounding boxes
- Converts 2D screen coordinates to 3D world space
- Bounding box persistence for tracking
- Interactive object selection

### 4. Voice Interaction
- **Web Speech API** - Browser-based speech recognition
- **Text-to-Speech** - Voice narration for object information
- Voice commands:
  - "Rotate [angle]" - Rotate object
  - "Scale [size]" - Resize object
  - "Info" - Get information
  - "Screenshot" - Capture AR view
  - "Remove" - Delete object
  - "Reset" - Clear all objects

### 5. 3D Model Integration
- **Sketchfab API** - Automatic 3D model fetching
- Search and retrieve models matching detected objects
- Model caching to reduce API calls
- Fallback to placeholder models

### 6. Educational Content
- Object database with descriptions
- Fun facts and trivia
- Pronunciation guides
- Contextual information display
- Voice-based narration

### 7. Data Persistence
- **Supabase** - User authentication and data storage
- Session tracking
- Detection history
- User statistics and analytics
- Notes and annotations

## 🔧 Environment Variables

Already configured in `.env.local`:

```env
NEXT_PUBLIC_SKETCHFAB_API_KEY=7f6734047b1e4bb48de1834a6a813407
NEXT_PUBLIC_SUPABASE_URL=https://htyavgnlnabdepykulvs.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_SJ-2dnb3S8E-k5Xftrs5hA_DOvPUYGQ
```

## 📚 Technology Stack

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Framework** | Next.js 14 | React with server-side rendering |
| **Language** | TypeScript | Type-safe development |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **3D Graphics** | Three.js | 3D rendering engine |
| **React 3D** | React Three Fiber | React renderer for Three.js |
| **Object Detection** | TensorFlow.js + COCO-SSD | Browser-based AI/ML |
| **Voice** | Web Speech API | Speech recognition & synthesis |
| **3D Models** | Sketchfab API | Model repository access |
| **Database** | Supabase | PostgreSQL with real-time features |
| **Icons** | Lucide React | Icon library |
| **HTTP Client** | Axios | API requests |
| **State Management** | Zustand | Lightweight state management |

## 🎓 Development Workflow

### File Organization

- **Components** (`src/components/`) - Reusable React components
- **Libraries** (`src/lib/`) - Business logic and utilities
  - `types/` - TypeScript type definitions
  - Detection modules - AI/ML integration
  - API clients - Sketchfab, Supabase
  - Utilities - Math, conversion functions
- **Pages** (`src/app/`) - Next.js page components
  - Root page - Landing page
  - `/ar` - Main application

### Type Safety

All modules are fully typed with TypeScript:
- `DetectionResult` - Object detection output
- `ARObject` - 3D AR object representation
- `VirtualAnchor` - Dynamic anchor points
- `VoiceCommand` - Voice input structure
- `ObjectMetadata` - Contextual information

## 🔄 Data Flow

```
Camera Input
    ↓
[TensorFlow.js COCO-SSD] → Object Detection
    ↓
[Filtering & NMS] → Confidence filtering
    ↓
[Virtual Anchor Creation] → Coordinate conversion
    ↓
[Sketchfab API] → Fetch 3D model
    ↓
[Three.js Rendering] → Display in AR scene
    ↓
[Voice Narration] → Text-to-speech output
    ↓
[Supabase] → Store detection history
```

## 🎨 Customization Guide

### Add Custom Objects

Edit `src/app/ar/page.tsx`:

```typescript
const objectDatabase: Record<string, ObjectInfo> = {
  apple: {
    title: 'Apple',
    description: 'A sweet fruit...',
    funFacts: ['Apples float...'],
    pronunciation: 'AP-ul',
  },
  // Add more objects...
};
```

### Modify Detection Threshold

In `src/app/ar/page.tsx`:

```typescript
const filtered = filterDetections(newDetections, 0.5); // Change 0.5 to desired threshold
```

### Change Colors & Styling

- Tailwind config: `tailwind.config.ts`
- Global styles: `src/app/globals.css`
- Component styles: Inline Tailwind classes

## 📊 Performance Optimization

### Current Optimizations

- Detection throttling (100ms intervals)
- Model caching for frequently detected objects
- Lazy loading of 3D models
- GPU acceleration via TensorFlow.js
- Non-maximum suppression to reduce redundant detections

### Recommended Tuning

- **Detection Interval**: 100-200ms (balance between accuracy and performance)
- **Confidence Threshold**: 0.5 (good accuracy on average)
- **IOU Threshold (NMS)**: 0.4 (prevents duplicate detections)
- **Max Detections**: Limit to top 5-10 to reduce processing

## 🔐 Security & Privacy

- ✅ All processing in browser (no video upload)
- ✅ Camera access is optional and explicit
- ✅ Sketchfab API key is public (safe)
- ✅ Supabase has row-level security
- ✅ HTTPS required for camera access (production)

## 🐛 Troubleshooting

### Camera Not Working
```bash
# Check browser console for permission errors
# Ensure HTTPS in production
# Try different browser
```

### Object Detection Failing
- Ensure adequate lighting
- Object must be in supported classes
- Check console for TensorFlow errors

### Voice Control Not Working
- Check microphone permissions
- Use Chrome, Firefox, or Safari
- Ensure stable internet connection

### Models Not Loading
- Verify Sketchfab API key
- Check network tab in DevTools
- Check browser console for CORS errors

## 📝 Available npm Commands

```bash
npm run dev       # Start development server (with hot reload)
npm run build     # Create production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

## 🎯 Next Steps

1. **Test the Application**
   ```bash
   npm run dev
   # Visit http://localhost:3000
   ```

2. **Customize Object Database**
   - Add more objects to `objectDatabase`
   - Update fun facts and descriptions
   - Add new object classes

3. **Deploy to Production**
   - Set up Vercel or other hosting
   - Configure environment variables
   - Ensure HTTPS is enabled

4. **Extend Features**
   - Add custom 3D models
   - Integrate more AI models
   - Add user authentication
   - Implement real-time collaboration

## 📄 Project Documentation

- Full README: See `README.md` in project root
- Type definitions: `src/lib/types/index.ts`
- Component docs: See component comments
- API docs: Individual module files

## 🚀 Deployment

### Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Deploy to Other Platforms

1. Build the project: `npm run build`
2. Deploy `.next` and `public` folders
3. Set environment variables in hosting platform
4. Ensure Node.js 18+ is available

## 📞 Support Resources

- [Next.js Docs](https://nextjs.org/docs)
- [TensorFlow.js](https://www.tensorflow.org/js)
- [Three.js Documentation](https://threejs.org/docs/)
- [Supabase Docs](https://supabase.com/docs)
- [Sketchfab API](https://sketchfab.com/developers)

---

**Project Status**: ✅ Ready for Development

**Last Updated**: December 2025  
**Version**: 1.0.0

For detailed feature documentation, see `README.md` in the project root.
