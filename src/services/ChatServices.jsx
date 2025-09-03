import { ISERIES_ASSISTANT } from "../constants/constants";

export const getBotURL = (baseURI, bot) => {
  return bot === ISERIES_ASSISTANT ? `${baseURI}/` : ``;
};

export const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const capitalize = (stringVal) => {
  return stringVal?.charAt(0)?.toUpperCase() + stringVal?.slice(1);
};

export const getBotType = (bot) => {
      return bot === ISERIES_ASSISTANT ? `BWP_agent` : ``;
};
