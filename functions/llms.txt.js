import { onRequestGet as listingsHandler } from "./api/listings.js";

export async function onRequestGet(context) {
  return listingsHandler(context);
}