import type { ComponentType } from "react";
import type { ScenePalette } from "../palette";
import type { FaceKind } from "../phone-layers";
import { HeaderFace } from "./HeaderFace";
import { ListFace } from "./ListFace";
import { PreviewFace } from "./PreviewFace";
import { TimelineFace } from "./TimelineFace";

/** What each layer of the drawn phone shows. */
export const FACES: Record<
  FaceKind,
  ComponentType<{ palette: ScenePalette }>
> = {
  header: HeaderFace,
  preview: PreviewFace,
  timeline: TimelineFace,
  list: ListFace,
};
