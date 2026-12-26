import { createContext } from "react";
export const C = createContext(),
  avatar = document
    .querySelector("template")
    .content.firstChild.getAttribute("src");
