"use client";

import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";

import { report } from "@/lib/loading";

import { compileScene } from "./compileScene";
import { stage } from "./contactRobots";
import { front } from "./frontShare";

/** A stuck compile or a hidden tab must never hold the loader: each step gives up after this long. */
const STEP_TIMEOUT_MS = 4000;

const within = <T,>(work: Promise<T>) =>
  Promise.race([
    work,
    new Promise<void>(done => setTimeout(done, STEP_TIMEOUT_MS)),
  ]);

/**
 * While the warm-up runs, `on` is true (every mesh of the journey is drawn, so it is compiled and uploaded) and `state` says which page's
 * lights are in the scene: 0 Home, 1 Projects, 2 About, 3 Contact. Outside the warm-up `state` is -1 and the journey decides.
 */
export const warm = {
  on: false,
  state: -1,
  front: false,
  /** Builds the screen's film program, which only a video map asks for. Set by the screen. */
  film: null as ((compile: () => Promise<void>) => Promise<void>) | null,
};

/** The pages' lights come and go with their groups, and every different light count is a different program for every lit material: the warm-up builds the four counts the journey really goes through. */
const WARM_STATES = [0, 1, 2, 3] as const;

/** Lets everything in the scene be drawn wherever the camera looks, for the warm-up's frames only: a mesh outside the Home shot would be skipped, and its program built at the first move instead. Returns the way back. */
export function uncull(root: THREE.Object3D) {
  const saved: [THREE.Object3D, boolean][] = [];
  root.traverse(object => {
    saved.push([object, object.frustumCulled]);
    object.frustumCulled = false;
  });
  return () =>
    saved.forEach(([object, culled]) => (object.frustumCulled = culled));
}

/** Resolves once `ready` returns something (the Contact canvas is mounted behind the loader too), or after the step's timeout. */
const waitFor = (ready: () => unknown) =>
  new Promise<void>(done => {
    const deadline = performance.now() + STEP_TIMEOUT_MS;
    const check = () =>
      ready() || performance.now() > deadline ? done() : setTimeout(check, 50);
    check();
  });

/**
 * Builds every shader before the loader may finish, in each of the four states the lights are in on the way through the site
 * (Home, Projects, About, Contact: each page brings or takes lights, and a different light count is a different program for every lit material).
 * The beauty programs are compiled off the main thread where KHR_parallel_shader_compile exists; two drawn frames per state build the shadow programs and upload what is drawn.
 * So no page change ever compiles anything: the moves start with a plain draw, not a stall.
 */
export default function Warmup() {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let live = true;
    // Counts frames the canvas really drew (not requested ones): each state's lights must be in the scene for the frames that build its programs.
    const frames = (n: number) =>
      new Promise<void>(done => {
        let left = n;
        // A hidden tab pauses rAF: the timer lets the warm-up finish anyway.
        const fallback = setTimeout(finish, 800);
        const off = addAfterEffect(() => {
          if (--left <= 0) finish();
          // The canvas idles while the loader is up: draw these by hand, so uploads happen while the sweep is held.
          else invalidate();
        });
        function finish() {
          clearTimeout(fallback);
          off();
          done();
        }
        invalidate();
      });
    // Every frame of the site goes through the grade's render target, whose programs differ from the ones for the screen: they are the ones to build.
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
    });
    const compile = async () => {
      gl.setRenderTarget(target);
      try {
        await compileScene(gl, scene, camera);
      } finally {
        gl.setRenderTarget(null);
      }
    };
    const cull = uncull(scene);
    const reset = () => {
      cull();
      warm.on = false;
      warm.state = -1;
      warm.front = false;
    };
    void (async () => {
      try {
        for (const state of WARM_STATES) {
          // Home is drawn as it is; the other pages' meshes are drawn too (`warm.on`) so they are uploaded with it.
          warm.on = state > 0;
          warm.state = state;
          // One frame to bring the page's lights in, then the programs for exactly those lights.
          await frames(1);
          if (!live) return;
          await within(compile());
          if (!live) return;
          // The film swaps in and out inside this call, so no frame ever draws it without a picture.
          if (state === 1 && warm.film) await within(warm.film(compile));
          await frames(2);
          if (!live) return;
          // The crowd's own canvas draws with Projects' lights: its frame is built in that state, or its programs would be the wrong ones.
          if (state === 1) front.compile();
          report("warm", (state + 1) / (WARM_STATES.length + 1));
        }
        report("warm", 0.9);
        await waitFor(() => !live || stage.warmFront);
        if (!live) return;
        await within(stage.warmFront?.() ?? Promise.resolve());
        if (!live) return;
        // The Contact robots exist only now: one more frame of Contact's state draws their far half in this canvas too.
        warm.on = true;
        warm.state = 3;
        await frames(2);
      } catch {
        // A failed warm-up only costs the stall it was there to prevent.
      } finally {
        // A dropped run was already cleaned up; touching the scene now would undo the run that replaced it.
        if (live) reset();
      }
      if (!live) return;
      report("warm", 1);
      await frames(2);
      if (live) report("frame", 1);
    })();
    return () => {
      target.dispose();
      live = false;
      reset();
    };
  }, [gl, scene, camera, invalidate]);
  return null;
}
