import { useRef, useEffect, useCallback } from "react";

/**
 * Debounce a callback function.
 * - Stable reference
 * - Auto cleanup on unmount
 * - Has cancel() and flush()
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
    callback: T,
    delay: number
) {
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const latestCallback = useRef<T>(callback);

    // Always keep latest callback (avoid stale closure)
    useEffect(() => {
        latestCallback.current = callback;
    }, [callback]);

    const cancel = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const flush = useCallback(
        (...args: Parameters<T>) => {
            cancel();
            return latestCallback.current(...args);
        },
        [cancel]
    );

    const debounced = useCallback(
        (...args: Parameters<T>) => {
            cancel();
            timeoutRef.current = setTimeout(() => {
                latestCallback.current(...args);
            }, delay);
        },
        [delay, cancel]
    );

    useEffect(() => {
        return cancel;
    }, [cancel]);

    return { debounced, cancel, flush };
}