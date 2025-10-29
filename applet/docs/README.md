# ComfyUI Workflow Studio

A modern web application for executing ComfyUI workflows via RunComfy API. This app provides an intuitive interface for three powerful AI workflows: Inpaint, Face Control, and Pose Control.

## Features

### 🖌️ Inpaint Workflow
- Upload source and reference images
- Interactive canvas-based masking tool
- Adjustable brush size for precise masking
- Generate inpainted images with custom prompts

### 😊 Face Control Workflow
- Real-time camera preview with reference image overlay
- Live face detection visualization
- Record video with aligned face positioning
- Confirmation page before processing

### 🕺 Pose Control Workflow
- Full-body pose control with camera overlay
- Live pose skeleton visualization
- Adjustable overlay opacity for better alignment
- Video recording with pose guidance

## Getting Started

### Prerequisites
- Node.js 16+ installed
- RunComfy API key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory (if not already created):
```env
VITE_RUNCOMFY_API_KEY=your_api_key_here
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` directory.

## Usage

### Inpaint Workflow

1. Select the **Inpaint** workflow
2. Upload a source image (the image to be modified)
3. Click "Start Masking" and draw on the image to create a mask
4. Adjust brush size as needed
5. Upload a reference image (the character/object to insert)
6. Enter a descriptive prompt
7. Click "Generate Inpaint"

### Face Control Workflow

1. Select the **Face Control** workflow
2. Upload a reference image (the face you want to animate)
3. Enter a prompt describing the animation
4. Click "Start Camera"
5. Adjust the overlay opacity to see both camera and reference
6. Position your face to match the reference image
7. Click "Start Recording" when ready
8. Perform your desired facial expressions/movements
9. Click "Stop Recording"
10. Review the recording and click "Confirm & Generate"

### Pose Control Workflow

1. Select the **Pose Control** workflow
2. Upload a reference image (the character you want to animate)
3. Enter a prompt describing the animation
4. Click "Start Camera"
5. Adjust the overlay opacity
6. Position your body to match the reference pose
7. Click "Start Recording"
8. Perform your desired body movements
9. Click "Stop Recording"
10. Review and confirm to generate

## Output Chaining

Generated outputs can be used as inputs for subsequent workflows:

1. After a workflow completes, results appear in the "Recent Results" section
2. Click "Use as Input" on any result
3. The output image will be ready for use in the next workflow

## Technical Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Canvas API** - Image masking and manipulation
- **MediaStream API** - Camera access and video recording
- **RunComfy API** - ComfyUI workflow execution

## API Integration

This app integrates with three RunComfy deployments:

- **Inpaint**: `fbd2f228-a80e-4196-8eb9-19cbe7f25b0d`
- **Face Control**: `7e73826b-a527-4bb2-902a-15c3e0d9cca3` (with SaveImage node for direct URLs)
- **Pose Control**: `af7d0a19-4252-4f24-97f5-43f39050a9de` (with SaveImage node for direct URLs)

## Browser Requirements

- Modern browser with support for:
  - ES6+
  - Canvas API
  - MediaStream API
  - WebRTC
- Camera access for video workflows

## Troubleshooting

### Camera Not Working
- Ensure your browser has permission to access the camera
- Check that no other application is using the camera
- Try refreshing the page

### API Errors
- Verify your API key in the `.env` file
- Check your internet connection
- Ensure the RunComfy API is accessible

### Recording Issues
- Use Chrome or Edge for best compatibility
- Ensure sufficient disk space
- Try a shorter recording if the file is too large

## Future Enhancements

- MediaPipe integration for more accurate pose/face tracking
- Batch processing support
- Workflow templates and presets
- Local storage for draft workflows
- Advanced masking tools (polygon, magic wand)

## License

MIT

## Support

For issues related to:
- App functionality: Check the browser console for errors
- RunComfy API: Visit [RunComfy Documentation](https://docs.runcomfy.com/)
- ComfyUI workflows: Visit [ComfyUI GitHub](https://github.com/comfyanonymous/ComfyUI)

