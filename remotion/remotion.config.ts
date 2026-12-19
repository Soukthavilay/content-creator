import {Config} from '@remotion/cli/config';

// JPEG frames are faster to encode; the final MP4 is H.264 at CRF 18 for social upload.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
// Three.js needs WebGL in headless Chrome. "angle" works on most machines;
// pass --gl=swangle on servers without a GPU.
Config.setChromiumOpenGlRenderer('angle');
Config.setOverwriteOutput(true);
