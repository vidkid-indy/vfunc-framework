// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.common;

import java.time.Duration;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Component;
import vfunc.simplebackend.api.ApiException;

/**
 * Distributed sliding-window rate limiter backed by Redis Sorted Sets ({@code redis} profile).
 * Shares request limits across multiple application instances behind a reverse proxy.
 */
@Component
@Profile("redis")
public class RedisRateLimiter implements RateLimiter {

    private static final String PREFIX = "vfunc:rl:";

    private final StringRedisTemplate redis;

    public RedisRateLimiter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    @Override
    public void check(String key, int max, Duration window) {
        String redisKey = PREFIX + key;
        long now = System.currentTimeMillis();
        long cutoff = now - window.toMillis();
        ZSetOperations<String, String> zset = redis.opsForZSet();
        zset.removeRangeByScore(redisKey, 0, cutoff);
        Long count = zset.zCard(redisKey);
        if (count != null && count >= max) {
            throw new ApiException(429, "TOO_MANY_REQUESTS", "Too many requests: try again later.");
        }
        zset.add(redisKey, now + ":" + UUID.randomUUID(), now);
        redis.expire(redisKey, window);
    }
}
