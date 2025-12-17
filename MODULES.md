# AR Scanner - Module Documentation

## 📋 Project Inventory

### Application Pages (3)

#### 1. **Landing Page** (`src/app/page.tsx`)
**Purpose**: Marketing/informational homepage
**Features**:
- Hero section with call-to-action
- Feature showcase grid
- How-it-works section
- Technology stack display
- Navigation to AR app

**Key Functions**:
- `Home()` - Main page component

**Dependencies**:
- Next.js Link
- Lucide-react icons

---

#### 2. **AR Scanner** (`src/app/ar/page.tsx`)
**Purpose**: Main application with object detection and AR visualization
**Features**:
- Real-time camera feed
- Object detection processing
- 3D AR scene rendering
- Voice command handling
- Object information display
- Detection history panel

**Key Components Used**:
- `CameraFeed`
- `ARScene`
- `VoiceControl`

**Key Functions**:
- `ARPage()` - Main component
- `handleDetectionsUpdate()` - Process detection results
- `createARObject()` - Create AR model from detection
- `narrateObject()` - Voice narration
- `handleVoiceCommand()` - Execute voice commands

**State Management**:
- `detections` - Current detections
- `arObjects` - Created AR objects
- `selectedObject` - Selected AR object
- `isNarrating` - Voice narration status
- `isSpeechEnabled` - Audio on/off

**Object Database**:
- apple, banana, dog, cat, person
- Extensible for more objects

---

#### 3. **Root Layout** (`src/app/layout.tsx`)
**Purpose**: Root layout for all pages
**Features**:
- Global fonts configuration
- Metadata setup
- Tailwind CSS integration

---

### React Components (4)

#### 1. **ARScene Component** (`src/components/ARScene.tsx`)
**Purpose**: 3D scene rendering with Three.js
**Props**:
```typescript
interface ARSceneProps {
  detections: DetectionResult[]
  arObjects: ARObject[]
  onObjectSelect?: (objectId: string) => void
}
```

**Features**:
- 3D scene canvas
- Object group rendering
- Detection bounding box overlay
- Camera controls (orbit)
- Lighting setup (ambient + directional)

**Key Elements**:
- `<Canvas>` - Three.js canvas
- Grid helper background
- Directional lighting
- Orbit controls
- Model3D components for each AR object

**Styling**:
- Black background
- Green bounding box overlay
- Detection label display

---

#### 2. **CameraFeed Component** (`src/components/CameraFeed.tsx`)
**Purpose**: Live camera input and detection processing
**Props**:
```typescript
interface CameraFeedProps {
  onDetectionsUpdate?: (detections: DetectionResult[]) => void
  isActive?: boolean
  facingMode?: 'user' | 'environment'
}
```

**Features**:
- Live video stream
- Object detector initialization
- Continuous detection loop
- Error handling
- Status indicator

**Key Functions**:
- `initCamera()` - Request camera access
- `startDetection()` - Begin detection loop
- Cleanup on unmount

**State**:
- `isReady` - Camera initialization status
- `error` - Error messages
- `detectionIntervalRef` - Detection loop reference

---

#### 3. **Model3D Component** (`src/components/Model3D.tsx`)
**Purpose**: 3D model rendering in Three.js scene
**Props**:
```typescript
interface Model3DProps {
  modelUrl: string
  scale?: number
  name?: string
}/fix Cannot find module './Model3D' or its corresponding type declarations.
```

**Features**:
- Placeholder mesh rendering
- Blue color shader
- Automatic scaling
- Fallback UI states

**Note**: Currently uses placeholder cubes. Production version would load GLTF/GLB models.

---

#### 4. **VoiceControl Component** (`src/components/VoiceControl.tsx`)
**Purpose**: Voice interaction UI and controls
**Props**:
```typescript
interface VoiceControlProps {
  onCommand?: (command: VoiceCommand) => void
  isEnabled?: boolean
}
```

**Features**:
- Microphone toggle button
- Listening indicator
- Last command display
- Command hints
- Browser support detection

**Key States**:
- `isListening` - Listening status
- `lastCommand` - Last recognized command
- `isSupported` - API support flag

