// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.common;

import java.time.Duration;

/**
 * Sliding-window rate limiter: allows at most {@code max} events per {@code window} for a key,
 * throwing 429 TOO_MANY_REQUESTS when exceeded.
 */
public interface RateLimiter {

    void check(String key, int max, Duration window);
}
