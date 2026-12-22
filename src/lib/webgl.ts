const SOFTWARE_RENDERER_RE =
  /swiftshader|llvmpipe|softpipe|software|subzero|microsoft basic render driver/i;

/**
 * Detects CPU/software-emulated WebGL renderers (e.g. SwiftShader in headless
 * environments or disabled hardware acceleration) so heavy shader loops can
 * fall back to a crisp static frame instead of saturating the main thread.
 */
export function isSoftwareWebGL(
  gl: WebGLRenderingContext | WebGL2RenderingContext | null | undefined
): boolean {
  if (!gl) return true;
  try {
    const basicRenderer = String(gl.getParameter(gl.RENDERER) || "");
    if (SOFTWARE_RENDERER_RE.test(basicRenderer)) return true;

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      const unmasked = String(
        gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ""
      );
      if (SOFTWARE_RENDERER_RE.test(unmasked)) return true;
    }
  } catch {
    return false;
  }
  return false;
}
