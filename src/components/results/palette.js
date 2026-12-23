// One calm palette for every multi-line chart: eight hues at the same lightness and softness, so any eight lines sit
// well together on light and dark cards whatever the data. Given by rank, never by brand, so the first line is always
// the brand violet and two lines never share a colour.
export const PALETTE = ["#a594ff", "#4fbfa8", "#e78468", "#6aa6e0", "#e2b25a", "#e086a8", "#8fbf5e", "#c7a07a"];
export const colorAt = (i) => PALETTE[i % PALETTE.length];