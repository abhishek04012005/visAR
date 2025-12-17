# Camera Access Troubleshooting Guide

## Issues Found & Fixed

### 1. **Invalid Next.js Configuration** ✅
- **Problem**: `allowedDevOrigins` is not a valid Next.js 16 experimental option
- **Fix**: Removed invalid configuration from `next.config.ts`
- **Status**: FIXED

### 2. **Dev Server Lock Issue** ✅
- **Problem**: Multiple Next.js instances running on same port causing lock conflicts
- **Fix**: Killed all existing processes and removed lock files
- **Status**: FIXED

### 3. **Hydration Issues** ✅
- **Problem**: Browser APIs being accessed before client hydration
- **Fix**: Added `isClient` state to ensure component is hydrated before accessing camera
- **Status**: FIXED

---

## Camera Access Debugging Steps

### Step 1: Open Browser Developer Console
1. Open your browser (Chrome/Firefox/Edge)
2. Press `F12` or `Ctrl+Shift+I` to open Developer Tools
3. Go to **Console** tab
4. Check for detailed console logs showing camera initialization progress

### Step 2: Check Console Output
You should see logs like:
```
✓ Starting camera initialization...
✓ mediaDevices API is available
✓ Protocol check passed
✓ Camera permission status: granted
✓ Initializing object detector...
✓ Object detector initialized
✓ Requesting camera with facing mode: environment
✓ Camera stream obtained
✓ Media stream received, setting up video element
✓ Video metadata loaded, camera ready
```

### Step 3: Common Error Messages & Solutions

#### Error: "Camera API not available"
**Causes:**
- Browser doesn't support getUserMedia API
- Running in an insecure context (non-HTTPS)
- Browser is very old (pre-2015)

**Solutions:**
- Use a modern browser (Chrome, Firefox, Edge, Safari 14+)
- For local development, access via `http://localhost:3000`
- For remote access, ensure HTTPS is enabled

#### Error: "Camera permission denied"
**Causes:**
- User rejected camera permission prompt
- Browser has camera permissions set to deny

**Solutions:**
1. Check browser settings:
   - **Chrome**: Settings → Privacy → Camera → Check site permissions
   - **Firefox**: Settings → Privacy → Permissions → Camera
   - **Safari**: System Preferences → Security & Privacy → Camera
2. Reset permissions:
   - Click the lock/info icon in address bar
   - Select "Permissions"
   - Clear camera permission
   - Reload page and accept prompt
3. Ensure page is accessed from HTTPS or localhost

#### Error: "No camera device found"
**Causes:**
- No camera physically connected
- Camera is disabled in system settings
- Camera driver issues

**Solutions:**
- Check if camera is detected by OS
- Run `lsusb` or check device manager
- Reinstall camera drivers

#### Error: "Camera is already in use"
**Causes:**
- Another application using the camera
- Browser tab or window already using camera

**Solutions:**
- Close other applications using camera
- Close other tabs accessing the camera
- Restart browser

#### Error: "HTTPS required"
**Causes:**
- Accessing from non-localhost HTTP address
- getUserMedia requires secure context

**Solutions:**
- Access via `http://localhost:3000` for local testing
- Use HTTPS for production deployment
- Use ngrok for secure tunneling if needed

---

## Testing Camera Access

### Test 1: Basic Permission Grant
1. Navigate to AR page
2. You should see a permission prompt asking for camera access
3. Click "Allow"
4. Camera should initialize and show video feed

### Test 2: Check Video Element
Open Console and run:
```javascript
// Check if video element exists
const video = document.querySelector('video');
console.log('Video element:', video);
console.log('Has srcObject:', !!video?.srcObject);
console.log('Ready state:', video?.readyState);
console.log('Network state:', video?.networkState);
```

### Test 3: List Available Media Devices
```javascript
navigator.mediaDevices.enumerateDevices().then(devices => {
  devices.forEach(device => {
    console.log(`${device.kind}: ${device.label} (${device.deviceId})`);
  });
});
```

### Test 4: Check Camera Permissions
```javascript
navigator.permissions.query({ name: 'camera' })
  .then(permission => {
    console.log('Camera permission state:', permission.state);
    // 'granted', 'denied', or 'prompt'
  });
```

---

## Key Files Modified

1. **`next.config.ts`**
   - Removed invalid `allowedDevOrigins` configuration
   - Now using standard Next.js 16 config

2. **`src/components/CameraFeed.tsx`**
   - Added comprehensive logging for debugging
   - Added `isClient` state for proper hydration
   - Added multiple fallback error handlers
   - Enhanced error messages

---

## Network Access Warning

If you see this warning:
```
⚠ Cross origin request detected from 10.185.133.42 to /_next/* resource
```

This is informational only and doesn't prevent camera access. It occurs when accessing the dev server from a different network interface. This is expected behavior in development mode.

---

## Server Status

**Dev Server:**
- Port: 3000 (or 3001 if 3000 is in use)
- Access: `http://localhost:3000` (local) or `http://10.185.133.42:3000` (network)
- Mode: Development with Turbopack

---

## Next Steps for Testing

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to AR page:**
   Open browser to `http://localhost:3000/ar`

3. **Check browser console:**
   Press F12 → Console tab → observe initialization logs

4. **Grant permission:**
   Click "Allow" when permission prompt appears

5. **Verify camera feed:**
   You should see live video from your camera

---

## Additional Resources

- [MDN: getUserMedia API](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [Next.js Client Components](https://nextjs.org/docs/app/building-your-application/rendering/client-components)
- [Web Camera Security](https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_API#security_and_permissions)
