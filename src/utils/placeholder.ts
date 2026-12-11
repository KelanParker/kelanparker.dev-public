/** A value is still a placeholder while it is [bracketed] (docs/09: never invented, visibly pending). */
export const isPlaceholder = (value: string): boolean => /^\[.*\]$/.test(value.trim());

/** A value is set when it is neither empty nor a [bracketed] placeholder. */
export const isSet = (value: string): boolean => value.trim() !== '' && !isPlaceholder(value);
