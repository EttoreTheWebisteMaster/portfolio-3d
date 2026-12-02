import type { Camera, Scene, WebGLRenderer } from "three";

/** Builds a scene's shader programs. Without the parallel-compile extension `compileAsync` only logs a warning and compiles synchronously anyway, so call `compile` straight away. */
export async function compileScene(
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera
) {
  if (gl.extensions.has("KHR_parallel_shader_compile"))
    await gl.compileAsync(scene, camera);
  else gl.compile(scene, camera);
}