**Commands Recognized**:
- Rotate
- Scale
- Info
- Screenshot
- Remove
- Reset

---

### Library Modules (5)

#### 1. **Object Detection** (`src/lib/objectDetection.ts`)
**Class**: `ObjectDetector`

**Purpose**: TensorFlow.js COCO-SSD integration

**Methods**:
```typescript
initialize(): Promise<void>                    // Load model
detectObjects(image: HTMLVideoElement): Promise<DetectionResult[]>
startContinuousDetection(video, callback, interval): () => void
onDetection(callback): void                    // Set callback
dispose(): void                                // Cleanup
isReady(): boolean                             // Check status
getSupportedClasses(): string[]                // Get 90 classes
```

**Capabilities**:
- Detects 90 object classes
- Confidence scoring
- Bounding box coordinates
- Performance-optimized
- GPU acceleration when available

**Singleton Export**:
```typescript
export const objectDetector = new ObjectDetector()
```

---

#### 2. **Voice Interaction** (`src/lib/voiceInteraction.ts`)
**Class**: `VoiceInteraction`

**Purpose**: Web Speech API wrapper

**Methods**:
```typescript
startListening(): void                         // Begin recognition
stopListening(): void                          // Stop recognition
onCommand(callback): void                      // Set callback
speak(text, options): Promise<void>            // Text-to-speech
narrateObject(name, description, facts): Promise<NarrationData>
cancelSpeech(): void                           // Stop playback
isSupported(): boolean                         // API available
isCurrentlyListening(): boolean                // Status
dispose(): void                                // Cleanup
```

**Voice Commands Supported**:
- Rotate + angle
- Scale + size
- Info / Tell me
- Screenshot / Capture
- Remove / Delete
- Reset / Clear

**Features**:
- Continuous recognition mode
- Interim results handling
- Error handling and logging
- Browser compatibility layer

**Singleton Export**:
```typescript
export const voiceInteraction = new VoiceInteraction()
```

---

#### 3. **Sketchfab API** (`src/lib/sketchfab.ts`)
**Purpose**: 3D model discovery and integration

**Functions**:
```typescript
searchSketchfabModels(query, options): Promise<SketchfabModel[]>
getSketchfabModelDetails(modelId): Promise<SketchfabModel | null>
getModelDownloadUrl(model): string
getEmbedUrl(modelUid): string
getCachedModels(objectName): Promise<SketchfabModel[]>
```

**Model Structure**:
```typescript
interface SketchfabModel {
  uid: string
  name: string
  publishedAt: string
  thumbnailUrl: string
  viewerUrl: string
  downloadUrl?: string
  license: string
  author: {
    uid: string
    username: string
    profileUrl: string
  }
}
```

**Features**:
- Model search
- Caching mechanism
- API error handling
- License information
- Author details

---

#### 4. **Supabase Integration** (`src/lib/supabase.ts`)
**Purpose**: User data and analytics management

**Functions**:
```typescript
createSession(userId): Promise<StoredSession | null>
endSession(sessionId): Promise<boolean>
storeDetectedObject(sessionId, name, confidence, modelUrl): Promise<StoredObject | null>
getUserSessions(userId): Promise<StoredSession[]>
getSessionObjects(sessionId): Promise<StoredObject[]>
getUserStats(userId): Promise<UserStats | null>
saveObjectNote(objectId, note): Promise<boolean>
```

**Data Structures**:
```typescript
interface StoredSession {
  id: string
  user_id: string
  started_at: string
  ended_at?: string
  detected_objects: number
  ar_objects_created: number
}

interface StoredObject {
  id: string
  session_id: string
  object_name: string
  confidence: number
  model_url?: string
  created_at: string
}
```

**Features**:
- Session tracking
- Detection history
- User statistics
- Notes storage
- Analytics ready

---

#### 5. **Utility Functions** (`src/lib/utils.ts`)
**Purpose**: Helper functions for AR operations

