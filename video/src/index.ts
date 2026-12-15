/**
 * Remotion entry point.
 *
 * `registerRoot` tells Remotion which component declares the available
 * compositions. Everything the Studio and the renderer can see starts here.
 */
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
