/**
 * Choosing a model that already answers for free is the whole job of the
 * sheet: remember it and put the sheet away, so the reader is back at the box
 * and can ask. Leaving it open put a «Connect your own model» form (API key,
 * pass) between a free reader and their first question. The own-key and pass
 * paths stay in the same sheet for whoever opens it to use them.
 */
export function pickFreeModel(model: string, save: (prefs: { model: string }) => void, close: () => void): void {
  save({ model });
  close();
}