**Functions**:
```typescript
filterDetections(detections, minConfidence): DetectionResult[]
boundingBoxToAnchor(detection, width, height): VirtualAnchor
calculateScale(bbox, baseScale): number
debounce(func, wait): (...args) => void
generateId(): string
canvasTo3D(x, y, width, height, depth): Position3D
isPointInBbox(px, py, bbox): boolean
calculateIoU(box1, box2): number
suppressNearbyDetections(detections, threshold): DetectionResult[]
```

**Key Algorithms**:
- **IoU Calculation** - Intersection over Union for bounding boxes
- **NMS** - Non-maximum suppression for duplicate removal
- **Coordinate Conversion** - 2D screen to 3D world space
- **Debouncing** - Performance optimization

---

### Type Definitions (`src/lib/types/index.ts`)

**Interfaces**:

1. **DetectionResult**
```typescript
{
  class: string
  score: number
  bbox: [number, number, number, number]
}
```

2. **VirtualAnchor**
```typescript
{
  id: string
  objectName: string
  position: { x, y, z }
  confidence: number
  boundingBox: { x, y, width, height }
  timestamp: number
}
```

3. **ARObject**
```typescript
{
  id: string
  name: string
  modelUrl: string
  scale: number
  rotation: { x, y, z }
  anchor: VirtualAnchor
  metadata?: ObjectMetadata
}
```

4. **VoiceCommand**
```typescript
{
  text: string
  confidence: number
  command: 'rotate' | 'scale' | 'info' | 'screenshot' | 'remove' | 'reset'
  parameters?: Record<string, any>
}
```

5. **ObjectMetadata**
```typescript
{
  title: string
  description: string
  category: string
  funFacts?: string[]
  pronunciation?: string
  etymology?: string
  scientificName?: string
}
```

---

## 🔄 Data Flow Diagram

```
User Input
    ↓
Camera Feed ────────────→ CameraFeed Component
    ↓
TensorFlow.js (COCO-SSD)
    ↓
DetectionResult[] ────→ filterDetections() ────→ suppressNearbyDetections()
    ↓
boundingBoxToAnchor() ──→ VirtualAnchor[] ──→ createARObject()
    ↓
Sketchfab API ─────────→ searchSketchfabModels() ──→ 3D Model URL
    ↓
Three.js Renderer ─────→ ARScene Component ──→ Visual Display
    ↓
Voice Interaction ─────→ VoiceControl Component ──→ User Commands
    ↓
Supabase ──────────────→ Analytics & History
```

---

## 📦 Dependency Tree

```
Next.js 14
├── React 19
├── React DOM 19
└── Server Components

Three.js
├── @react-three/fiber
└── @react-three/drei

TensorFlow.js
└── @tensorflow-models/coco-ssd

Browser APIs
├── Web Camera
├── Web Speech (Recognition)
├── Web Speech (Synthesis)
└── localStorage

External Services
├── Sketchfab API
└── Supabase PostgreSQL

Styling & UI
├── Tailwind CSS
├── Lucide React Icons
└── PostCSS

Development
├── TypeScript
├── ESLint
└── Next.js CLI
```

---

## 🎯 Feature Matrix

| Feature | Component | Module | Status |
|---------|-----------|--------|--------|
| Camera Input | CameraFeed | - | ✅ |
| Object Detection | CameraFeed | objectDetection | ✅ |
| 3D Rendering | ARScene | Three.js | ✅ |
| Model Loading | Model3D | - | 🔧 |
| Voice Recognition | VoiceControl | voiceInteraction | ✅ |
| Voice Synthesis | VoiceControl | voiceInteraction | ✅ |
| 3D Model Fetch | ARPage | sketchfab | ✅ |
| Data Storage | ARPage | supabase | ✅ |
| UI Components | All | - | ✅ |

**Status**: ✅ Complete | 🔧 Basic Implementation | ⏳ Placeholder

---

## 🚀 Extension Points

1. **Add New Models** - Edit `objectDatabase` in ARPage
2. **Integrate New APIs** - Add wrappers in `/lib`
3. **Create Components** - Add to `/components`
4. **Add Pages** - Create in `/app`
5. **Extend Types** - Update `/lib/types/index.ts`

---

**Last Updated**: December 16, 2025  
**Version**: 1.0.0
